import { chromium } from "playwright-core";
import WebSocket from "ws";
import { randomUUID, createHash } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import assert from "node:assert/strict";
import { shuttles, shuttleX } from "../src/lib/pinball/shuttles.js";
const origin = new URL(process.argv[2]).origin;
const dir = new URL("../output/room-pinball/", import.meta.url);
await mkdir(dir, { recursive: true });
const candidates = Array.from({ length: 100 }, (_, i) => ({
	id: "menu-" + i,
	name:
		["김밥", "우동", "샐러드", "비빔밥", "칼국수", "떡볶이"][i % 6] +
		" " +
		(i + 1),
	category: "메뉴",
}));
const res = await fetch(origin + "/api/lunch/rooms", {
	method: "POST",
	headers: { Origin: origin, "Content-Type": "application/json" },
	body: JSON.stringify({
		title: "핀볼 통합 검증",
		hostName: "방장",
		candidates,
		startInWaiting: true,
	}),
});
assert.equal(res.status, 201);
const { hostToken, roomId } = await res.json();
const path = origin + "/lunch-room/" + roomId;
const browser = await chromium.launch({
	channel: "chrome",
	args: [
		"--disable-renderer-backgrounding",
		"--disable-background-timer-throttling",
		"--disable-backgrounding-occluded-windows",
	],
});
const peers = [],
	traces = [];
