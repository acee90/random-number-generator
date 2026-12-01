export const maxPinballCandidates = 100;
export const pinballRetireSeconds = 5;
export const pinballRetireTicks = pinballRetireSeconds * 60;

export type RaceState = {
	tick: number;
	camera: number;
	positions: number[][];
	angles: number[];
	flashes: number[];
	finishes: { id: number; tick: number; fraction: number }[];
};
export type PinballFrame = RaceState & {
	type: "pinball";
	round: string;
	start: number;
	standings: number[];
	standingsTick: number;
};
/** Remaining whole seconds until non-finishers retire after 1st place crosses, or null if inactive. */
export function pinballRetireCountdown(
	state: Pick<RaceState, "tick" | "finishes" | "positions">,
	displayTick = state.tick,
): number | null {
	if (
		state.finishes.length === 0 ||
		state.finishes.length >= state.positions.length
	)
		return null;
	const deadline = state.finishes[0].tick + pinballRetireTicks;
	return Math.max(0, Math.ceil((deadline - displayTick) / 60));
}
export function isPinballRetireDeadlineReached(
	state: Pick<RaceState, "tick" | "finishes" | "positions">,
): boolean {
	return (
		state.finishes.length > 0 &&
		state.finishes.length < state.positions.length &&
		state.tick >= state.finishes[0].tick + pinballRetireTicks
	);
}
/** Finished places are final. On this downhill course, a lower ball leads. */
export function rankPinball(state: RaceState): number[] {
	const finished = state.finishes.map((entry) => entry.id - 1);
	const crossed = new Set(finished);
	const racing = state.positions
		.map((_, index) => index)
		.filter((index) => !crossed.has(index));
	racing.sort((a, b) => state.positions[b][1] - state.positions[a][1] || a - b);
	return finished.concat(racing);
}

export function isPinballFrame(
	f: Record<string, unknown>,
): f is Record<string, unknown> & PinballFrame {
	const finite = (n: unknown) => typeof n === "number" && Number.isFinite(n);
	const integer = (n: unknown): n is number =>
		typeof n === "number" && Number.isSafeInteger(n) && n >= 0;
	const vector = (v: unknown, size: number) =>
		Array.isArray(v) && v.length === size && v.every(finite);
	const n = Array.isArray(f.positions) ? f.positions.length : 0;
	return (
		f.type === "pinball" &&
		typeof f.round === "string" &&
		integer(f.start) &&
		integer(f.tick) &&
		finite(f.camera) &&
		integer(f.standingsTick) &&
		f.standingsTick <= f.tick &&
		Array.isArray(f.standings) &&
		f.standings.length === n &&
		new Set(f.standings).size === n &&
		f.standings.every((i) => integer(i) && i < n) &&
		n > 0 &&
		n <= maxPinballCandidates &&
		(f.positions as unknown[]).every((p) => vector(p, 2)) &&
		vector(f.angles, 4) &&
		vector(f.flashes, 4) &&
		Array.isArray(f.finishes) &&
		f.finishes.length <= n &&
		f.finishes.every(
			(e) =>
				e &&
				Number.isInteger(e.id) &&
				e.id >= 1 &&
				e.id <= n &&
				integer(e.tick) &&
				e.tick <= Number(f.tick) &&
				finite(e.fraction),
		)
	);
}
