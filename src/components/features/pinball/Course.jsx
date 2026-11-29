import React from "react";
import {
	WIDTH,
	HEIGHT,
	VIEW,
	BALL,
	PIN,
	SPRING,
	pins,
	rails,
	springs,
	spinners,
	sandwiches,
	chutes,
} from "../../../lib/pinball/board.js";

import { shuttles } from "../../../lib/pinball/shuttles.js";
import {
	KitchenBoard,
	Sandwich,
	PastaChute,
	WaferBridge,
	MovingMacaron,
	WhiskWheel,
	CitrusSpring,
} from "./KitchenCourseArt";

export function ballColor(id) {
	return "hsl(" + ((id * 137.508) % 360) + " 64% 71%)";
}
export default function Course({
	board,
	rotors,
	bumpers,
	positions,
	count = 30,
}) {
	return (
		<svg
			className="course"
			ref={board}
			viewBox={`0 0 ${WIDTH} ${VIEW}`}
			preserveAspectRatio="xMidYMid meet"
			aria-label="샌드위치 갈림길, 파스타 슈트와 회전 날개를 따라가는 주방 핀볼 코스"
			role="img"
		>
			<KitchenBoard />
			<g clipPath="url(#pinball-lane)">
				{sandwiches.map((piece) => (
					<Sandwich key={piece[1]} piece={piece} />
				))}
				{chutes.map((curve) => (
					<PastaChute key={curve[0][1]} curve={curve} />
				))}
				{shuttles.map((gate) => (
					<path
						key={gate.y}
						d={`M${gate.x - gate.travel} ${gate.y}h${gate.travel * 2}`}
						fill="none"
						stroke="#bd9587"
						strokeWidth=".09"
						strokeDasharray=".17 .22"
					/>
				))}
				<g data-shuttles="">
					{shuttles.map((gate, i) => (
						<MovingMacaron key={gate.y} gate={gate} index={i} />
					))}
				</g>
				{pins.map(([x, y]) => (
					<g key={[x, y]}>
						<circle cx={x} cy={y} r={PIN} fill="var(--pinball-pin, #abc9b5)" />
						<circle
							cx={x - 0.07}
							cy={y - 0.07}
							r=".10"
							fill="var(--card, #e1ebce)"
						/>
					</g>
				))}
				{rails.map((rail) => (
					<WaferBridge key={rail[1]} rail={rail} />
				))}
				<g ref={rotors}>
					{spinners.map(([x, y, length]) => (
						<g key={y} transform={`translate(${x} ${y})`}>
							<WhiskWheel length={length} />
						</g>
					))}
				</g>
				<g ref={bumpers}>
					{springs.map(([x, y]) => (
						<g key={y} transform={`translate(${x} ${y})`}>
							<CitrusSpring radius={SPRING} />
						</g>
					))}
				</g>
			</g>
			<g ref={positions} data-balls="">
				{Array.from({ length: count }, (_, i) => (
					<g
						key={i}
						transform={`translate(${(WIDTH - (Math.min(count, 10) - 1) * 1.5) / 2 + (i % 10) * 1.5} ${1 + Math.floor(i / 10) * 1.3})`}
					>
						<circle
							r={BALL}
							fill={ballColor(i + 1)}
							stroke="var(--ink, #142d32)"
							strokeWidth=".055"
						/>
						<text
							y=".18"
							textAnchor="middle"
							fontSize=".52"
							fontWeight="750"
							fill="var(--ink, #142d32)"
						>
							{i + 1}
						</text>
					</g>
				))}
			</g>
		</svg>
	);
}
