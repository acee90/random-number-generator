import {
	useEffect,
	useRef,
	useState,
	type RefObject,
	type ReactNode,
} from "react";
import { Flag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { maxPinballCandidates, type PinballFrame } from "@/lib/pinball";
import type { LunchPlace } from "@/lib/lunch";
import { shuttles, shuttleX } from "@/lib/pinball/shuttles";
import Course, { ballColor } from "./Course";
import "./pinball.css";

type Props = {
	candidates: readonly LunchPlace[];
	frames?: RefObject<PinballFrame[]>;
	ranking?: number[];
	running: boolean;
	canStart: boolean;
	host: boolean;
	clockOffset: number;
	reduced: boolean;
	start: () => void;
	buttonRef?: RefObject<HTMLButtonElement | null>;
	titleRef?: RefObject<HTMLHeadingElement | null>;
	actions: ReactNode;
	options: ReactNode;
};

export default function PinballStage({
	candidates,
	frames,
	ranking,
	running,
	canStart,
	host,
	clockOffset,
	reduced,
	start,
	buttonRef,
	titleRef,
	actions,
	options,
}: Props) {
	const board = useRef<SVGSVGElement>(null);
	const positions = useRef<SVGGElement>(null);
	const rotors = useRef<SVGGElement>(null);
	const bumpers = useRef<SVGGElement>(null);
	const [live, setLive] = useState<PinballFrame>();
	useEffect(() => {
		setLive(undefined);
		if (!running || !frames) return;
		let raf = 0,
			painted = -1,
			shown = -1;
		const movingGates = Array.from(
			board.current?.querySelector("[data-shuttles]")?.children ?? [],
		);
		function render() {
			raf = requestAnimationFrame(render);
			if (!frames || !positions.current || !board.current) return;
			const buffer = frames.current;
			const last = buffer.at(-1);
			if (!last || last.positions.length !== candidates.length) return;
			const tick = Math.min(
				last.tick,
				Math.max(
					buffer[0].tick,
					Math.floor((Date.now() + clockOffset - last.start - 250) * 0.06),
				),
			);
			if (tick === painted) return;
			painted = tick;
			while (buffer.length > 1 && buffer[1].tick <= tick) buffer.shift();
			const a = buffer[0],
				b = buffer[1] ?? a;
			const fraction = (tick - a.tick) / (b.tick - a.tick || 1);
			const lerp = (v: number, w: number) => v + (w - v) * fraction;
			board.current.setAttribute(
				"viewBox",
				reduced ? "0 0 16 109" : `0 ${lerp(a.camera, b.camera) / 1000} 16 23`,
			);
			Array.from(positions.current.children).forEach((ball, i) => {
				const [x, y] = a.positions[i];
				ball.setAttribute(
					"transform",
					`translate(${lerp(x, b.positions[i][0]) / 1000} ${lerp(y, b.positions[i][1]) / 1000})`,
				);
			});
			movingGates.forEach((gate, i) =>
				gate.setAttribute(
					"transform",
					`translate(${shuttleX(shuttles[i], tick)} ${shuttles[i].y})`,
				),
			);
			Array.from(rotors.current?.children ?? []).forEach((r, i) =>
				r.firstElementChild?.setAttribute(
					"transform",
					`rotate(${(lerp(a.angles[i], b.angles[i]) * 180) / Math.PI})`,
				),
			);
			Array.from(bumpers.current?.children ?? []).forEach((r, i) => {
				const hit = b.flashes[i] <= tick ? b.flashes[i] : a.flashes[i];
				r.firstElementChild?.setAttribute(
					"fill",
					tick - hit < 12 ? "var(--brand-orange)" : "var(--brand-gold)",
				);
			});
			if (shown !== a.standingsTick) {
				shown = a.standingsTick;
				for (const { id } of a.finishes)
					positions.current.children[id - 1]?.setAttribute(
						"visibility",
						"hidden",
					);
				setLive(a);
			}
			positions.current.dataset.tick = String(tick);
		}
		render();
		return () => cancelAnimationFrame(raf);
	}, [running, frames, candidates.length, clockOffset, reduced]);
	const standings = running ? live?.standings : undefined;
	const order = ranking ?? standings ?? candidates.map((_, i) => i);
	const finished =
		ranking?.length ?? (running ? (live?.finishes.length ?? 0) : 0);
	const hasPlaces = Boolean(ranking || standings);
	const leader = hasPlaces ? candidates[order[0]] : undefined;
	const status = ranking ? "경기 종료" : running ? "경주 중" : "출발 대기";
	const overLimit = candidates.length > maxPinballCandidates;
	return (
		<section className="pinball-stage" aria-label="핀볼 경주 보드">
			<header>
				<div className="pinball-heading">
					<span className="pinball-flag">
						<Flag aria-hidden="true" size={20} />
					</span>
					<div>
						<p>{status}</p>
						<h2 ref={titleRef} tabIndex={-1}>
							{leader
								? finished
									? `${leader.name} 우승`
									: `선두 · ${leader.name}`
								: "출발선"}
						</h2>
					</div>
				</div>
				<span className="pinball-count">
					{finished} / {candidates.length} 골인
				</span>
			</header>
			<span className="sr-only" role="status">
				{finished && leader ? `${leader.name} 우승` : status}
			</span>
			<div className="pinball-body" data-result={ranking ? true : undefined}>
				{!ranking && (
					<Course
						key={running ? "live" : "ready"}
						{...{ board, rotors, bumpers, positions }}
						count={Math.min(candidates.length, maxPinballCandidates)}
					/>
				)}
				<section
					className="pinball-list"
					aria-label={
						ranking ? "최종 순위" : running ? "실시간 순위" : "출전 후보"
					}
				>
					<h3>
						{ranking ? "최종 순위" : running ? "실시간 순위" : "출전 후보"}
					</h3>
					<ol
						tabIndex={0}
						aria-label="전체 후보 순위"
						data-standings-tick={running ? live?.standingsTick : undefined}
					>
						{order.map((index, rank) => (
							<li
								key={index}
								data-id={index}
								data-lead={(hasPlaces && rank === 0) || undefined}
							>
								{hasPlaces && <strong>{rank + 1}위</strong>}
								<i style={{ backgroundColor: ballColor(index + 1) }}>
									{index + 1}
								</i>
								<span>{candidates[index]?.name}</span>
								{rank < finished && <small>골인</small>}
							</li>
						))}
					</ol>
				</section>
			</div>
			{!running && !ranking && host && (
				<div className="pinball-start">
					{overLimit && (
						<p>후보를 30개 이하로 줄이면 경주를 시작할 수 있어요.</p>
					)}
					<Button
						ref={buttonRef}
						size="touch"
						disabled={!canStart || overLimit}
						onClick={start}
					>
						경주 시작
					</Button>
				</div>
			)}
			{options}
			{actions}
		</section>
	);
}
