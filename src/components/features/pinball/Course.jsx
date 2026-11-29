import React from "react";
import {
	WIDTH,
	HEIGHT,
	GOAL,
	VIEW,
	BALL,
	PIN,
	RAIL,
	SPRING,
	pins,
	rails,
	springs,
	spinners,
} from "../../../lib/pinball/board.js";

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
			aria-label="핀볼 코스와 추적 카메라"
			role="img"
		>
			<defs>
				<pattern id="grid" width="1" height="1" patternUnits="userSpaceOnUse">
					<circle
						cx=".5"
						cy=".5"
						r=".044"
						fill="var(--pinball-grid, #557d80)"
					/>
				</pattern>
				<pattern id="finish" width="1" height="1" patternUnits="userSpaceOnUse">
					<rect width="1" height="1" fill="var(--ink, #203b41)" />
					<path d="M0 0h.5v.5H0zM.5 .5H1V1H.5z" fill="var(--card, #faf4d7)" />
				</pattern>
			</defs>
			<rect
				width={WIDTH}
				height={HEIGHT}
				fill="var(--pinball-track, #183538)"
			/>
			<rect width={WIDTH} height={HEIGHT} fill="url(#grid)" />
			{[0, WIDTH - 0.13].map((x) => (
				<rect
					key={x}
					x={x}
					width=".13"
					height={HEIGHT}
					fill="var(--pinball-wall, #92b6a2)"
				/>
			))}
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
			{rails.map(([x, y, length, angle]) => (
				<rect
					key={y}
					x={-length}
					y={-RAIL}
					width={length * 2}
					height={RAIL * 2}
					rx=".1"
					fill="var(--brand-orange, #ffba70)"
					transform={`translate(${x} ${y}) rotate(${(angle * 180) / Math.PI})`}
				/>
			))}
			<g ref={rotors}>
				{spinners.map(([x, y, length]) => (
					<g key={y} transform={`translate(${x} ${y})`}>
						<g>
							<rect
								x={-length}
								y={-RAIL}
								width={length * 2}
								height={RAIL * 2}
								rx={RAIL}
								fill="var(--pinball-rotor, #83deea)"
							/>
							<circle
								r=".29"
								fill="var(--pinball-track, #183538)"
								stroke="var(--pinball-rotor, #83deea)"
								strokeWidth=".1"
							/>
							{[-length + 0.16, length - 0.16].map((x) => (
								<circle
									key={x}
									cx={x}
									r=".09"
									fill="var(--pinball-track, #183538)"
								/>
							))}
						</g>
					</g>
				))}
			</g>
			<g ref={bumpers}>
				{springs.map(([x, y]) => (
					<g key={y} transform={`translate(${x} ${y})`}>
						<circle
							r={SPRING}
							fill="var(--pinball-spring, #995135)"
							stroke="var(--brand-orange, #ffaf70)"
							strokeWidth=".1"
						/>
						<path
							d="M-.4 .2l.2-.38.2.38.2-.38.2.38"
							fill="none"
							stroke="var(--ink, #ffe7b7)"
							strokeWidth=".11"
							strokeLinejoin="round"
						/>
					</g>
				))}
			</g>
			<rect y={GOAL} width={WIDTH} height=".5" fill="url(#finish)" />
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
