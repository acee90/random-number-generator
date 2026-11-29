import { type Container, Graphics } from "pixi.js";

type Box = { x: number; y: number; width: number; height: number };

export function relativeBox(element: Element, origin: DOMRect): Box {
	const { left, top, width, height } = element.getBoundingClientRect();
	return { x: left - origin.left, y: top - origin.top, width, height };
}

/** Flat layers follow the native cabinet and drum, which also own the hit targets. */
export function drawCabinet(
	back: Container,
	glass: Container,
	cabinet: HTMLElement,
	origin: DOMRect,
	drum: Box,
) {
	const style = getComputedStyle(cabinet);
	const color = (name: string) => style.getPropertyValue(name).trim();
	const { width: w, height: h } = relativeBox(cabinet, origin);
	const shell = back.addChild(new Graphics());
	shell.roundRect(0, 0, w, h, 26).fill(color("--slot-shell"));
	for (const rule of cabinet.querySelectorAll(".slot-rule")) {
		const box = relativeBox(rule, origin);
		for (let i = -1; i <= 1; i++) {
			shell
				.circle(box.x + box.width / 2 + i * 9, box.y + box.height / 2, 2.5)
				.fill(color("--slot-highlight"));
		}
	}
	const { x, y, width, height } = drum;
	const row = height / 3;
	shell.roundRect(x, y, width, height, 12).fill(color("--slot-barrel"));
	shell.rect(x, y + row, width, row).fill(color("--slot-highlight"));
	const marker = glass.addChild(new Graphics());
	for (const direction of [1, -1]) {
		const edge = direction === 1 ? x - 5 : x + width + 5;
		const cy = y + height / 2;
		marker
			.poly([edge, cy - 8, edge + direction * 12, cy, edge, cy + 8])
			.fill(color("--slot-shell-dark"));
	}
}
