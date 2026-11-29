import type { RaceState } from "../pinball";
export function createWorld(
	engine: unknown,
	count: number,
	random: () => number,
): {
	advance(): boolean;
	frame(): RaceState;
	destroy(): void;
};
