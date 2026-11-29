import type { JSX, Ref } from "react";
export function ballColor(id: number): string;
export default function Course(props: {
	board: Ref<SVGSVGElement>;
	rotors: Ref<SVGGElement>;
	bumpers: Ref<SVGGElement>;
	positions: Ref<SVGGElement>;
	count?: number;
	labels?: readonly number[];
}): JSX.Element;
