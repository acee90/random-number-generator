import type { RaceState } from "../pinball";
export function createWorld(
	engine: unknown,
	count: number,
	random: () => number,
): {
	advance(): boolean;
	firstFinishTick(): number | null;
	frame(): RaceState;
	destroy(): void;
};
