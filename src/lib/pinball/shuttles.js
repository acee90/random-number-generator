// Each pastry moves on a horizontal track. Its position depends only on the race tick.
export const shuttles = [
	{ x: 11.5, y: 15.0, travel: 2.0, period: 132, phase: 0.1 },
	{ x: 4.8, y: 32.8, travel: 2.1, period: 124, phase: 0.45 },
	{ x: 10.6, y: 54.4, travel: 2.5, period: 136, phase: 0.72 },
	{ x: 4.8, y: 74.8, travel: 2.1, period: 118, phase: 0.25 },
	{ x: 8.0, y: 100.8, travel: 4.3, period: 96, phase: 0.55 },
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
