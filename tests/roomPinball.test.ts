import { describe, expect, it, vi } from "vitest";
import {
	parseClientMessage,
	parseRoomSnapshot,
	parseServerMessage,
} from "@/lib/lunchRoom";
import {
	isPinballRetireDeadlineReached,
	pinballRetireCountdown,
	pinballRetireTicks,
	rankPinball,
} from "@/lib/pinball";
import {
	beginRoomDraw,
	createRoomSnapshot,
	finishPinballDraw,
	prepareRoomDraw,
} from "@/lib/roomGame";

describe("핀볼 완주 기록", () => {
	const candidates = ["김밥", "우동", "국수"].map((name, index) => ({
		id: `menu-${index}`,
		category: "메뉴",
		name,
	}));
	function complete(
		options?: Parameters<typeof finishPinballDraw>[5],
		startedAt = Date.now() + 500,
	) {
		const room = createRoomSnapshot(
			"00000000-0000-4000-8000-000000000000",
			Date.now(),
			{
				title: "경주",
				hostName: "방장",
				candidateIds: [],
				startInWaiting: true,
			},
			candidates,
		);
		room.viewMode = "pinball";
		room.excludeDrawn = true;
		const input = prepareRoomDraw(room, []);
		beginRoomDraw(room);
		finishPinballDraw(room, input, "race", startedAt, [2, 0, 1], options);
		return room;
	}
	it("새로 입장한 관전자에게 같은 전체 순위와 우승자 제외 기록을 전달한다", () => {
		const room = complete();
		const restored = parseRoomSnapshot(JSON.parse(JSON.stringify(room)));
		expect(restored?.draw?.pinballRanking).toEqual([2, 0, 1]);
		expect(restored?.draw?.pinballFinishedCount).toBeUndefined();
		expect(restored?.draw?.winnerIndex).toBe(2);
		expect(restored?.excludedIds).toEqual(["menu-2"]);
		expect(restored?.status).toBe("result");
	});
	it("1등 골인 후 조기 확정한 골인 인원과 시작·배정 시각을 보존한다", ({
		onTestFinished,
	}) => {
		const now = Date.now();
		const clock = vi.spyOn(Date, "now").mockReturnValue(now);
		onTestFinished(() => clock.mockRestore());
		const room = complete(
			{ assignedAt: now, finishedAt: now + 24_500, finishedCount: 1 },
			now + 500,
		);
		const restored = parseRoomSnapshot(JSON.parse(JSON.stringify(room)));
		expect(restored?.draw?.pinballRanking).toEqual([2, 0, 1]);
		expect(restored?.draw?.pinballFinishedCount).toBe(1);
		expect(restored?.draw?.timestamp).toBe(now);
		expect(restored?.draw?.startedAt).toBe(now + 500);
		expect(restored?.draw?.durationMs).toBe(24_000);
		expect(restored?.candidateSetVersion).toBe(room.listVersion);
	});
	it.each([0, -1, 4, 1.5])("잘못된 골인 인원 기록을 거부한다 (%s)", (count) => {
		const room = complete();
		expect(room.draw).not.toBeNull();
		if (room.draw) room.draw.pinballFinishedCount = count;
		expect(parseRoomSnapshot(room)).toBeNull();
	});
	it("조기 결과 확정 클라이언트 메시지를 검증한다", () => {
		expect(
			parseClientMessage(
				JSON.stringify({
					type: "finish-pinball",
					id: "req-1",
					round: "race-1",
				}),
			),
		).toEqual({ type: "finish-pinball", id: "req-1", round: "race-1" });
		expect(
			parseClientMessage(
				JSON.stringify({ type: "finish-pinball", id: "req-1" }),
			),
		).toBeNull();
	});
	it.each([
		[2, 0, 0],
		[2, 0],
		[0, 2, 1],
		[2, 3, 0],
	])("잘못된 골인 기록을 거부한다 (%j)", (...ranking) => {
		const room = complete();
		expect(room.draw).not.toBeNull();
		if (room.draw) room.draw.pinballRanking = ranking;
		expect(parseRoomSnapshot(room)).toBeNull();
	});
	it("골인 순위를 고정하고 나머지는 현재 높이와 공 번호순으로 정렬한다", () => {
		const frame = {
			tick: 20,
			positions: [
				[0, 8],
				[0, 9],
				[0, 8],
				[0, 7],
			],
			finishes: [{ id: 4, tick: 19, fraction: 0.4 }],
			camera: 0,
			angles: [],
			flashes: [],
		};
		expect(rankPinball(frame)).toEqual([3, 1, 0, 2]);
	});
	it("1등 골인 후 5초 카운트다운과 리타이어 마감 시점을 계산한다", () => {
		const base = {
			positions: [
				[0, 106],
				[0, 80],
				[0, 70],
			],
		};
		expect(pinballRetireCountdown({ ...base, tick: 100, finishes: [] })).toBe(
			null,
		);
		expect(
			pinballRetireCountdown({
				...base,
				tick: 100,
				finishes: [{ id: 1, tick: 100, fraction: 0.5 }],
			}),
		).toBe(5);
		expect(
			pinballRetireCountdown(
				{
					...base,
					tick: 250,
					finishes: [{ id: 1, tick: 100, fraction: 0.5 }],
				},
				250,
			),
		).toBe(3);
		expect(
			isPinballRetireDeadlineReached({
				...base,
				tick: 100 + pinballRetireTicks - 1,
				finishes: [{ id: 1, tick: 100, fraction: 0.5 }],
			}),
		).toBe(false);
		expect(
			isPinballRetireDeadlineReached({
				...base,
				tick: 100 + pinballRetireTicks,
				finishes: [{ id: 1, tick: 100, fraction: 0.5 }],
			}),
		).toBe(true);
		expect(
			pinballRetireCountdown({
				...base,
				tick: 100 + pinballRetireTicks,
				finishes: [
					{ id: 1, tick: 100, fraction: 0.5 },
					{ id: 2, tick: 200, fraction: 0.5 },
					{ id: 3, tick: 260, fraction: 0.5 },
				],
			}),
		).toBe(null);
	});
	it("공 수를 벗어난 실시간 상태를 거부한다", () => {
		const frame = {
			type: "pinball",
			standings: [0],
			standingsTick: 9,
			start: 1,
			round: "race",
			tick: 10,
			positions: [[0, 1]],
			camera: 0,
			flashes: [-100, -100, -100, -100],
			angles: [0, 0, 0, 0],
			finishes: [{ id: 2, tick: 10, fraction: 0.2 }],
		};
		expect(parseServerMessage(JSON.stringify(frame))).toBeNull();
		frame.finishes[0].id = 1;
		expect(parseServerMessage(JSON.stringify(frame))).toEqual(frame);
	});
});
