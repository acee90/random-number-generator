// World coordinates are shared by the server fixtures and the spectator artwork.
export const WIDTH = 16,
	HEIGHT = 109,
	GOAL = 106,
	VIEW = 23,
	BALL = 0.4,
	PIN = 0.32;
export const pins = [9, 12, 15, 28, 31, 54, 57, 80, 83, 96].flatMap((y, row) =>
	Array.from({ length: row % 2 ? 5 : 6 }, (_, col) => [
		1.5 + col * 2.6 + (row % 2) * 1.25,
		y,
	]),
);
// x, y, half-length, angle (radians). Sloping rails extend into the outer walls.
export const rails = [
	[3.5, 20, 4.2, 0.43],
	[12.7, 24, 4.1, -0.4],
	[3.4, 40, 4.2, 0.5],
	[12, 46, 5, -0.48],
	[3.6, 64, 4.5, 0.47],
	[12.6, 70, 4.2, -0.47],
	[3.5, 91, 4.25, 0.45],
	[13.2, 100, 3.5, -0.4],
];
export const spinners = [
	[7.8, 35, 2.6, 1.35],
	[8.6, 50, 2.8, -1.55],
	[7, 75, 2.9, 1.6],
	[8.7, 87, 2.5, -1.4],
];
// One upward, inward spring kick per ball per bumper.
export const springs = [
	[4.4, 26, 1],
	[10.6, 60, -1],
	[4, 78, 1],
	[10.8, 94, -1],
];
export const SPRING = 0.74,
	RAIL = 0.14;
