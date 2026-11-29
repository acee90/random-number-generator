// Each pastry moves on a horizontal track. Its position depends only on the race tick.
export const shuttles = [
	{ x: 7.8, y: 22.7, travel: 3.35, period: 202, phase: 0 },
	{ x: 4.5, y: 42.6, travel: 2.2, period: 154, phase: 0.2 },
	{ x: 11.1, y: 59.4, travel: 2.7, period: 179, phase: 0.56 },
	{ x: 7.3, y: 83.6, travel: 3.65, period: 233, phase: 0.33 },
	{ x: 8.0, y: 100.6, travel: 3.5, period: 169, phase: 0.75 },
];
export const pastryOutline = [
	[-1.32, 0.04],
	[-1.02, -0.46],
	[-0.36, -0.62],
	[0.54, -0.53],
	[1.08, -0.29],
	[1.32, 0.04],
	[0.99, 0.45],
	[-0.98, 0.45],
];
export function shuttleX(gate, tick) {
	return (
		gate.x +
		gate.travel * Math.sin(2 * Math.PI * (tick / gate.period + gate.phase))
	);
}
