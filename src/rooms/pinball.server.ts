import makeBox2D from "box2d-wasm/dist/es/Box2D.js";
import wasm from "box2d-wasm/dist/es/Box2D.wasm?module";
import { simulatePinball } from "@/lib/pinball/simulate";
import type { PinballFrame } from "@/lib/pinball";

/** Keep one shared Box2D WASM heap per isolate; each race destroys its own world. */
let enginePromise: ReturnType<typeof makeBox2D> | null = null;

function getBox2DEngine() {
	if (!enginePromise) {
		enginePromise = makeBox2D({
			locateFile: (name) => name,
			instantiateWasm(imports, receive) {
				const instance = new WebAssembly.Instance(wasm, imports);
				receive(instance);
				return instance.exports;
			},
		}).catch((error) => {
			enginePromise = null;
			throw error;
		});
	}
	return enginePromise;
}

export async function runPinball(
	round: string,
	count: number,
	publish: (frame: PinballFrame) => void,
	shouldFinish?: () => boolean,
) {
	return simulatePinball(
		await getBox2DEngine(),
		round,
		count,
		publish,
		shouldFinish,
	);
}
