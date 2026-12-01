// @vitest-environment jsdom
import {
	act,
	cleanup,
	fireEvent,
	render,
	screen,
	within,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import PinballStage from "@/components/features/pinball/PinballStage";
import type { LunchPlace } from "@/lib/lunch";
import type { PinballFrame } from "@/lib/pinball";

function makeCandidates(count: number): LunchPlace[] {
	return Array.from({ length: count }, (_, i) => ({
		id: `menu-${i}`,
		name: `메뉴 ${i + 1}`,
		category: "한식",
	}));
}

function makeFrame(overrides: Partial<PinballFrame> = {}): PinballFrame {
	return {
		type: "pinball",
		round: "round-1",
		start: Date.now() - 5000,
		tick: 120,
		camera: 10000,
		positions: [
			[4000, 53000],
			[8000, 106000],
			[12000, 31800],
		],
		angles: [0, 0, 0, 0],
		flashes: [-100, -100, -100, -100],
		finishes: [{ id: 2, tick: 118, fraction: 0.4 }],
		standings: [1, 0, 2],
		standingsTick: 120,
		...overrides,
	};
}

describe("PinballStage", () => {
	afterEach(() => {
		cleanup();
		vi.restoreAllMocks();
	});

	it("1등 골인 후 방장에게 '지금 결과 확정' 버튼을 노출하고 라운드 ID로 요청한다", () => {
		const frames = { current: [makeFrame()] };
		const onFinish = vi.fn(() => true);
		vi.spyOn(window, "requestAnimationFrame").mockImplementation(() => 1);
		vi.spyOn(window, "cancelAnimationFrame").mockImplementation(() => {});

		render(
			<PinballStage
				candidates={makeCandidates(3)}
				frames={frames}
				running
				canStart={false}
				host
				clockOffset={0}
				reduced={false}
				start={vi.fn()}
				onFinish={onFinish}
				options={null}
				actions={null}
			/>,
		);

		const finishButton = screen.getByRole("button", { name: "지금 결과 확정" });
		const toggle = screen.getByRole("button", { name: "실시간 순위" });
		expect(toggle.getAttribute("aria-expanded")).toBe("false");
		fireEvent.click(toggle);
		expect(screen.getByRole("list", { name: "전체 후보 순위" })).toBeTruthy();
		expect(screen.getByText("리타이어까지 5초")).toBeTruthy();
		fireEvent.click(finishButton);
		expect(onFinish).toHaveBeenCalledWith("round-1");
	});

	it("1등 골인 전이나 관전자에게는 조기 확정 버튼을 노출하지 않는다", () => {
		const noWinnerFrame = makeFrame({
			finishes: [],
			positions: [
				[4000, 50000],
				[8000, 60000],
				[12000, 40000],
			],
		});
		vi.spyOn(window, "requestAnimationFrame").mockImplementation(() => 1);
		vi.spyOn(window, "cancelAnimationFrame").mockImplementation(() => {});

		const { rerender } = render(
			<PinballStage
				candidates={makeCandidates(3)}
				frames={{ current: [noWinnerFrame] }}
				running
				canStart={false}
				host
				clockOffset={0}
				reduced={false}
				start={vi.fn()}
				onFinish={vi.fn()}
				options={null}
				actions={null}
			/>,
		);
		expect(screen.queryByRole("button", { name: "지금 결과 확정" })).toBeNull();

		rerender(
			<PinballStage
				candidates={makeCandidates(3)}
				frames={{ current: [makeFrame()] }}
				running
				canStart={false}
				host={false}
				clockOffset={0}
				reduced={false}
				start={vi.fn()}
				onFinish={vi.fn()}
				options={null}
				actions={null}
			/>,
		);
		expect(screen.queryByRole("button", { name: "지금 결과 확정" })).toBeNull();
	});

	it("경주 중 clockOffset이 갱신되어도 실시간 선두·순위가 초기화되지 않는다", () => {
		const frames = { current: [makeFrame()] };
		vi.spyOn(window, "requestAnimationFrame").mockImplementation(() => 1);
		vi.spyOn(window, "cancelAnimationFrame").mockImplementation(() => {});

		const { rerender } = render(
			<PinballStage
				candidates={makeCandidates(3)}
				frames={frames}
				running
				canStart={false}
				host
				clockOffset={0}
				reduced={false}
				start={vi.fn()}
				options={null}
				actions={null}
			/>,
		);
		expect(screen.getByRole("heading", { level: 2 }).textContent).toBe(
			"메뉴 2 우승",
		);

		frames.current = [];
		rerender(
			<PinballStage
				candidates={makeCandidates(3)}
				frames={frames}
				running
				canStart={false}
				host
				clockOffset={42}
				reduced={false}
				start={vi.fn()}
				options={null}
				actions={null}
			/>,
		);
		expect(screen.getByRole("heading", { level: 2 }).textContent).toBe(
			"메뉴 2 우승",
		);
	});

	it("동작 줄이기 모드 경주 중에는 보드 애니메이션 대신 진행률 목록을 표시한다", () => {
		vi.useFakeTimers();
		try {
			const frames = { current: [makeFrame()] };
			render(
				<PinballStage
					candidates={makeCandidates(3)}
					frames={frames}
					running
					canStart={false}
					host={false}
					clockOffset={0}
					reduced
					start={vi.fn()}
					options={null}
					actions={null}
				/>,
			);
			act(() => {
				vi.advanceTimersByTime(250);
			});
			expect(document.querySelector(".course")).toBeNull();
			const list = screen.getByRole("list", { name: "전체 후보 순위" });
			expect(within(list).getByText("골인")).toBeTruthy();
			expect(within(list).getByText("50%")).toBeTruthy();
			expect(within(list).getByText("30%")).toBeTruthy();
		} finally {
			vi.useRealTimers();
		}
	});

	it("게스트에게 대기 안내와 100개 초과 안내를 표시하고 조기 확정 결과의 골인 인원을 구분한다", () => {
		const { rerender } = render(
			<PinballStage
				candidates={makeCandidates(101)}
				running={false}
				canStart={false}
				host={false}
				clockOffset={0}
				reduced={false}
				start={vi.fn()}
				options={null}
				actions={null}
			/>,
		);
		expect(screen.getByText(/후보가 100개를 넘어/)).toBeTruthy();

		rerender(
			<PinballStage
				candidates={makeCandidates(3)}
				ranking={[2, 0, 1]}
				finishedCount={1}
				running={false}
				canStart={false}
				host={false}
				clockOffset={0}
				reduced={false}
				start={vi.fn()}
				options={null}
				actions={null}
			/>,
		);
		expect(screen.getByText("1 골인 · 2 리타이어")).toBeTruthy();
		const list = screen.getByRole("list", { name: "전체 후보 순위" });
		expect(within(list).getAllByText("골인")).toHaveLength(1);
		expect(within(list).getAllByText("리타이어")).toHaveLength(2);
		expect(list.querySelectorAll("li[data-retired]")).toHaveLength(2);
		expect(
			within(list).getByText("3위").closest("li")?.hasAttribute("data-retired"),
		).toBe(true);
	});
});
