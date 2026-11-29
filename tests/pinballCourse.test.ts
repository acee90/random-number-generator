import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { expect, it } from "vitest";
import { createWorld } from "@/lib/pinball/world.js";

it("lets the entire pack clear the right-hand pasta chute and reuses the engine cleanly", async () => {
	const require = createRequire(import.meta.url);
	const factory = require("box2d-wasm/dist/umd/Box2D.js");
	const wasmBinary = readFileSync(
		require.resolve("box2d-wasm/dist/umd/Box2D.wasm"),
	);
	const engine = await factory({ wasmBinary });
	const initialHeap = engine.HEAPU8.byteLength;
	// This starting pack used to wedge a marble between the right pin and the chute.
	let state = Math.imul(2, 2654435761);
	const nextRandom = () => {
		state = (Math.imul(1664525, state) + 1013904223) >>> 0;
		return state / 2 ** 32;
	};
	const world = createWorld(engine, 30, nextRandom);
	try {
		for (let i = 0; i < 9000; i++) if (world.advance()) break;
		const ids = world.frame().finishes.map((f) => f.id);
		expect(new Set(ids).size).toBe(30);
	} finally {
		world.destroy();
	}
	// Run a second race on the same WASM engine and verify heap stays bounded.
	const second = createWorld(engine, 10, nextRandom);
	try {
		for (let i = 0; i < 9000; i++) if (second.advance()) break;
		expect(second.frame().finishes).toHaveLength(10);
	} finally {
		second.destroy();
	}
	expect(engine.HEAPU8.byteLength).toBe(initialHeap);
});
