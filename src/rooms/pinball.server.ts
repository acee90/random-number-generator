import makeBox2D from "box2d-wasm/dist/es/Box2D.js";
import wasm from "box2d-wasm/dist/es/Box2D.wasm?module";
import { type PinballFrame, rankPinball } from "@/lib/pinball";
import { createWorld } from "@/lib/pinball/world.js";

export async function runPinball(
	round: string,
	count: number,
	publish: (f: PinballFrame) => void,
) {
	const engine = await makeBox2D({
		locateFile: (name) => name,
		instantiateWasm(imports, receive) {
			const instance = new WebAssembly.Instance(wasm, imports);
			receive(instance);
			return instance.exports;
		},
	});
	const words = crypto.getRandomValues(new Uint32Array(count * 2));
	let index = 0;
	const race = createWorld(engine, count, () => words[index++] / 2 ** 32);
	const start = Date.now() + 500;
	let tick = 0;
	let standings: number[] = [],
		standingsTick = -30,
		finished = 0;
	const frame = (): PinballFrame => {
		const state = race.frame();
		if (tick - standingsTick >= 15 || state.finishes.length !== finished) {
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
		const target = Math.min(
			tick + 12,
			Math.floor((Date.now() - start) * 0.06),
			9000,
		);
		if (target <= tick) continue;
		let done = false;
		while (tick < target && !done) {
			done = race.advance();
			tick++;
		}
		const state = frame();
		publish(state);
		if (done)
			return {
				startedAt: start,
				ranking: state.finishes.map((entry) => entry.id - 1),
			};
	}
	throw Error("Pinball time limit reached");
}
