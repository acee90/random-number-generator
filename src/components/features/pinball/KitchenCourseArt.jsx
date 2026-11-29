import React from "react";
import {
	WIDTH,
	HEIGHT,
	GOAL,
	RAIL,
	CHUTE_RADIUS,
	bladeOutline,
	breadOutline,
} from "../../../lib/pinball/board.js";
import { pastryOutline, shuttleX } from "../../../lib/pinball/shuttles.js";

const crust = "#a75524",
	baked = "#efaf57",
	cream = "#fff0c9",
	berry = "#ab4958",
	leaf = "#507251",
	mint = "#a8c887";
const points = (outline) => outline.map((pair) => pair.join(",")).join(" ");

export function KitchenBoard() {
	return (
		<>
			<defs>
				<pattern
					id="pinball-cloth"
					width="1.3"
					height="1.3"
					patternUnits="userSpaceOnUse"
				>
					<rect width="1.3" height="1.3" fill="#fff6df" />
					<path
						d="M.32 0v1.3M0 .32h1.3"
						stroke="#eca65f"
						strokeOpacity=".52"
						strokeWidth=".65"
					/>
				</pattern>
				<pattern
					id="pinball-grain"
					width="8"
					height="6.2"
					patternUnits="userSpaceOnUse"
				>
					<rect width="8" height="6.2" fill="#fff1ce" />
					<path
						d="M-1 1.1C2.4 1.5 4 .7 8 1.15m-6.8.23q1 .15 2-.03M4.6 4.4q1.1-.22 2.3-.03"
						fill="none"
						stroke="#daa86b"
						strokeOpacity=".27"
						strokeWidth=".06"
					/>
				</pattern>
				<pattern
					id="pinball-tile"
					width="2.5"
					height="2.5"
					patternUnits="userSpaceOnUse"
				>
					<rect width="2.5" height="2.5" fill="#eef3df" />
					<path
						d="M0 2.5V0h2.5"
						fill="none"
						stroke="#cdd8b9"
						strokeWidth=".095"
					/>
					<path d="m.12 .12 .13 .13 -.13 .13 -.13-.13z" fill="#cdd8b9" />
				</pattern>
				<pattern
					id="pinball-plate"
					width="1.7"
					height="1.7"
					patternUnits="userSpaceOnUse"
				>
					<rect width="1.7" height="1.7" fill="#fff2e2" />
					<circle cx=".85" cy=".85" r=".065" fill="#e7c5a6" />
				</pattern>
				<pattern
					id="pinball-wafer"
					width=".46"
					height=".46"
					patternTransform="rotate(40)"
					patternUnits="userSpaceOnUse"
				>
					<rect width=".46" height=".46" fill="#da9650" />
					<path
						d="M0 .46V0h.46"
						stroke="#a35c2d"
						fill="none"
						strokeWidth=".08"
					/>
				</pattern>
				<pattern
					id="pinball-check"
					width="1"
					height="1"
					patternUnits="userSpaceOnUse"
				>
					<rect width="1" height="1" fill={cream} />
					<path d="M0 0h.5v.5H0zM.5 .5H1V1H.5z" fill="var(--ink)" />
				</pattern>
				<clipPath id="pinball-lane">
					<rect width={WIDTH} height={HEIGHT} />
				</clipPath>
			</defs>
			<rect x="-16" width="48" height={HEIGHT} fill="url(#pinball-cloth)" />
			<rect width={WIDTH} height={HEIGHT} rx=".5" fill="url(#pinball-grain)" />
			<rect y="34" width={WIDTH} height="39" fill="url(#pinball-tile)" />
			<rect
				y="73"
				width={WIDTH}
				height={HEIGHT - 73}
				fill="url(#pinball-plate)"
			/>
			{[0.12, WIDTH - 0.12].map((x) => (
				<g key={x}>
					<path d={`M${x} 0v${HEIGHT}`} stroke={crust} strokeWidth=".24" />
					{Array.from({ length: 14 }, (_, i) => (
						<circle key={i} cx={x} cy={2 + i * 8} r=".07" fill={cream} />
					))}
				</g>
			))}
			<path d="M.3 .52H15.7" stroke="url(#pinball-check)" strokeWidth=".55" />
			<rect y={GOAL} width={WIDTH} height=".75" fill="url(#pinball-check)" />
			<path d={`M0 ${GOAL + 0.85}h16`} stroke={crust} strokeWidth=".12" />
		</>
	);
}

