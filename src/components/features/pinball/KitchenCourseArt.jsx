import {
	CHUTE_RADIUS,
	GOAL,
	HEIGHT,
	RAIL,
	WIDTH,
} from "../../../lib/pinball/board.js";
import { shuttleX } from "../../../lib/pinball/shuttles.js";

const gold = "var(--brand-gold, #ffbf00)";
const orange = "var(--brand-orange, #ff650b)";
const rice = "#fffcf3";
const toasted = "#cf854a";
const nori = "#3e5647";
const leaf = "#81a16a";

export function BentoTray({ top }) {
	return (
		<>
			<defs>
				<clipPath id="pinball-lane">
					<rect width={WIDTH} y={top} height={HEIGHT - top} />
				</clipPath>
				<pattern
					id="tray-cloth"
					width="1.45"
					height="1.45"
					patternUnits="userSpaceOnUse"
				>
					<rect width="1.45" height="1.45" fill="#fff1db" />
					<path
						d="M.36 0v1.45M0 .36h1.45"
						stroke="#e9ae82"
						strokeWidth=".68"
						opacity=".38"
					/>
				</pattern>
				<pattern
					id="tray-finish"
					width=".72"
					height=".72"
					patternUnits="userSpaceOnUse"
				>
					<rect width=".72" height=".72" fill={rice} />
					<path d="M0 0h.36v.36H0zM.36.36h.36v.36H.36z" fill="#c96936" />
				</pattern>
				<pattern
					id="tray-linen"
					width="3.4"
					height="2.9"
					patternUnits="userSpaceOnUse"
				>
					<path
						d="M.3.55l.10-.032m1.56 1.33.08-.027"
						fill="none"
						stroke="#ebdcc6"
						strokeWidth=".038"
						strokeLinecap="round"
					/>
				</pattern>
			</defs>
			<rect
				x="-24"
				width="64"
				y={top}
				height={HEIGHT - top}
				fill="url(#tray-cloth)"
			/>
			<rect width={WIDTH} y={top} height={HEIGHT - top} fill="#fff2da" />
			<rect
				x=".32"
				y={top + 0.17}
				width={WIDTH - 0.64}
				height={HEIGHT - top - 0.34}
				rx=".75"
				fill="#fcf5e7"
			/>
			<rect
				x=".32"
				y={top + 0.17}
				width={WIDTH - 0.64}
				height={HEIGHT - top - 0.34}
				rx=".75"
				fill="url(#tray-linen)"
			/>
			<rect
				x=".28"
				y={top + 0.13}
				width={WIDTH - 0.56}
				height=".42"
				fill="url(#tray-finish)"
			/>
			<rect
				x=".28"
				y={GOAL}
				width={WIDTH - 0.56}
				height=".72"
				fill="url(#tray-finish)"
			/>
		</>
	);
}
export function TrayRim({ top }) {
	return [0, WIDTH - 0.22].map((x) => (
		<g key={x}>
			<rect x={x} width=".22" y={top} height={HEIGHT - top} fill="#d48e56" />
			<rect
				x={x + 0.05}
				width=".078"
				y={top}
				height={HEIGHT - top}
				fill="#f4c78c"
			/>
		</g>
	));
}
function Placed({ piece: [x, y, scale, angle], children }) {
	return (
		<g
			transform={`translate(${x} ${y}) rotate(${(angle * 180) / Math.PI}) scale(${scale})`}
		>
			{children}
		</g>
	);
}

