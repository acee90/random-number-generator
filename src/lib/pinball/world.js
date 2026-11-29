import {
	WIDTH,
	HEIGHT,
	GOAL,
	BALL,
	PIN,
	VIEW,
	SPRING,
	RAIL,
	pins,
	rails,
	springs,
	spinners,
} from "./board.js";

export function createWorld(b, count, random) {
	const world = new b.b2World(new b.b2Vec2(0, 11));
	const def = new b.b2BodyDef(),
		pos = new b.b2Vec2(0, 0);
	const circle = new b.b2CircleShape(),
		wall = new b.b2PolygonShape();
	function body(x, y, shape, type = b.b2_staticBody, angle = 0) {
		pos.Set(x, y);
		def.set_position(pos);
		def.set_type(type);
		def.set_angle(angle);
		const result = world.CreateBody(def);
		result.CreateFixture(shape, 1).SetRestitution(0.36);
		return result;
	}
	wall.SetAsBox(0.5, HEIGHT);
	body(-0.5, HEIGHT / 2, wall);
	body(WIDTH + 0.5, HEIGHT / 2, wall);
	circle.set_m_radius(PIN);
	for (const [x, y] of pins) body(x, y, circle);
	circle.set_m_radius(SPRING);
	for (const [x, y] of springs) body(x, y, circle);
	for (const [x, y, length, angle] of rails) {
		wall.SetAsBox(length, RAIL);
		body(x, y, wall, b.b2_staticBody, angle);
	}
	const rotors = spinners.map(([x, y, length, speed]) => {
		wall.SetAsBox(length, RAIL);
		const rotor = body(x, y, wall, b.b2_kinematicBody);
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
		),
	);
	const positions = () =>
		balls.map((ball) => {
			const p = ball.GetPosition();
			return [Math.round(p.x * 1000), Math.round(p.y * 1000)];
		});
	let tick = 0,
		camera = 0;
	const finishes = [],
		finished = new Set(),
		charges = balls.map(() => new Set());
	const flashes = springs.map(() => -100),
		lastY = balls.map((ball) => ball.GetPosition().y);
	return {
		frame() {
			return {
				tick,
				positions: positions(),
				winner: finishes[0]?.id ?? null,
				finishes: finishes.slice(),
				camera: Math.round(camera * 1000),
				angles: rotors.map((r) => r.GetAngle()),
				flashes: flashes.slice(),
			};
		},
		advance() {
			const previous = balls.map((ball) => ball.GetPosition().y);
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
					const [sx, sy, dir] = springs[j];
					if (
						!charges[i].has(j) &&
						y <= sy &&
						Math.hypot(x - sx, y - sy) <= SPRING + BALL + 0.055
					) {
						charges[i].add(j);
						flashes[j] = tick;
						pos.Set(dir * 6, -9);
						ball.SetLinearVelocity(pos);
					}
				}
				// Release a marble balanced on a peg or jammed against another marble.
				if (tick % 180 === 0) {
					if (Math.abs(y - lastY[i]) < 0.5) {
						pos.Set(x < WIDTH / 2 ? 5 : -5, -5);
						ball.SetLinearVelocity(pos);
					}
					lastY[i] = y;
				}
			});
			crossed.sort((a, b) => a.fraction - b.fraction || a.id - b.id);
			finishes.push(...crossed);
			// After the winner, return to the last remaining racers.
			const focus = activeY.length
				? finishes.length
					? Math.min(...activeY)
					: Math.max(...activeY)
				: GOAL;
			const top = Math.max(0, Math.min(HEIGHT - VIEW, focus - VIEW * 0.4));
			camera += Math.max(-0.48, Math.min(0.48, (top - camera) * 0.065));
			return finishes.length === balls.length;
		},
	};
}
