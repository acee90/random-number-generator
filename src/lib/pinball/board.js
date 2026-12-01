// All measurements are world coordinates. The same outlines create fixtures and artwork.
export const WIDTH = 16,
	HEIGHT = 109,
	GOAL = 106,
	VIEW = 23,
	BALL = 0.4,
	PIN = 0.32;
const startColumns = 10;
const startRowGap = 1.3;

// Extend the tray upstream once three rows fill the space above the first rice ball.
export function startTop(count) {
	return -Math.max(0, Math.ceil(count / startColumns) - 3) * startRowGap;
}

export function startPosition(slot, count) {
	const columns = Math.min(count, startColumns);
	return [
		(WIDTH - (columns - 1) * 1.5) / 2 + (slot % startColumns) * 1.5,
		startTop(count) + 1 + Math.floor(slot / startColumns) * startRowGap,
	];
}
// Organic diagonal & chevron pin clusters keeping >= 1.0m clearance from moving hazards.
export const pins = [
	[3.2, 9.6],
	[5.6, 10.2],
	[8.0, 9.4],
	[10.6, 10.4],
	[13.2, 9.5],
	[8.2, 22.4],
	[14.5, 22.8],
	[8.2, 28.0],
	[14.4, 27.6],
	[7.8, 40.0],
	[1.8, 46.4],
	[8.2, 46.0],
	[12.5, 40.3],
	[8.2, 64.0],
	[14.5, 64.4],
	[8.2, 69.8],
	[14.4, 69.6],
	[8.2, 80.4],
	[8.0, 86.0],
	[2.0, 86.2],
	[4.2, 96.4],
	[13.0, 96.6],
	[2.6, 103.2],
	[5.4, 103.6],
	[8.2, 103.0],
	[11.0, 103.6],
	[13.8, 103.2],
];
// Side wafer bridges anchored cleanly into alternating walls at steeper angles.
export const rails = [
	[1.2, 29.4, 2.0, 0.56],
	[14.8, 46.8, 2.0, -0.56],
	[1.2, 62.8, 2.0, 0.56],
	[14.8, 78.8, 2.0, -0.56],
];
// Symmetric pointed Swiss cheese wedge mounted along left and right walls with steep downhill slopes.
export const cheeseOutline = [
	[-1.05, -1.32],
	[1.42, 0],
	[-1.05, 1.32],
];
// center x, center y, scale, angle
export const wedges = [
	[0.55, 7.0, 0.95, 0.14],
	[15.45, 17.6, 1.05, Math.PI - 0.12],
	[0.55, 24.4, 1.0, -0.1],
	[0.55, 36.4, 1.05, 0.12],
	[15.45, 40.4, 1.05, Math.PI + 0.14],
	[15.45, 51.4, 1.0, Math.PI - 0.14],
	[15.45, 61.0, 1.05, Math.PI + 0.1],
	[0.55, 66.8, 1.0, 0.16],
	[0.55, 78.2, 1.05, -0.1],
	[15.45, 84.0, 1.02, Math.PI - 0.12],
	[0.55, 97.4, 0.95, 0.14],
	[15.45, 97.8, 0.95, Math.PI - 0.14],
];
// Chunky faceted baguette bar forming diagonal zig-zag walls and interior lane splitters.
export const baguetteOutline = [
	[-2.05, -0.26],
	[-1.62, -0.48],
	[1.62, -0.48],
	[2.05, -0.26],
	[2.05, 0.26],
	[1.62, 0.48],
	[-1.62, 0.48],
	[-2.05, 0.26],
];
// center x, center y, scale, angle
export const loaves = [
	[5.2, 24.6, 1.0, 0.52],
	[10.4, 43.2, 1.02, -0.5],
	[7.4, 49.4, 0.92, 0.44],
	[5.2, 66.8, 1.0, 0.52],
	[10.8, 83.4, 1.0, -0.5],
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
	[5.2, 5.6, 1.04, 0.24],
	[11.0, 6.8, 0.98, -0.28],
	[3.4, 19.6, 0.86, 0.34],
	[12.0, 37.6, 0.88, -0.32],
	[12.4, 57.6, 0.84, -0.3],
	[3.4, 71.8, 0.86, 0.32],
	[8.8, 97.6, 0.94, -0.2],
];
// Asymmetric diagonal pasta sweeps force alternating right/left bends and off-center drops.
export const chutes = [
	[
		[16.4, 9.4],
		[14.8, 10.2],
		[13.6, 11.4],
		[12.4, 12.4],
	],
	[
		[-0.4, 11.2],
		[3.2, 13.2],
		[6.4, 15.8],
		[9.6, 18.4],
	],
	[
		[16.4, 29.2],
		[12.8, 31.2],
		[9.6, 33.8],
		[6.4, 36.4],
	],
	[
		[-0.4, 47.4],
		[1.6, 48.6],
		[3.2, 50.0],
		[4.6, 51.2],
	],
	[
		[-0.4, 54.0],
		[3.0, 56.0],
		[6.2, 58.6],
		[9.4, 61.2],
	],
	[
		[16.4, 71.2],
		[12.8, 73.2],
		[9.6, 75.8],
		[6.4, 78.4],
	],
	[
		[-0.4, 87.2],
		[2.2, 88.8],
		[4.6, 90.6],
		[6.6, 92.6],
	],
	[
		[16.4, 87.8],
		[14.4, 89.2],
		[12.6, 90.8],
		[11.2, 92.6],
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
	[11.4, 25.0, 2.15, -3.0],
	[4.6, 43.0, 2.15, 3.05],
	[11.4, 66.8, 2.15, -3.05],
	[4.8, 82.8, 2.15, 3.1],
];
// Off-center citrus launchers guard each hairpin exit; leaders pop back up while trailers slip past.
export const springs = [
	[12.0, 20.0, -1],
	[4.0, 37.8, 1],
	[11.8, 62.0, -1],
	[8.9, 94.0, -1],
];
export const SPRING = 0.86,
	SPRING_RECHARGE = 135,
	RAIL = 0.18;
