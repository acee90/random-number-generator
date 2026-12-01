import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { expect, it } from "vitest";
import { BALL, breadOutline, sandwiches, WIDTH } from "@/lib/pinball/board.js";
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

it("starts all 100 marbles inside the lane, clear of each other and the first obstacle", async () => {
	const require = createRequire(import.meta.url);
	const engine = await require("box2d-wasm/dist/umd/Box2D.js")({
		wasmBinary: readFileSync(require.resolve("box2d-wasm/dist/umd/Box2D.wasm")),
	});
	const world = createWorld(engine, 100, Math.random);
	try {
		const frame = world.frame();
		const [, centerY, scale, angle] = sandwiches[0];
		const obstacleTop = Math.min(
			...breadOutline.map(
				([x, y]) =>
					centerY + scale * (x * Math.sin(angle) + y * Math.cos(angle)),
			),
		);
		const centers = frame.positions.map(([x, y]) => [x / 1000, y / 1000]);
		expect(centers).toHaveLength(100);
		for (const [i, [x, y]] of centers.entries()) {
			expect(x - BALL).toBeGreaterThan(0);
			expect(x + BALL).toBeLessThan(WIDTH);
			expect(y - BALL).toBeGreaterThan(frame.camera / 1000);
			expect(y + BALL).toBeLessThan(obstacleTop);
			for (const [otherX, otherY] of centers.slice(i + 1)) {
				expect(Math.hypot(x - otherX, y - otherY)).toBeGreaterThan(2 * BALL);
			}
		}
	} finally {
		world.destroy();
	}
});
