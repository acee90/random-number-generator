import {
	baguetteOutline,
	bladeOutline,
	breadOutline,
	CHUTE_RADIUS,
	cheeseOutline,
	GOAL,
	HEIGHT,
	RAIL,
	WIDTH,
} from "../../../lib/pinball/board.js";
import { pastryOutline, shuttleX } from "../../../lib/pinball/shuttles.js";

// Outline-free cut-paper palette aligned with the app's warm flat theme.
const crust = "#cf773b",
	baked = "#f2b052",
	cream = "#fff8e8",
	berry = "#e46c7a",
	tomato = "#ea5c3d",
	leaf = "#5f935a",
	mint = "#8dc47e",
	mintLight = "#b8dfa9",
	cheeseRind = "#eda820",
	cheeseFace = "#ffd452",
	cheeseHole = "#e09b1a",
	loafCrust = "#c96f32",
	loafCrumb = "#eb9d47";
const points = (outline) => outline.map((pair) => pair.join(",")).join(" ");
const railRivetOffsets = Array.from({ length: 14 }, (_, i) => 2 + i * 8);

export function KitchenBoard() {
	return (
		<>
			<defs>
				<pattern
					id="pinball-cloth"
					width="1.4"
					height="1.4"
					patternUnits="userSpaceOnUse"
				>
					<rect width="1.4" height="1.4" fill="#fff7e9" />
					<rect
						x="0"
						y="0"
						width="1.4"
						height=".62"
						fill="#ffe1be"
						fillOpacity=".68"
					/>
					<rect
						x="0"
						y="0"
						width=".62"
						height="1.4"
						fill="#ffe1be"
						fillOpacity=".68"
					/>
				</pattern>
				<pattern
					id="pinball-grain"
					width="8"
					height="6.2"
					patternUnits="userSpaceOnUse"
				>
					<rect width="8" height="6.2" fill="#fff8ec" />
					<path
						d="M-1 1.1C2.4 1.5 4 .7 8 1.15m-6.8.28q1 .14 2-.03M4.6 4.4q1.1-.2 2.3-.03"
						fill="none"
						stroke="#f0dec0"
						strokeWidth=".08"
					/>
				</pattern>
				<pattern
					id="pinball-tile"
					width="2.5"
					height="2.5"
					patternUnits="userSpaceOnUse"
				>
					<rect width="2.5" height="2.5" fill="#f0f5e6" />
					<path
						d="M0 2.5V0h2.5"
						fill="none"
						stroke="#e0ead0"
						strokeWidth=".09"
					/>
					<path d="m.12 .12 .12 .12 -.12 .12 -.12-.12z" fill="#d3e0be" />
				</pattern>
				<pattern
					id="pinball-plate"
					width="1.7"
					height="1.7"
					patternUnits="userSpaceOnUse"
				>
					<rect width="1.7" height="1.7" fill="#fff3e5" />
					<circle cx=".85" cy=".85" r=".08" fill="#f1d5b9" />
				</pattern>
				<pattern
					id="pinball-wafer"
					width=".48"
					height=".48"
					patternTransform="rotate(40)"
					patternUnits="userSpaceOnUse"
				>
					<rect width=".48" height=".48" fill="#dc924b" />
					<path
						d="M0 .48V0h.48"
						stroke="#c47533"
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
					<path d="M0 0h.5v.5H0zM.5 .5H1V1H.5z" fill="var(--ink, #252219)" />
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
			<rect
				x=".26"
				y=".24"
				width={WIDTH - 0.52}
				height=".54"
				fill="url(#pinball-check)"
			/>
			<rect y={GOAL} width={WIDTH} height=".78" fill="url(#pinball-check)" />
			<rect y={GOAL + 0.78} width={WIDTH} height=".16" fill={crust} />
		</>
	);
}

export function KitchenFrame() {
	return (
		<>
			{[0, WIDTH - 0.26].map((x) => (
				<g key={x}>
					<rect x={x} y="0" width=".26" height={HEIGHT} fill={crust} />
					{railRivetOffsets.map((cy) => (
						<circle key={cy} cx={x + 0.13} cy={cy} r=".065" fill={cream} />
					))}
				</g>
			))}
		</>
	);
}

