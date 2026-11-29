interface Shuttle {
	x: number;
	y: number;
	travel: number;
	period: number;
	phase: number;
}
export const shuttles: readonly Shuttle[];
export const pastryOutline: readonly [number, number][];
export function shuttleX(gate: Shuttle, tick: number): number;
