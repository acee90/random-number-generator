import { Container, Graphics, Text } from "pixi.js";
import { layoutWheelLabels, type WheelLabel, wheelFaceRadius } from "./layout";
import { picnic } from "./palette";

const turn = 2 * Math.PI;
const top = -Math.PI / 2;
const fontFamily = [
	"Pretendard",
	"Apple SD Gothic Neo",
	"Malgun Gothic",
	"sans-serif",
];

// The rotating face and stationery share a 440-unit coordinate system.
function boardLayer(stage: Container, side: number) {
	const board = stage.addChild(new Container());
	board.position.set(side / 2, side / 2);
	board.scale.set(side / 440);
	return board;
}

function lettering(
	parent: Container,
	value: string,
	fontSize: number,
	x = 0,
	anchorX = 0.5,
) {
	const text = new Text({
		text: value,
		style: {
			fontFamily,
			fontSize,
			fontWeight: "700",
			fill: picnic.ink,
			padding: 1,
		},
		resolution: 3,
	});
	text.anchor.set(anchorX, 0.5);
	text.x = x;
	parent.addChild(text);
}

function drawLabels(
	board: Container,
	labels: readonly WheelLabel[],
	side: number,
) {
	const {
		items,
		badgeWidth,
		badgeHeight,
		numberSize,
		showNames,
		nameOffset,
		nameSize,
	} = layoutWheelLabels(labels, side);
	for (const { label, x, y, rotation, nameOnRight } of items) {
		const row = board.addChild(new Container());
		row.position.set(x, y);
		row.angle = rotation;
		if (showNames) {
			row
				.addChild(new Graphics())
				.roundRect(
					-badgeWidth / 2,
					-badgeHeight / 2,
					badgeWidth,
					badgeHeight,
					badgeHeight / 2,
				)
				.fill(picnic.cream);
			lettering(
				row,
				label.name,
				nameSize,
				nameOnRight ? nameOffset : -nameOffset,
				nameOnRight ? 0 : 1,
			);
		}
		lettering(row, String(label.number), numberSize);
	}
}

export function drawRim(stage: Container, side: number) {
	const board = boardLayer(stage, side);
	const face = board.addChild(new Graphics());
	face
		.circle(0, 0, 196)
		.fill(picnic.orange)
		.circle(0, 0, 179)
		.fill(picnic.cream);
	for (let tick = 0; tick < 12; tick++) {
		const angle = (tick * turn) / 12;
		face
			.circle(187 * Math.cos(angle), 187 * Math.sin(angle), 3.5)
			.fill(picnic.cream);
	}
}

export function drawWheel(
	stage: Container,
	side: number,
	labels: readonly WheelLabel[],
	count: number,
) {
	const board = boardLayer(stage, side);
	const face = board.addChild(new Graphics());
	// Beyond the circumference in screen pixels adjacent sectors share pixels.
	const sectors = Math.min(count, Math.max(360, Math.ceil(side * Math.PI)));
	const step = turn / Math.max(1, sectors);
	for (let i = 0; i < sectors; i++) {
		const angle = top + i * step;
		const color = picnic.slices[i % picnic.slices.length];
		if (sectors === 1) face.circle(0, 0, wheelFaceRadius).fill(color);
		else
			face
				.moveTo(0, 0)
				.lineTo(
					wheelFaceRadius * Math.cos(angle),
					wheelFaceRadius * Math.sin(angle),
				)
				.arc(0, 0, wheelFaceRadius, angle, angle + step)
				.closePath()
				.fill(color);
	}
	drawLabels(board, labels, side);
}

export function drawWinnerFocus(
	graphic: Graphics,
	rotationDegrees: number,
	count: number,
) {
	const sectors = Math.max(1, Math.floor(count));
	const step = turn / sectors;
	const rotation = (((rotationDegrees % 360) + 360) % 360) * (Math.PI / 180);
	const start = top + rotation + Math.floor(-rotation / step) * step;
	graphic.clear();
	for (let sector = 1; sector < sectors; sector++) {
		const angle = start + sector * step;
		graphic
			.moveTo(0, 0)
			.lineTo(
				wheelFaceRadius * Math.cos(angle),
				wheelFaceRadius * Math.sin(angle),
			)
			.arc(0, 0, wheelFaceRadius, angle, angle + step)
			.closePath()
			.fill({ color: picnic.ink, alpha: 0.38 });
	}
	if (sectors === 1) {
		graphic
			.circle(0, 0, wheelFaceRadius - 2)
			.stroke({ color: picnic.ink, width: 5 });
		return;
	}
	graphic
		.moveTo(0, 0)
		.lineTo(
			wheelFaceRadius * Math.cos(start),
			wheelFaceRadius * Math.sin(start),
		)
		.arc(0, 0, wheelFaceRadius, start, start + step)
		.lineTo(0, 0)
		.closePath()
		.stroke({ color: picnic.ink, width: 5, join: "round" });
}

export function drawTable(stage: Container, side: number) {
	const board = boardLayer(stage, side);
	const hub = board.addChild(new Graphics());
	hub.scale.set(Math.max(1, 48 / ((92 * side) / 440)));
	hub.circle(0, 0, 51).fill(picnic.cream);
}

export function drawPointer(stage: Container, side: number) {
	const board = boardLayer(stage, side);
	const pin = board.addChild(new Graphics());
	pin.pivot.y = pin.y = -201;
	pin
		.moveTo(-15, -199)
		.bezierCurveTo(-16, -222, 16, -222, 15, -199)
		.quadraticCurveTo(14, -188, 0, -164)
		.quadraticCurveTo(-14, -187, -15, -199)
		.closePath()
		.fill(picnic.ink)
		.circle(0, -201, 5)
		.fill(picnic.cream);
	return pin;
}