export function CheeseWedge({ piece: [x, y, scale, angle] }) {
	return (
		<g
			transform={`translate(${x} ${y}) rotate(${(angle * 180) / Math.PI}) scale(${scale})`}
		>
			<polygon points={points(cheeseOutline)} fill={cheeseRind} />
			<polygon points="-0.96,-1.14 1.22,0 -0.96,1.14" fill={cheeseFace} />
			<circle cx="-.42" cy="-.34" r=".23" fill={cheeseHole} />
			<circle cx=".24" cy=".04" r=".17" fill={cheeseHole} />
			<circle cx="-.34" cy=".42" r=".2" fill={cheeseHole} />
			<circle cx="-.76" cy=".04" r=".13" fill={cheeseHole} />
			<circle cx="-.06" cy="-.34" r=".11" fill={cheeseHole} />
		</g>
	);
}
export function BaguetteSlab({ piece: [x, y, scale, angle] }) {
	return (
		<g
			transform={`translate(${x} ${y}) rotate(${(angle * 180) / Math.PI}) scale(${scale})`}
		>
			<polygon points={points(baguetteOutline)} fill={loafCrust} />
			<polygon
				points="-1.88,-0.18 -1.52,-0.36 1.52,-0.36 1.88,-0.18 1.88,0.16 1.52,0.34 -1.52,0.34 -1.88,0.16"
				fill={loafCrumb}
			/>
			<path
				d="m-1.18 .2.36-.4m.36 .4.36-.4m.36 .4.36-.4m.36 .4.36-.4"
				fill="none"
				stroke={cream}
				strokeWidth=".14"
				strokeLinecap="round"
			/>
		</g>
	);
}
export function Sandwich({ piece: [x, y, scale, tilt] }) {
	return (
		<g
			transform={`translate(${x} ${y}) rotate(${(tilt * 180) / Math.PI}) scale(${scale})`}
		>
			<polygon points={points(breadOutline)} fill={crust} />
			<path d="m-1.48 .35 1.18-1.29q.12-.15.27-.11L1.43 .28z" fill={cream} />
			<polygon points="-1.42,.38 1.44,.32 1.32,.66 -1.32,.75" fill={baked} />
			<path
				d="m-1.38 .43.3-.11.24.13.31-.14.27.11.28-.15.32.11.32-.17.32.11.22-.09"
				fill="none"
				stroke={leaf}
				strokeWidth=".18"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
			<path
				d="m-.94 .59.68-.04m.62-.05.72-.04"
				stroke={tomato}
				strokeWidth=".14"
				strokeLinecap="round"
			/>
			<circle cx="-.48" cy="-.18" r=".08" fill="#edd5ab" />
			<circle cx=".56" cy=".12" r=".07" fill="#edd5ab" />
			<circle cx="-.58" cy=".16" r=".06" fill="#edd5ab" />
		</g>
	);
}
export function PastaChute({ curve: [a, b, c, d] }) {
	const path = `M${a}C${b} ${c} ${d}`;
	return (
		<g fill="none" strokeLinecap="round">
			<path d={path} stroke="#df8a32" strokeWidth={CHUTE_RADIUS * 2} />
			<path
				d={path}
				stroke="#ffbe52"
				strokeWidth=".32"
				transform="translate(0 -.03)"
			/>
			<path
				d={path}
				stroke="#ffeb99"
				strokeWidth=".11"
				transform="translate(0 -.09)"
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
				rx=".14"
				fill="url(#pinball-wafer)"
			/>
			<rect
				x={-half + 0.1}
				y={-RAIL + 0.04}
				width={half * 2 - 0.2}
				height=".09"
				rx=".045"
				fill={cream}
				fillOpacity=".85"
			/>
		</g>
	);
}
export function MovingMacaron({ gate, index }) {
	const pink = index % 2 === 0;
	return (
		<g transform={`translate(${shuttleX(gate, 0)} ${gate.y})`}>
			<polygon points={points(pastryOutline)} fill={pink ? berry : mint} />
			<path
				d="M-1.24 .03Q-.45-.06.15.02t1.09 0l-.1.18q-.72.1-1.39-.01t-.86.03z"
				fill={cream}
			/>
			<path
				d="M-.78-.31q.29-.17.58-.16m.22-.01.14.01"
				stroke={pink ? "#ffc2ca" : "#d8efca"}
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
					<polygon points={points(bladeOutline)} fill={mint} />
					<path d="M.12 0Q.56-.14.87-.04Q.66.14.12 0Z" fill={mintLight} />
					<path
						d="m.56-.12.2-.015"
						stroke={cream}
						strokeWidth=".048"
						strokeLinecap="round"
					/>
				</g>
			))}
			<circle r={length * 0.21} fill={crust} />
			<circle r={length * 0.135} fill="var(--brand-gold, #ffbf00)" />
			<circle r={length * 0.055} fill={cream} />
		</g>
	);
}
export function CitrusSpring({ radius }) {
	return (
		<>
			<circle r={radius} fill="var(--brand-gold, #ffbf00)" />
			<circle r={radius * 0.8} fill="none" stroke={cream} strokeWidth=".1" />
			{[0, 60, 120, 180, 240, 300].map((a) => (
				<path
					key={a}
					d={`M0 -.08Q.02 -.35 0 ${-radius * 0.78}`}
					transform={`rotate(${a})`}
					stroke={cream}
					strokeWidth=".09"
					fill="none"
				/>
			))}
			<circle r=".14" fill={cream} />
		</>
	);
}