const standingsByTick = new Map();
function listener() {
	const hash = createHash("sha256");
	const final = Promise.withResolvers();
	const acc = {
		count: 0,
		winnerDuringRace: false,
		firstFinishTick: null,
		lastTick: 0,
		final: final.promise,
	};
	traces.push(acc);
	return (data) => {
		const f = JSON.parse(data);
		if (f.type === "error") console.log("room message", f.code, f.message);
		if (f.type === "pinball") {
			hash.update(data);
			acc.count++;
			acc.lastTick = f.tick;
			if (f.finishes.length > 0 && acc.firstFinishTick === null)
				acc.firstFinishTick = f.finishes[0].tick;
			if (f.standingsTick === f.tick) {
				const finished = f.finishes.map((e) => e.id - 1);
				const racing = f.positions
					.map((_, i) => i)
					.filter((i) => !finished.includes(i))
					.sort((a, b) => f.positions[b][1] - f.positions[a][1] || a - b);
				assert.deepEqual(f.standings, [...finished, ...racing]);
				standingsByTick.set(f.tick, f.standings);
			}
			if (f.finishes.length > 0 && f.finishes.length < candidates.length)
				acc.winnerDuringRace = true;
		}
		if (
			f.type === "snapshot" &&
			f.snapshot.draw?.pinballRanking &&
			!acc.digest
		) {
			acc.ranking = f.snapshot.draw.pinballRanking;
			acc.finishedCount =
				f.snapshot.draw.pinballFinishedCount ?? acc.ranking.length;
			acc.digest = hash.digest("hex");
			final.resolve();
		}
	};
}
async function joinPage(page, name) {
	await page.goto(path);
	const input = page.locator("form[aria-label='추첨방 입장'] input");
	const game = page.locator(".room-lifecycle-panel");
	await Promise.race([input.waitFor(), game.waitFor()]);
	if (await input.isVisible()) {
		await input.fill(name);
		await page.getByRole("button", { name: "입장하기", exact: true }).click();
	}
	await game.waitFor();
}
try {
	const pages = [];
	for (const [i, width] of [1280, 597, 320].entries()) {
		const page = await browser.newPage({ viewport: { width, height: 900 } });
		pages.push(page);
		if (i === 0)
			await page.addInitScript(
				({ roomId, hostToken }) =>
					localStorage.setItem(
						"randomlab:lunch-room-host:" + roomId,
						hostToken,
					),
				{ roomId, hostToken },
			);
		const read = listener();
		page.on("websocket", (ws) =>
			ws.on("framereceived", ({ payload }) => read(String(payload))),
		);
		page.on("pageerror", (e) => console.error("page", e.message));
		await joinPage(page, i === 0 ? "방장" : "관전자" + i);
	}
	const host = pages[0];
	async function selectGame(label) {
		const button = host.getByRole("button", { name: label, exact: true });
		if (await button.isVisible()) await button.click();
		else {
			await host.getByRole("button", { name: "게임 변경" }).click();
			await host.getByRole("menuitem", { name: label, exact: true }).click();
		}
	}
	await selectGame("핀볼 경주");
	await Promise.all(pages.map((p) => p.locator(".pinball-stage").waitFor()));
	assert.ok(await host.getByRole("button", { name: "경주 시작" }).isEnabled());
	for (let i = 0; i < 27; i++) {
		await new Promise((resolve, reject) => {
			const ws = new WebSocket(
				origin.replace(/^http/, "ws") +
					"/parties/lunch-rooms/" +
					roomId +
					"?_pk=" +
					randomUUID(),
				{ origin },
			);
			peers.push(ws);
			const timer = setTimeout(
				() => reject(Error("guest join timeout")),
				12000,
			);
			ws.on("open", () =>
				ws.send(
					JSON.stringify({
						type: "join",
						name: "검증" + i,
						guestToken: randomUUID(),
					}),
				),
			);
			const read = listener();
			ws.on("message", (buf) => {
				const raw = buf.toString();
				read(raw);
				if (JSON.parse(raw).type === "snapshot") {
					clearTimeout(timer);
					resolve();
				}
			});
			ws.on("error", reject);
		});
	}
	console.log("30 joined");
	for (const page of pages)
		await page.evaluate(() => {
			const board = document.querySelector(".pinball-stage");
			window.observedStandings = [];
			window.paintIntervals = [];
			let previousPaint;
			new MutationObserver((mutations) => {
				if (!mutations.some(({ target }) => Number(target.dataset.tick) > 0))
					return;
				const now = performance.now();
				if (previousPaint !== undefined)
					window.paintIntervals.push(now - previousPaint);
				previousPaint = now;
			}).observe(board, {
				subtree: true,
				attributes: true,
				attributeFilter: ["data-tick"],
			});
			new MutationObserver(() => {
				const list = board.querySelector("ol[data-standings-tick]");
				if (list)
					window.observedStandings.push([
						Number(list.dataset.standingsTick),
						Array.from(list.children, (node) => Number(node.dataset.id)),
					]);
			}).observe(board, {
				subtree: true,
				attributes: true,
				attributeFilter: ["data-standings-tick"],
			});
		});
	const start = host.getByRole("button", { name: "경주 시작" });
	await start.hover();
	await start.focus();
	assert.ok(await start.evaluate((el) => el === document.activeElement));
	await host.getByRole("button", { name: "경주 시작" }).click();
	await host.waitForFunction(
		() => Number(document.querySelector("[data-balls]")?.dataset.tick) > 120,
		null,
		{ timeout: 20000 },
	);
	for (const page of pages) {
		const pose = await page.evaluate(() => ({
			tick: Number(document.querySelector("[data-balls]").dataset.tick),
			x: Array.from(
				document.querySelector("[data-shuttles]").children,
				(gate) => gate.transform.baseVal.getItem(0).matrix.e,
			),
		}));
		assert.equal(pose.x.length, shuttles.length);
		pose.x.forEach((x, i) =>
			assert.ok(Math.abs(x - shuttleX(shuttles[i], pose.tick)) < 0.0001),
		);
		const toggle = page.getByRole("button", { name: "실시간 순위" });
		const list = page.getByRole("list", { name: "전체 후보 순위" });
		assert.equal(await toggle.getAttribute("aria-expanded"), "false");
		await toggle.focus();
		await toggle.press("Enter");
		await list.waitFor();
		assert.equal(await list.getByRole("listitem").count(), candidates.length);
		assert.ok(
			await list.evaluate((ol) => {
				const course = ol.closest(".pinball-body").querySelector(".course");
				return (
					ol.getBoundingClientRect().top >=
					course.getBoundingClientRect().bottom
				);
			}),
		);
		await list.press("Escape");
		assert.ok(
			await toggle.evaluate((button) => button === document.activeElement),
		);
		await list.waitFor({ state: "hidden" });
		const width = page.viewportSize().width;
		assert.ok(
			await page.evaluate(
				() => document.documentElement.scrollWidth <= innerWidth,
			),
		);
		await page.locator(".pinball-stage").scrollIntoViewIfNeeded();
		await page.screenshot({
			path: new URL("race-" + width + ".png", dir).pathname,
		});
	}
	await host.waitForFunction(
		() => Number(document.querySelector(".course")?.viewBox.baseVal.y) > 30,
		null,
		{ timeout: 45000 },
	);
	await host
		.locator(".pinball-body")
		.screenshot({ path: new URL("bento-course.png", dir).pathname });
	await Promise.all(
		pages.map((p) =>
			p
				.locator(".pinball-stage h2")
				.filter({ hasText: /우승$/ })
				.waitFor({ timeout: 150000 }),
		),
	);
	await host
		.locator(".pinball-countdown")
		.waitFor({ timeout: 5000 })
		.catch(() => {});
	await host.screenshot({
		path: new URL("countdown-1280.png", dir).pathname,
	});
	await Promise.all(
		pages.map((p) =>
			p.getByRole("region", { name: "최종 순위" }).waitFor({ timeout: 150000 }),
		),
	);
	// Other sockets may still be delivering the final messages after Chrome paints the result.
	await Promise.race([
		Promise.all(traces.map((t) => t.final)),
		new Promise((_, reject) =>
			setTimeout(() => reject(Error("Final snapshot missing")), 12000).unref(),
		),
	]);
	const ranking = traces[0].ranking;
	const finishedCount = traces[0].finishedCount;
	assert.deepEqual(
		[...ranking].sort((a, b) => a - b),
		candidates.map((_, i) => i),
	);
	assert.ok(finishedCount >= 1 && finishedCount <= candidates.length);
	assert.ok(traces[0].firstFinishTick !== null);
	assert.ok(traces[0].lastTick <= traces[0].firstFinishTick + 300);
	for (const t of traces) {
		assert.ok(t.winnerDuringRace && t.digest);
		assert.equal(t.digest, traces[0].digest);
		assert.deepEqual(t.ranking, ranking);
		assert.equal(t.finishedCount, finishedCount);
	}
	for (const page of pages) {
		const observations = await page.evaluate(() => window.observedStandings);
		assert.ok(observations.length > 12);
		assert.ok(new Set(observations.map(([, ranks]) => ranks.join())).size > 4);
		for (const [tick, ranks] of observations)
			assert.deepEqual(ranks, standingsByTick.get(tick));
	}
	for (const p of pages) {
		assert.deepEqual(
			await p.locator(".pinball-list li strong").allTextContents(),
			ranking.map((_, i) => `${i + 1}위`),
		);
		assert.deepEqual(
			await p.locator(".pinball-list li span").allTextContents(),
			ranking.map((i) => candidates[i].name),
		);
		assert.equal(
			await p.locator(".pinball-list li[data-retired]").count(),
			candidates.length - finishedCount,
		);
	}
	await host.screenshot({ path: new URL("result-1280.png", dir).pathname });
	await pages[1].screenshot({ path: new URL("result-597.png", dir).pathname });
	await pages[2].screenshot({ path: new URL("result-320.png", dir).pathname });
	const paint = await Promise.all(
		pages.map((page) =>
			page.evaluate(() => {
				const intervals = window.paintIntervals.sort((a, b) => a - b);
				if (!intervals.length) throw Error("Missing board movement samples");
				return {
					width: innerWidth,
					samples: intervals.length,
					p95Ms: intervals[Math.floor(intervals.length * 0.95)],
					maxMs: intervals.at(-1),
					over100Ms: intervals.filter((ms) => ms > 100).length,
				};
			}),
		),
	);
	await joinPage(pages[1], "관전자1");
	await pages[1].locator(".pinball-list li").first().waitFor();
	assert.deepEqual(
		await pages[1].locator(".pinball-list li span").allTextContents(),
		ranking.map((i) => candidates[i].name),
	);
	await host
		.getByRole("button", { name: "대기화면으로 이동", exact: true })
		.click();
	await host.getByRole("button", { name: "경주 시작" }).waitFor();
	await selectGame("룰렛");
	await host.locator(".pinball-stage").waitFor({ state: "detached" });
	const report = {
		paint,
		roomId,
		clients: traces.length,
		candidateCount: candidates.length,
		chromeViewports: [1280, 597, 320],
		standingsUpdates: standingsByTick.size,
		snapshots: traces[0].count,
		finishedCount,
		retiredCount: candidates.length - finishedCount,
		firstFinishTick: traces[0].firstFinishTick,
		lastTick: traces[0].lastTick,
		sha256: traces[0].digest,
		ranking,
	};
	await writeFile(new URL("report.json", dir), JSON.stringify(report, null, 2));
	console.log(JSON.stringify(report));
} finally {
	for (const ws of peers) ws.close();
	await browser.close();
}
