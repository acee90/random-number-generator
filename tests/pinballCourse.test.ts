import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { expect, it } from "vitest";
import { createWorld } from "@/lib/pinball/world.js";

it("lets the entire pack clear the right-hand pasta chute and finish", async () => {
	const require = createRequire(import.meta.url);
	const factory = require("box2d-wasm/dist/umd/Box2D.js");
	const wasmBinary = readFileSync(
		require.resolve("box2d-wasm/dist/umd/Box2D.wasm"),
	);
	const engine = await factory({ wasmBinary });
	// This starting pack used to wedge a marble between the right pin and the chute.
	let state = Math.imul(2, 2654435761);
	const world = createWorld(engine, 30, () => {
		state = (Math.imul(1664525, state) + 1013904223) >>> 0;
		return state / 2 ** 32;
	});
	for (let i = 0; i < 9000; i++) if (world.advance()) break;
	const ids = world.frame().finishes.map((f) => f.id);
	expect(new Set(ids).size).toBe(30);
});
