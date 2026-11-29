import { Container, Graphics, Text } from "pixi.js";
import type { Control, StageLayout, StageScene } from "./layout";
import { picnic } from "./palette";

export function layer(parent: Container, x = 0, y = 0) {
	const child = parent.addChild(new Container());
	child.position.set(x, y);
	return child;
}
export function pen(parent: Container) {
	return parent.addChild(new Graphics());
}
export function line(
	g: Graphics,
	x1: number,
	y1: number,
	x2: number,
	y2: number,
	color: number,
	width = 1,
) {
	g.moveTo(x1, y1).lineTo(x2, y2).stroke({ color, width, cap: "round" });
}
export function lettering(
	parent: Container,
	value: string,
	x: number,
	y: number,
	size: number,
	fill: number,
	options: {
		serif?: boolean;
		maxWidth?: number;
		maxHeight?: number;
	} = {},
) {
	const glyph = new Text({
		text: value,
		style: {
			fontFamily: options.serif
				? ["Georgia", "serif"]
				: ["Apple SD Gothic Neo", "Malgun Gothic", "Arial", "sans-serif"],
			fontWeight: "700",
			fontSize: size,
			lineHeight: size * 1.13,
			align: "center",
			fill,
			padding: 2,
		},
		resolution: 2.5,
	});
	glyph.anchor.set(0.5);
	glyph.position.set(x, y);
	glyph.scale.set(
		Math.min(
			1,
			(options.maxWidth ?? Infinity) / Math.max(1, glyph.width),
			(options.maxHeight ?? Infinity) / Math.max(1, glyph.height),
		),
	);
	return parent.addChild(glyph);
}

export function drawCloth(
	parent: Container,
	{ width, height }: Pick<StageLayout, "width" | "height">,
) {
	const g = pen(parent);
	g.roundRect(0, 0, width, height, 18).fill(picnic.paper);
}

export function stateFill(
	scene: Pick<StageScene, "hover" | "pressed">,
	control: Control,
	normal: number,
	hover: number,
	pressed: number,
	enabled: boolean,
) {
	if (enabled && scene.pressed === control) return pressed;
	if (enabled && scene.hover === control) return hover;
	return normal;
}

export function drawSound(
	parent: Container,
	layout: StageLayout,
	scene: StageScene,
	rtl: boolean,
) {
	const sound = scene.sound;
	if (!sound) return;
	const { width, pad, top } = layout;
	const ink = picnic.ink,
		paper = picnic.cream;
	const speaker = layer(parent, rtl ? pad + 22 : width - pad - 22, top + 22),
		icon = pen(speaker);
	icon
		.circle(0, 0, 21.5)
		.fill(stateFill(scene, "sound", paper, 0xffeccc, 0xf6d9a7, sound.supported))
		.poly([-10, -3, -6, -3, -1, -7, -1, 7, -6, 3, -10, 3])
		.fill(ink);
	if (sound.enabled) {
		icon
			.moveTo(3, -4)
			.quadraticCurveTo(7, 0, 3, 4)
			.moveTo(6, -7)
			.quadraticCurveTo(13, 0, 6, 7)
			.stroke({ color: ink, width: 1.7, cap: "round" });
	} else {
		line(icon, 3, -4, 9, 3, ink, 1.7);
		line(icon, 9, -4, 3, 3, ink, 1.7);
	}
	if (!sound.supported) speaker.alpha = 0.65;
}

export function drawHub(
	parent: Container,
	layout: StageLayout,
	scene: StageScene,
) {
	const { width, wheelY, hubSize } = layout;
	const hub = layer(parent, width / 2, wheelY);
	const scale = hubSize / 94;
	hub.scale.set(scale);
	const g = pen(hub),
		cream = picnic.cream,
		{ wheel } = scene;
	const normal = wheel.disabled && !wheel.busy ? 0x6a635d : picnic.ink;
	g.circle(0, 0, 44).fill(
		stateFill(scene, "draw", normal, 0x4a4037, 0x342921, !wheel.disabled),
	);
	if (wheel.busy) {
		g.poly([3, -27, -8, -15, -1, -15, -3, -7, 8, -19, 1, -19]).fill(cream);
	} else {
		g.moveTo(-9, -18)
			.quadraticCurveTo(-2, -18, 1, -13)
			.quadraticCurveTo(4, -9, 9, -10)
			.moveTo(-9, -10)
			.quadraticCurveTo(-4, -10, -1, -15)
			.quadraticCurveTo(3, -21, 9, -20)
			.moveTo(6, -23)
			.lineTo(10, -20)
			.lineTo(7, -17)
			.moveTo(6, -13)
			.lineTo(10, -10)
			.lineTo(7, -7)
			.stroke({ color: cream, width: 1.85, cap: "round", join: "round" });
	}
	lettering(hub, wheel.caption, 0, 4, Math.max(20, 12.5 / scale), cream, {
		maxWidth: 72,
	});
	lettering(hub, `${wheel.count}곳`, 0, 24, Math.max(12, 8.5 / scale), cream, {
		maxWidth: 62,
	});
}
