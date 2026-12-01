export function startTop(count: number): number;
export function startPosition(slot: number, count: number): [number, number];
export const WIDTH: number;
export const HEIGHT: number;
export const GOAL: number;
export const VIEW: number;
export const BALL: number;
export const PIN: number;
export const CHUTE_RADIUS: number;
export const SPRING: number;
export const SPRING_RECHARGE: number;
export const RAIL: number;
export const pins: readonly [number, number][];
export const rails: readonly [number, number, number, number][];
export const cheeseOutline: readonly [number, number][];
export const wedges: readonly [number, number, number, number][];
export const baguetteOutline: readonly [number, number][];
export const loaves: readonly [number, number, number, number][];
export const breadOutline: readonly [number, number][];
export const sandwiches: readonly [number, number, number, number][];
export const chutes: readonly [
	[number, number],
	[number, number],
	[number, number],
	[number, number],
][];
export function chuteSamples(
	curve: readonly [
		[number, number],
		[number, number],
		[number, number],
		[number, number],
	],
): [number, number][];
export const bladeOutline: readonly [number, number][];
export const spinners: readonly [number, number, number, number][];
export const springs: readonly [number, number, number][];
