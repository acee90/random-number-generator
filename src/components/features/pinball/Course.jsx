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
	VIEW,
	WIDTH,
	wedges,
} from "../../../lib/pinball/board.js";
import { shuttles } from "../../../lib/pinball/shuttles.js";
import {
	BaguetteSlab,
	CheeseWedge,
	CitrusSpring,
	KitchenBoard,
	KitchenFrame,
	MovingMacaron,
	PastaChute,
	Sandwich,
	WaferBridge,
	WhiskWheel,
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
	const balls = Array.from({ length: count }, (_, i) => ({
		slot: i,
		label: labels?.[i] ?? i + 1,
	}));
	return (
		<svg
			className="course"
			ref={board}
			viewBox={`0 0 ${WIDTH} ${VIEW}`}
			preserveAspectRatio="xMidYMid meet"
			aria-label="치즈 쐐기, 바게트 사선 벽, 파스타 슈트와 회전 날개를 따라 지그재그로 내려가는 주방 핀볼 코스"
			role="img"
		>
			<KitchenBoard />
			<g clipPath="url(#pinball-lane)">
				{wedges.map((piece) => (
					<CheeseWedge key={`${piece[0]}-${piece[1]}`} piece={piece} />
				))}
				{loaves.map((piece) => (
					<BaguetteSlab key={`${piece[0]}-${piece[1]}`} piece={piece} />
				))}
				{sandwiches.map((piece) => (
					<Sandwich key={`${piece[0]}-${piece[1]}`} piece={piece} />
				))}
				{chutes.map((curve) => (
					<PastaChute key={`${curve[0][0]}-${curve[0][1]}`} curve={curve} />
				))}
				{shuttles.map((gate) => (
					<path
						key={gate.y}
						d={`M${gate.x - gate.travel} ${gate.y}h${gate.travel * 2}`}
						fill="none"
						stroke="#cfa696"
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
					<g key={`${x}-${y}`}>
						<circle cx={x} cy={y} r={PIN} fill="var(--pinball-pin, #bfb5a8)" />
						<circle
							cx={x - 0.08}
							cy={y - 0.08}
							r=".095"
							fill="var(--card, #ffffff)"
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
			<KitchenFrame />
			<g ref={positions} data-balls="">
				{balls.map(({ slot, label }) => (
					<g
						key={`ball-${slot}`}
						transform={`translate(${(WIDTH - (Math.min(count, 10) - 1) * 1.5) / 2 + (slot % 10) * 1.5} ${1 + Math.floor(slot / 10) * 1.3})`}
					>
						<circle r={BALL} fill={ballColor(label)} />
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
