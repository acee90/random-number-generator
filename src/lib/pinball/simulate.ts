import {
	type PinballFrame,
	pinballRetireTicks,
	rankPinball,
} from "@/lib/pinball";
import { createWorld } from "@/lib/pinball/world.js";

/** Let 250ms-buffered clients finish rendering the crossing before flipping to the result board. */
const pinballRevealGraceMs = 350;

export async function simulatePinball(
	engine: Parameters<typeof createWorld>[0],
	round: string,
	count: number,
	publish: (f: PinballFrame) => void,
	shouldFinish?: () => boolean,
) {
	const words = crypto.getRandomValues(new Uint32Array(count * 2));
	let index = 0;
	const assignedAt = Date.now();
	const race = createWorld(engine, count, () => words[index++] / 2 ** 32);
	try {
		const start = assignedAt + 500;
		let tick = 0;
		let standings: number[] = [],
			standingsTick = -30,
			finished = 0;
		const frame = (forceStandings = false): PinballFrame => {
			const state = race.frame();
			if (
				forceStandings ||
				tick - standingsTick >= 15 ||
				state.finishes.length !== finished
			) {
				standings = rankPinball(state);
				standingsTick = tick;
				finished = state.finishes.length;
			}
			return {
				type: "pinball",
				round,
				start,
				standings,
				standingsTick,
				...state,
			};
		};
		publish(frame());
		while (tick < 9000) {
			await new Promise((resolve) => setTimeout(resolve, 50));
			const earlyBeforeStep = finished > 0 && Boolean(shouldFinish?.());
			const target = Math.min(
				tick + 12,
				Math.floor((Date.now() - start) * 0.06),
				9000,
			);
			if (target <= tick && !earlyBeforeStep) continue;
			let done = false;
			if (!earlyBeforeStep) {
				while (tick < target && !done) {
					done = race.advance();
					tick++;
					const firstFinishTick = race.firstFinishTick();
					if (
						!done &&
						firstFinishTick !== null &&
						tick >= firstFinishTick + pinballRetireTicks
					)
						break;
				}
			}
			const firstFinishTick = race.firstFinishTick();
			const retired =
				!done &&
				firstFinishTick !== null &&
				tick >= firstFinishTick + pinballRetireTicks;
			const early =
				!done &&
				!retired &&
				(earlyBeforeStep || firstFinishTick !== null) &&
				Boolean(shouldFinish?.());
			const state = frame(done || retired || early);
			publish(state);
			if (done || retired || early) {
				const finishedAt = Date.now();
				await new Promise((resolve) =>
					setTimeout(resolve, pinballRevealGraceMs),
				);
				return {
					assignedAt,
					startedAt: start,
					finishedAt,
					ranking: done
						? state.finishes.map((entry) => entry.id - 1)
						: rankPinball(state),
					finishedCount: state.finishes.length,
				};
			}
		}
		throw Error("Pinball time limit reached");
	} finally {
		race.destroy();
	}
}
