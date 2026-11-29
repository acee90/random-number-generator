import type { Container } from "pixi.js";
import type { StageLayout, StageScene, VoteChoice } from "./layout";
import { picnic } from "./palette";
import { layer, lettering, line, pen, stateFill } from "./stationery";

export function drawTicket(
	parent: Container,
	layout: StageLayout,
	result: NonNullable<StageScene["result"]>,
) {
	const { heroWidth: w, heroHeight: h } = layout;
	const hero = layer(parent, layout.width / 2, layout.ticketTop + h / 2);
	const fg = picnic.ink,
		l = -w / 2,
		r = w / 2,
		t = -h / 2,
		b = h / 2,
		stub = Math.min(83, w * 0.22),
		divide = r - stub,
		cx = (l + divide) / 2;
	const card = layer(hero);
	const g = pen(card);
	g.roundRect(l, t, w, h, 18).fill(picnic.gold);
	// A white ticket stub shares a straight edge with the gold prize area.
	g.roundRect(divide, t, stub, h, 18)
		.fill(picnic.cream)
		.rect(divide, t, Math.min(18, stub / 2), h)
		.fill(picnic.cream);
	for (let y = t + 13; y < b - 10; y += 10)
		line(g, divide, y, divide, Math.min(y + 4, b - 9), 0x997439, 1.5);
	g.star(cx, t + h * 0.115, 4, h * 0.057, h * 0.022).fill(picnic.ink);
	lettering(
		card,
		"당첨 결과",
		cx,
		t + h * 0.31,
		Math.min(15, h * 0.112),
		picnic.ink,
	);
	const chars = Array.from(result.name);
	const split = chars.length > 11 ? Math.ceil(chars.length / 2) : 0;
	const name = result.name.includes("(")
		? result.name.replace("(", "\n(")
		: split
			? `${chars.slice(0, split).join("")}\n${chars.slice(split).join("")}`
			: result.name;
	lettering(card, name, cx, h * 0.055, Math.min(42, w * 0.107, h * 0.24), fg, {
		maxWidth: w - stub - 24,
		maxHeight: h * 0.35,
	});
	lettering(
		card,
		result.category,
		cx,
		b - 26,
		Math.min(14.5, h * 0.107),
		picnic.ink,
		{ maxWidth: w - stub - 28 },
	);
	const stubX = (divide + r) / 2;
	lettering(
		card,
		"후보",
		stubX,
		-h * 0.24,
		Math.min(13, stub * 0.22),
		picnic.ink,
	);
	lettering(
		card,
		String(result.number),
		stubX,
		0,
		Math.min(36, stub * 0.49),
		fg,
		{ maxWidth: stub - 14 },
	);
	for (let i = 0; i < 8; i++) {
		const x = stubX - stub * 0.24 + i * stub * 0.067;
		line(g, x, h * 0.17, x, h * 0.31, picnic.ink, i % 3 === 0 ? 2.2 : 1);
	}
}

function thumb(parent: Container, down: boolean, fg: number) {
	const c = layer(parent);
	c.scale.y = down ? -1 : 1;
	const g = pen(c);
	g.roundRect(-12, -3.3, 4.5, 13, 1.1).stroke({ color: fg, width: 1.9 });
	g.moveTo(-6, 8.6)
		.lineTo(-6, -2.5)
		.quadraticCurveTo(-1.2, -5, 0, -11)
		.quadraticCurveTo(2.2, -13, 3.8, -10.7)
		.quadraticCurveTo(5, -8, 3.9, -4)
		.lineTo(9.3, -4)
		.quadraticCurveTo(12, -3.6, 11.7, -0.9)
		.lineTo(9.2, 7.2)
		.quadraticCurveTo(8.5, 9.5, 6.2, 9.5)
		.lineTo(-3, 9.5)
		.closePath()
		.stroke({ color: fg, width: 1.9, join: "round", cap: "round" });
}
export type BallotBox = { x: number; y: number; width: number; height: number };
export function drawBallot(
	card: Container,
	box: BallotBox,
	scene: Pick<StageScene, "result" | "hover" | "pressed">,
	choice: VoteChoice,
	focused: boolean,
	rtl: boolean,
) {
	const votes = scene.result?.votes;
	if (!votes) return;
	const { width: w, height: h } = box;
	const up = choice === "up",
		selected = votes.selected === choice;
	card.position.set(box.x + w / 2, box.y + h / 2);
	const g = pen(card),
		l = -w / 2,
		t = -h / 2;
	const fg = picnic.ink;
	const fill = stateFill(
		scene,
		choice,
		selected ? (up ? picnic.gold : picnic.orange) : up ? 0xffedba : 0xffdfcb,
		up ? 0xffdf8c : 0xffceab,
		up ? 0xffd05e : 0xffae84,
		votes.enabled,
	);
	g.roundRect(l + 1, t + 1, w - 2, h - 2, 14).fill(fill);
	const stacked = w < 152;
	const inset = w < 190 ? 12 : 18;
	const font = stacked ? 15 : 18;
	const direction = rtl ? -1 : 1;
	const iconX = direction * (stacked ? -(font * 3 + 6) / 2 : l + inset + 12);
	const iconY = stacked ? t + 18 : 0;
	const icon = layer(card, iconX, iconY);
	icon.scale.set(stacked ? 0.8 : 1);
	if (selected) {
		const mark = pen(icon);
		mark.circle(0, 0, 12).fill(fg);
		mark
			.moveTo(-5.4, 0)
			.lineTo(-1.2, 4.2)
			.lineTo(6, -4.6)
			.stroke({ color: 0xfff6de, width: 2.3, cap: "round", join: "round" });
	} else thumb(icon, !up, fg);
	const label = lettering(
		card,
		up ? "좋아요" : "싫어요",
		iconX + direction * (stacked ? 16 : 21),
		iconY,
		font,
		fg,
	);
	label.anchor.x = rtl ? 1 : 0;
	const number = lettering(
		card,
		String(votes[choice]),
		stacked ? 0 : direction * (w / 2 - inset),
		stacked ? h / 2 - 22 : 0,
		stacked ? 29 : 35,
		fg,
		{
			maxWidth: stacked
				? w - 16
				: Math.min(w * 0.36, w - 2 * inset - 36 - font * 3),
		},
	);
	number.anchor.x = stacked ? 0.5 : rtl ? 0 : 1;
	const stamp = layer(card, iconX, iconY);
	pen(stamp)
		.circle(0, 0, stacked ? 10 : 14)
		.stroke({ color: fg, width: 1.5 });
	stamp.alpha = 0;
	if (focused)
		g.roundRect(l - 1.5, t - 1.5, w + 3, h + 3, 9).stroke({
			color: 0x284f84,
			width: 2.5,
		});
	return { number, numberScale: number.scale.x, stamp };
}
