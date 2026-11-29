import makeBox2D from "box2d-wasm/dist/es/Box2D.js";
import wasmUrl from "box2d-wasm/dist/es/Box2D.wasm?url";
import type { PinballFrame } from "@/lib/pinball";
import { simulatePinball } from "./simulate";

let engine: ReturnType<typeof makeBox2D> | undefined;

export async function runSoloPinball(
	round: string,
	count: number,
	publish: (frame: PinballFrame) => void,
	shouldFinish: () => boolean,
) {
	engine ??= makeBox2D({ locateFile: () => wasmUrl }).catch((error) => {
		engine = undefined;
		throw error;
	});
	return simulatePinball(await engine, round, count, publish, shouldFinish);
}