// The crowns follow the approach slopes. Only the corners tuck inside the contact hull.
export function RiceBall({ piece }) {
	return (
		<Placed piece={piece}>
			<path
				d="M-1.56.32C-1.52.02-1.03-.46-.53-.93c.36-.35.61-.29.94-.04C.94-.57 1.41-.08 1.52.22c.12.35-.05.47-.38.51-.73.11-1.83.14-2.36.04-.27-.05-.38-.2-.34-.45Z"
				fill="#d9c49f"
			/>
			<path
				d="M-1.50.28c.09-.33.62-.88 1.03-1.22.31-.28.52-.26.84-.02.5.39 1.08.95 1.13 1.23.05.24-.32.35-.77.38-.59.05-1.15.09-1.68.04-.39-.04-.64-.15-.55-.41Z"
				fill={rice}
			/>
			<path
				d="M-.59.16Q-.2.08.24.09q.13.01.15.14l.06.51q-.44.08-1.00.05l-.12-.49Q-.69.19-.59.16Z"
				fill={nori}
			/>
			<path
				d="m-.49.3.046.29m.18-.34.043.23m.26-.25.038.38"
				stroke="#69826a"
				strokeWidth=".037"
				fill="none"
				strokeLinecap="round"
			/>
			<g fill="#c89866">
				<ellipse
					cx="-.36"
					cy="-.56"
					rx=".11"
					ry=".043"
					transform="rotate(-33 -.36 -.56)"
				/>
				<ellipse
					cx="-.09"
					cy="-.7"
					rx=".09"
					ry=".043"
					transform="rotate(31 -.09 -.7)"
				/>
				<ellipse
					cx=".61"
					cy="-.12"
					rx=".10"
					ry=".042"
					transform="rotate(29 .61 -.12)"
				/>
			</g>
			<path
				d="M-1.12.14q.07-.18.18-.22m1.76.31q.13.02.19-.05"
				fill="none"
				stroke="#ecddbd"
				strokeWidth=".061"
				strokeLinecap="round"
			/>
		</Placed>
	);
}
export function Strawberry({ piece }) {
	return (
		<Placed piece={piece}>
			<path
				d="M-.97-.87c.06-.35.32-.43.64-.31.44.15.86.42 1.27.72.23.16.41.28.40.47-.01.21-.37.42-.73.64-.53.32-.91.58-1.23.60-.34.02-.46-.27-.49-.56-.05-.50-.03-1.04.14-1.56Z"
				fill="#c95c48"
			/>
			<path
				d="M-.90-.85q.11-.46.59-.30c.53.16 1.11.55 1.46.87.22.19.10.37-.18.57-.43.29-1.01.64-1.40.68-.31.03-.48-.15-.52-.55-.04-.41-.05-.86.05-1.27Z"
				fill="#ec795d"
			/>
			<path
				d="M-1.02-.79q.33.05.53.34l-.31-.04q.19.21.22.44-.25-.05-.47-.26l-.05.34q-.18-.22-.18-.52Z"
				fill={nori}
			/>
			<g fill="#ffe6ad">
				{[
					[-0.31, -0.69],
					[-0.48, -0.07],
					[-0.42, 0.51],
					[0.06, -0.35],
					[0.04, 0.26],
					[0.47, -0.04],
					[0.45, 0.43],
					[0.9, 0.045],
				].map(([x, y]) => (
					<path
						key={x}
						transform={`translate(${x} ${y}) rotate(-17)`}
						d="M-.074-.033q.06-.053.155.025-.093.088-.155.029Z"
					/>
				))}
			</g>
		</Placed>
	);
}
export function Omelette({ piece }) {
	return (
		<Placed piece={piece}>
			<path
				d="M-2.03-.02c0-.34.29-.45.69-.46C-.31-.5.65-.49 1.46-.45c.38.02.58.19.58.46 0 .3-.20.44-.62.46-.93.06-2.12.07-2.91.01-.33-.02-.55-.17-.54-.5Z"
				fill="#db972e"
			/>
			<path
				d="M-1.94-.10q.04-.32.55-.34C-.45-.5.59-.48 1.43-.43q.37.03.45.22.1.27-.25.36-.73.18-2.94.14-.60-.02-.63-.39Z"
				fill="#ffd361"
			/>
			<g fill="none" strokeLinecap="round">
				<path
					d="M-.78-.4q.21.23.08.53m.70-.56q.20.24.08.54m.72-.53q.23.22.10.47"
					stroke="#edb141"
					strokeWidth=".095"
				/>
				<path
					d="M-1.65-.27q.29-.06.48-.03"
					stroke="#fff0aa"
					strokeWidth=".085"
				/>
			</g>
		</Placed>
	);
}
export function NoodleRail({ curve: [a, b, c, d] }) {
	const path = `M${a}C${b} ${c} ${d}`;
	return (
		<g fill="none" strokeLinecap="round">
			<path d={path} stroke={toasted} strokeWidth={CHUTE_RADIUS * 2} />
			<path
				d={path}
				stroke="#edbc78"
				strokeWidth=".33"
				transform="translate(0 -.025)"
			/>
			<path
				d={path}
				stroke="#ffe4a6"
				strokeWidth=".10"
				transform="translate(0 -.094)"
			/>
		</g>
	);
}
export function Breadstick({ rail: [x, y, half, angle] }) {
	return (
		<g transform={`translate(${x} ${y}) rotate(${(angle * 180) / Math.PI})`}>
			<rect
				x={-half}
				y={-RAIL}
				width={half * 2}
				height={RAIL * 2}
				rx={RAIL}
				fill={toasted}
			/>
			<path
				d={`M${-half + 0.17} -.075q${half} -.05 ${half * 2 - 0.36} 0`}
				fill="none"
				stroke="#efbf82"
				strokeWidth=".13"
				strokeLinecap="round"
			/>
			{[-0.58, -0.24, 0.13, 0.54].map((f) => (
				<path
					key={f}
					d={`M${half * f} .06q.05-.10.14-.14`}
					stroke="#f9ddaa"
					strokeWidth=".055"
					fill="none"
					strokeLinecap="round"
				/>
			))}
		</g>
	);
}
export function Dumpling({ gate }) {
	return (
		<g transform={`translate(${shuttleX(gate, 0)} ${gate.y})`}>
			<path
				d="M-1.27.01c.14-.35.51-.60.90-.63.63-.06 1.43.18 1.64.57.10.20-.11.42-.40.48-.53.11-1.29.10-1.78-.02-.25-.06-.44-.2-.36-.40Z"
				fill="#c78f5d"
			/>
			<path
				d="M-1.23.02C-1-.33-.71-.58-.36-.60.21-.69.94-.43 1.21-.10q.13.18-.06.28c-.58.25-1.48.22-2.08.08q-.37-.07-.30-.24Z"
				fill="#f4cf95"
			/>
			<path
				d="M-1.07-.06q.20-.28.42-.35m-.31.49q.24-.08.39-.34m.01.38q.21-.06.37-.45m.08.44Q.12-.02.25-.37m.15.42Q.59.02.65-.22m.15.38q.13-.04.19-.17"
				stroke="#c18a50"
				strokeWidth=".073"
				strokeLinecap="round"
				fill="none"
			/>
			<path
				d="M-.72-.39q.32-.18.58-.17"
				fill="none"
				stroke="#fff0ca"
				strokeWidth=".087"
				strokeLinecap="round"
			/>
		</g>
	);
}
export function BasilWheel({ length }) {
	return (
		<g>
			{[0, 120, 240].map((a) => (
				<g key={a} transform={`rotate(${a}) scale(${length})`}>
					<path
						d="M-.04.025C.15-.13.40-.27.64-.23.81-.21.91-.13.994-.04c-.043.15-.18.24-.34.26C.40.26.16.16-.04.025Z"
						fill={leaf}
					/>
					<path
						d="M.04.037Q.44.043.90-.045C.70.15.43.21.22.118Z"
						fill="#608259"
					/>
					<path
						d="M.07.041Q.47.052.87-.039M.45.04.54-.09m.04.12.12.069"
						stroke="#c8d69d"
						strokeWidth=".026"
						fill="none"
						strokeLinecap="round"
					/>
				</g>
			))}
			<circle r={length * 0.2} fill="#b58a43" />
			<circle cy={-0.02 * length} r={length * 0.155} fill={gold} />
			<circle
				cx={-0.045 * length}
				cy={-0.055 * length}
				r={length * 0.045}
				fill="#fff0af"
			/>
		</g>
	);
}
export function EggBumper({ radius: r }) {
	return (
		<>
			<circle r={r} fill={gold} />
			<g transform={`scale(${r})`}>
				<path
					d="M-.92-.16c.05-.3.25-.38.43-.56.24-.26.56-.20.74-.12.19.09.43.06.58.34.12.22.028.46.07.67.04.28-.17.48-.38.54-.26.06-.42.24-.69.18-.29-.05-.36-.24-.56-.33-.26-.13-.3-.43-.19-.72Z"
					fill={rice}
				/>
				<path
					d="M-.35-.23c.08-.22.38-.30.58-.21.22.09.32.32.24.55-.08.2-.34.31-.57.24-.28-.08-.34-.36-.25-.58Z"
					fill={orange}
				/>
				<path
					d="M-.19-.25q.08-.09.20-.09"
					fill="none"
					stroke="#ffd18c"
					strokeWidth=".10"
					strokeLinecap="round"
				/>
			</g>
		</>
	);
}