export function Sandwich({ piece: [x, y, scale, tilt] }) {
	return (
		<g
			transform={`translate(${x} ${y}) rotate(${(tilt * 180) / Math.PI}) scale(${scale})`}
		>
			<polygon
				points={points(breadOutline)}
				fill={baked}
				stroke={crust}
				strokeWidth=".09"
				strokeLinejoin="round"
			/>
			<path d="m-1.5 .34 1.21-1.31q.11-.15.26-.11L1.44 .27z" fill={cream} />
			<path
				d="m-1.42 .42.32-.11.22.14.33-.15.28.12.28-.17.34.12.34-.2.34.12.24-.1"
				fill="none"
				stroke={leaf}
				strokeWidth=".17"
				strokeLinejoin="round"
			/>
			<path
				d="m-.96 .57.7-.04m.65-.05.73-.05"
				stroke={berry}
				strokeWidth=".13"
				strokeLinecap="round"
			/>
			<path
				d="m-.57-.2.16-.09m.53.13.2.03m-.64.18.11-.03"
				stroke="#d4a36b"
				strokeWidth=".09"
				strokeLinecap="round"
			/>
		</g>
	);
}
export function PastaChute({ curve: [a, b, c, d] }) {
	const path = `M${a}C${b} ${c} ${d}`;
	return (
		<g fill="none" strokeLinecap="round">
			<path d={path} stroke={crust} strokeWidth={CHUTE_RADIUS * 2} />
			<path d={path} stroke="#ffc258" strokeWidth=".34" />
			<path
				d={path}
				stroke="#fff0a6"
				strokeWidth=".12"
				transform="translate(0 -.07)"
			/>
			<path
				d={path}
				stroke="#d77d27"
				strokeWidth=".045"
				transform="translate(0 .08)"
			/>
		</g>
	);
}
export function WaferBridge({ rail: [x, y, half, angle] }) {
	return (
		<g transform={`translate(${x} ${y}) rotate(${(angle * 180) / Math.PI})`}>
			<rect
				x={-half}
				y={-RAIL}
				width={half * 2}
				height={RAIL * 2}
				rx=".12"
				fill="url(#pinball-wafer)"
				stroke={crust}
				strokeWidth=".06"
			/>
			<path
				d={`M${-half + 0.12} -.09h${half * 2 - 0.24}`}
				stroke={cream}
				strokeWidth=".07"
			/>
		</g>
	);
}
export function MovingMacaron({ gate, index }) {
	const pink = index % 2 === 0;
	return (
		<g transform={`translate(${shuttleX(gate, 0)} ${gate.y})`}>
			<polygon
				points={points(pastryOutline)}
				fill={pink ? "#d97c86" : mint}
				stroke={pink ? berry : leaf}
				strokeWidth=".11"
				strokeLinejoin="round"
			/>
			<path
				d="M-1.24 .04Q-.45-.06.15.03t1.1 0l-.1.17q-.72.1-1.4-.01t-.87.03z"
				fill={cream}
			/>
			<path
				d="M-.78-.32q.29-.17.58-.16m.22-.01.14.01"
				stroke={pink ? "#ffccbf" : "#e3edbd"}
				strokeWidth=".11"
				fill="none"
				strokeLinecap="round"
			/>
		</g>
	);
}
export function WhiskWheel({ length }) {
	return (
		<g>
			{[0, 120, 240].map((angle) => (
				<g key={angle} transform={`rotate(${angle}) scale(${length})`}>
					<polygon
						points={points(bladeOutline)}
						fill={mint}
						stroke={leaf}
						strokeWidth=".045"
						strokeLinejoin="round"
					/>
					<path
						d="M.06 0Q.56-.15.9-.06M.15 0Q.68.16.9-.06"
						stroke={leaf}
						strokeWidth=".032"
						fill="none"
					/>
					<path
						d="m.58-.13.19-.018"
						stroke={cream}
						strokeWidth=".046"
						strokeLinecap="round"
					/>
				</g>
			))}
			<circle r={length * 0.21} fill={crust} />
			<circle r={length * 0.135} fill={baked} />
			<path
				d="m-.13 .10.26-.2"
				stroke={crust}
				strokeWidth=".08"
				strokeLinecap="round"
			/>
		</g>
	);
}
export function CitrusSpring({ radius }) {
	return (
		<>
			<circle
				r={radius}
				fill="var(--brand-gold)"
				stroke={crust}
				strokeWidth=".1"
			/>
			<circle r={radius * 0.76} fill="none" stroke={cream} strokeWidth=".09" />
			{[0, 60, 120, 180, 240, 300].map((a) => (
				<path
					key={a}
					d={`M0 -.08Q.02 -.35 0 ${-radius * 0.75}`}
					transform={`rotate(${a})`}
					stroke={cream}
					strokeWidth=".085"
					fill="none"
				/>
			))}
			<circle r=".13" fill={cream} />
		</>
	);
}
