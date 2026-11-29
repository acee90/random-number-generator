// All measurements are world coordinates. The same outlines create fixtures and artwork.
export const WIDTH = 16,
	HEIGHT = 109,
	GOAL = 106,
	VIEW = 23,
	BALL = 0.4,
	PIN = 0.32;
export const pins = [
	10.5, 13.5, 27.4, 30.4, 45, 55.8, 61.8, 72.2, 80, 91.9, 97,
].flatMap((y, row) =>
	Array.from({ length: row % 2 ? 5 : 6 }, (_, col) => [
		1.5 + col * 2.6 + (row % 2) * 1.25,
		y,
	]),
);
// Short wafer bridges. The longer banks below bend and feed different lanes.
export const rails = [
	[1.9, 15.5, 2.3, 0.41],
	[14, 25.6, 2.4, -0.5],
	[3.2, 40.0, 3.8, 0.46],
	[13.5, 53.3, 3.1, -0.49],
	[2.2, 66.9, 2.8, 0.47],
	[13.7, 78.1, 2.8, -0.5],
	[2.7, 89.6, 3.2, 0.47],
	[13.2, 94.7, 3.6, -0.48],
];
// The sloped crust sheds marbles on both sides of the tip.
export const breadOutline = [
	[-1.62, 0.36],
	[-0.34, -1.08],
	[-0.05, -1.16],
	[1.57, 0.3],
	[1.38, 0.68],
	[-1.4, 0.8],
];
// center x, center y, scale, tilt
export const sandwiches = [
	[8, 6.5, 1.32, 0.07],
	[3.2, 8.2, 0.85, -0.15],
	[12.8, 8.1, 0.9, 0.15],
	[7.4, 18.4, 1.1, -0.17],
	[10.7, 32.5, 0.84, 0.16],
	[3.4, 36.0, 1.15, -0.18],
	[9.6, 46.8, 0.94, 0.22],
	[5.1, 58.8, 1.08, -0.24],
	[8.3, 68.8, 1.22, 0.18],
	[12.5, 73.5, 0.87, -0.22],
	[3.2, 85.2, 1.1, 0.18],
	[7.9, 94.1, 1.18, -0.08],
];
// Cubic centre lines form open downhill chutes, with round joints.
export const chutes = [
	[
		[-0.4, 16.2],
		[1.9, 16.4],
		[3, 20.9],
		[6.2, 20.8],
	],
	[
		[16.4, 14.7],
		[13.2, 14.8],
		[13.4, 19.6],
		[10.6, 20.3],
	],
	[
		[-0.3, 31.8],
		[1.7, 31.6],
		[2.7, 33.5],
		[4.9, 33.6],
	],
	[
		[16.3, 36.2],
		[13.4, 36.3],
		[13.1, 40.4],
		[9.9, 41.3],
	],
	[
		[-0.4, 47.2],
		[3.3, 48],
		[1.4, 52.1],
		[5.4, 53.1],
	],
	[
		[16.4, 63.5],
		[13.9, 63.4],
		[13.9, 67.6],
		[10.9, 68.1],
	],
	[
		[-0.4, 73.8],
		[1.9, 74.3],
		[2.2, 78.2],
		[5.4, 78.4],
	],
	[
		[16.4, 85.8],
		[14.6, 85.9],
		[14.4, 89.4],
		[11.3, 90.3],
	],
	[
		[-0.4, 96.5],
		[3.7, 97.2],
		[1.6, 101.3],
		[5.4, 102.1],
	],
	[
		[16.4, 98.2],
		[14.9, 98.5],
		[14.8, 101.8],
		[12.4, 102.1],
	],
];
export function chuteSamples([a, b, c, d]) {
	return Array.from({ length: 13 }, (_, i) => {
		const t = i / 12,
			u = 1 - t;
		return a.map(
			(v, j) =>
				u * u * u * v +
				3 * u * u * t * b[j] +
				3 * u * t * t * c[j] +
				t * t * t * d[j],
		);
	});
}
export const CHUTE_RADIUS = 0.22;
// Three convex whisk blades meet at the hub; points are fractions of the blade length.
export const bladeOutline = [
	[-0.07, -0.08],
	[0.52, -0.24],
	[0.87, -0.18],
	[1, -0.05],
	[0.97, 0.1],
	[0.75, 0.22],
	[0.49, 0.21],
	[-0.07, 0.08],
];
export const spinners = [
	[7.4, 35.3, 2.35, 1.4],
	[8.2, 50.5, 2.65, -1.6],
	[7.8, 74.7, 2.4, 1.65],
	[8.0, 87.8, 2.25, -1.45],
];
export const springs = [
	[4.1, 25.6, 1],
	[13.2, 57.3, -1],
	[2.8, 70.7, 1],
	[11.6, 97.7, -1],
];
export const SPRING = 0.86,
	RAIL = 0.18;
