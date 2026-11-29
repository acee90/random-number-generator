import {
	BALL,
	baguetteOutline,
	bladeOutline,
	breadOutline,
	CHUTE_RADIUS,
	cheeseOutline,
	chuteSamples,
	chutes,
	GOAL,
	HEIGHT,
	loaves,
	PIN,
	pins,
	RAIL,
	rails,
	SPRING,
	SPRING_RECHARGE,
	sandwiches,
	spinners,
	springs,
	VIEW,
	WIDTH,
	wedges,
} from "./board.js";
import { pastryOutline, shuttles, shuttleX } from "./shuttles.js";

export function createWorld(b, count, random) {
	const gravity = new b.b2Vec2(0, 12.6);
	const world = new b.b2World(gravity);
	b.destroy(gravity);
	const def = new b.b2BodyDef(),
		pos = new b.b2Vec2(0, 0);
	const circle = new b.b2CircleShape(),
		wall = new b.b2PolygonShape();
	function body(x, y, shape, type = b.b2_staticBody, angle = 0, rest = 0.42) {
		pos.Set(x, y);
		def.set_position(pos);
		def.set_type(type);
		def.set_angle(angle);
		const result = world.CreateBody(def);
		result.CreateFixture(shape, 1).SetRestitution(rest);
		return result;
	}
	wall.SetAsBox(0.5, HEIGHT);
	body(-0.5, HEIGHT / 2, wall);
	body(WIDTH + 0.5, HEIGHT / 2, wall);
	circle.set_m_radius(PIN);
	for (const [x, y] of pins) body(x, y, circle, b.b2_staticBody, 0, 0.52);
	circle.set_m_radius(SPRING);
	for (const [x, y] of springs) body(x, y, circle, b.b2_staticBody, 0, 0.46);
	for (const [x, y, length, angle] of rails) {
		wall.SetAsBox(length, RAIL);
		body(x, y, wall, b.b2_staticBody, angle, 0.42);
	}
	function setOutline(points) {
		const [vertices, free] = b.pointsToVec2Array(
			points.map(([x, y]) => ({ x, y })),
		);
		wall.Set(vertices, points.length);
		free();
	}
	for (const [x, y, scale, angle] of sandwiches) {
		setOutline(breadOutline.map(([px, py]) => [px * scale, py * scale]));
		body(x, y, wall, b.b2_staticBody, angle, 0.45);
	}
	for (const [x, y, scale, angle] of wedges) {
		setOutline(cheeseOutline.map(([px, py]) => [px * scale, py * scale]));
		body(x, y, wall, b.b2_staticBody, angle, 0.58);
	}
	for (const [x, y, scale, angle] of loaves) {
		setOutline(baguetteOutline.map(([px, py]) => [px * scale, py * scale]));
		body(x, y, wall, b.b2_staticBody, angle, 0.46);
	}
	for (const curve of chutes) {
		const points = chuteSamples(curve);
		for (let i = 1; i < points.length; i++) {
			const [x, y] = points[i - 1],
				[nx, ny] = points[i];
			const dx = nx - x,
				dy = ny - y;
			wall.SetAsBox(Math.hypot(dx, dy) / 2, CHUTE_RADIUS);
			body(
				(x + nx) / 2,
				(y + ny) / 2,
				wall,
				b.b2_staticBody,
				Math.atan2(dy, dx),
				0.34,
			);
		}
		circle.set_m_radius(CHUTE_RADIUS);
		for (const [x, y] of points) body(x, y, circle, b.b2_staticBody, 0, 0.34);
	}
	setOutline(pastryOutline);
	const gates = shuttles.map((g) =>
		body(shuttleX(g, 0), g.y, wall, b.b2_kinematicBody, 0, 0.48),
	);
	const rotors = spinners.map(([x, y, length, speed]) => {
		circle.set_m_radius(length * 0.21);
		const rotor = body(x, y, circle, b.b2_kinematicBody, 0, 0.5);
		for (let i = 0; i < 3; i++) {
			const a = (i * 2 * Math.PI) / 3;
			setOutline(
				bladeOutline.map(([px, py]) => [
					length * (px * Math.cos(a) - py * Math.sin(a)),
					length * (px * Math.sin(a) + py * Math.cos(a)),
				]),
			);
			rotor.CreateFixture(wall, 1).SetRestitution(0.58);
		}
		rotor.SetAngularVelocity(speed);
		return rotor;
	});
	circle.set_m_radius(BALL);
	const slots = Array.from({ length: count }, (_, i) => i);
	for (let i = slots.length - 1; i > 0; i--) {
		const j = Math.floor(random() * (i + 1));
		[slots[i], slots[j]] = [slots[j], slots[i]];
	}
	const balls = slots.map((slot) =>
		body(
			(WIDTH - (Math.min(count, 10) - 1) * 1.5) / 2 +
				(slot % 10) * 1.5 +
				random() * 0.25,
			1 + Math.floor(slot / 10) * 1.3,
			circle,
			b.b2_dynamicBody,
			0,
			0.44,
		),
	);
	b.destroy(def);
	b.destroy(circle);
	b.destroy(wall);
	let destroyed = false;
	const positions = () =>
		balls.map((ball) => {
			const p = ball.GetPosition();
			return [Math.round(p.x * 1000), Math.round(p.y * 1000)];
		});
	let tick = 0,
		camera = 0;
	const finishes = [],
		finished = new Set(),
		springHits = balls.map(() => springs.map(() => 0));
	const flashes = springs.map(() => -SPRING_RECHARGE),
		lastY = balls.map((ball) => ball.GetPosition().y);
	return {
		firstFinishTick() {
			return finishes[0]?.tick ?? null;
		},
		frame() {
			return {
				tick,
				positions: positions(),
				winner: finishes[0]?.id ?? null,
				finishes: finishes.slice(),
				camera: Math.round(camera * 1000),
				angles: rotors.map((r) => Math.round(r.GetAngle() * 10000) / 10000),
				flashes: flashes.slice(),
			};
		},
		advance() {
			const previous = balls.map((ball) => ball.GetPosition().y);
			gates.forEach((gate, i) => {
				pos.Set(
					(shuttleX(shuttles[i], tick + 1) - gate.GetPosition().x) * 60,
					0,
				);
				gate.SetLinearVelocity(pos);
			});
			world.Step(1 / 60, 8, 3);
			tick++;
			const crossed = [],
				activeY = [];
			balls.forEach((ball, i) => {
				if (finished.has(i)) return;
				const { x, y } = ball.GetPosition();
				if (y >= GOAL) {
					crossed.push({
						id: i + 1,
						tick,
						fraction: (GOAL - previous[i]) / (y - previous[i]),
					});
					finished.add(i);
					ball.SetEnabled(false);
					return;
				}
				activeY.push(y);
				for (let j = 0; j < springs.length; j++) {
					const [sx, sy, defaultDir] = springs[j];
					if (
						springHits[i][j] < 2 &&
						tick - flashes[j] >= SPRING_RECHARGE &&
						y <= sy + 0.2 &&
						Math.hypot(x - sx, y - sy) <= SPRING + BALL + 0.08
					) {
						springHits[i][j]++;
						flashes[j] = tick;
						const dx = x - sx;
						const dir = Math.abs(dx) > 0.08 ? Math.sign(dx) : defaultDir;
						pos.Set(dir * 7.4, -15.0);
						ball.SetLinearVelocity(pos);
					}
				}
				// Release a marble balanced on a peg or jammed against another marble.
				if (tick % 180 === 0) {
					if (Math.abs(y - lastY[i]) < 0.5) {
						pos.Set(x < WIDTH / 2 ? 5.2 : -5.2, -5.5);
						ball.SetLinearVelocity(pos);
					}
					lastY[i] = y;
				}
			});
			crossed.sort((a, b) => a.fraction - b.fraction || a.id - b.id);
			for (const entry of crossed) {
				finishes.push({
					...entry,
					fraction: Math.round(entry.fraction * 10000) / 10000,
				});
			}
			// Keep following the front of the remaining pack toward the finish line.
			const focus = activeY.length ? Math.max(...activeY) : GOAL;
			const top = Math.max(0, Math.min(HEIGHT - VIEW, focus - VIEW * 0.4));
			camera += Math.max(-0.48, Math.min(0.48, (top - camera) * 0.065));
			return finishes.length === balls.length;
		},
		destroy() {
			if (destroyed) return;
			destroyed = true;
			b.destroy(pos);
			b.destroy(world);
		},
	};
}
