import {
	BALL,
	chutes,
	loaves,
	PIN,
	pins,
	rails,
	SPRING,
	sandwiches,
	spinners,
	springs,
	startPosition,
	startTop,
	VIEW,
	WIDTH,
	wedges,
} from "../../../lib/pinball/board.js";
import { shuttles } from "../../../lib/pinball/shuttles.js";
import {
	Omelette,
	Strawberry,
	EggBumper,
	BentoTray,
	TrayRim,
	Dumpling,
	NoodleRail,
	RiceBall,
	Breadstick,
	BasilWheel,
} from "./KitchenCourseArt";

export function ballColor(id) {
	return `hsl(${(id * 137.508) % 360} 64% 71%)`;
}
export default function Course({
	board,
	rotors,
	bumpers,
	positions,
	count = 30,
	labels,
}) {
	const top = startTop(count);
	const balls = Array.from({ length: count }, (_, i) => ({
		slot: i,
		label: labels?.[i] ?? i + 1,
	}));
	return (
		<svg
			className="course"
			ref={board}
			viewBox={`0 ${top} ${WIDTH} ${VIEW}`}
			preserveAspectRatio="xMidYMid meet"
			aria-label="주먹밥 갈림길, 만두 게이트, 바질 회전 날개와 달걀 범퍼가 있는 도시락 핀볼 코스"
			role="img"
		>
			<BentoTray top={top} />
			<g clipPath="url(#pinball-lane)">
				{wedges.map((piece) => (
					<Strawberry key={`${piece[0]}-${piece[1]}`} piece={piece} />
				))}
				{loaves.map((piece) => (
					<Omelette key={`${piece[0]}-${piece[1]}`} piece={piece} />
				))}
				{sandwiches.map((piece) => (
					<RiceBall key={`${piece[0]}-${piece[1]}`} piece={piece} />
				))}
				{chutes.map((curve) => (
					<NoodleRail key={`${curve[0][0]}-${curve[0][1]}`} curve={curve} />
				))}
				{shuttles.map((gate) => (
					<path
						key={gate.y}
						d={`M${gate.x - gate.travel} ${gate.y}h${gate.travel * 2}`}
						fill="none"
						stroke="#c6ae8c"
						strokeWidth=".09"
						strokeDasharray=".17 .22"
					/>
				))}
				<g data-shuttles="">
					{shuttles.map((gate) => (
						<Dumpling key={gate.y} gate={gate} />
					))}
				</g>
				{pins.map(([x, y]) => (
					<g key={`${x}-${y}`}>
						<circle
							cx={x}
							cy={y}
							r={PIN}
							fill="#cda273"
							stroke="#bd9065"
							strokeWidth=".055"
						/>
						<path
							d={`M${x - 0.14} ${y + 0.04}q.03-.19.22-.20-.03.15-.22.20Z`}
							fill="#f7dbb6"
						/>
					</g>
				))}
				{rails.map((rail) => (
					<Breadstick key={rail[1]} rail={rail} />
				))}
				<g ref={rotors}>
					{spinners.map(([x, y, length]) => (
						<g key={y} transform={`translate(${x} ${y})`}>
							<BasilWheel length={length} />
						</g>
					))}
				</g>
				<g ref={bumpers}>
					{springs.map(([x, y]) => (
						<g key={y} transform={`translate(${x} ${y})`}>
							<EggBumper radius={SPRING} />
						</g>
					))}
				</g>
			</g>
			<TrayRim top={top} />
			<g ref={positions} data-balls="">
				{balls.map(({ slot, label }) => (
					<g
						key={`ball-${slot}`}
						transform={`translate(${startPosition(slot, count).join(" ")})`}
					>
						<circle
							r={BALL}
							fill={ballColor(label)}
							stroke="var(--ink)"
							strokeWidth=".05"
						/>
						<circle
							cx="-.13"
							cy="-.14"
							r=".11"
							fill="#ffffff"
							fillOpacity=".35"
						/>
						<text
							y=".18"
							textAnchor="middle"
							fontSize={label >= 100 ? ".42" : ".54"}
							fontWeight="800"
							fill="var(--ink, #252219)"
						>
							{label}
						</text>
					</g>
				))}
			</g>
		</svg>
	);
}
