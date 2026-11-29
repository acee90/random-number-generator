import { Flag, LoaderCircle } from "lucide-react";
import {
	type ReactNode,
	type RefObject,
	useEffect,
	useRef,
	useState,
} from "react";
import { Button } from "@/components/ui/button";
import type { LunchPlace } from "@/lib/lunch";
import { maxPinballCandidates, type PinballFrame } from "@/lib/pinball";
import { GOAL, SPRING_RECHARGE } from "@/lib/pinball/board";
import { shuttles, shuttleX } from "@/lib/pinball/shuttles";
import Course, { ballColor } from "./Course";
import "./pinball.css";

type Props = {
	candidates: readonly LunchPlace[];
	numbers?: readonly number[];
	frames?: RefObject<PinballFrame[]>;
	ranking?: number[];
	finishedCount?: number;
	running: boolean;
	canStart: boolean;
	host: boolean;
	clockOffset: number;
	reduced: boolean;
	start: () => void;
	onFinish?: (round: string) => boolean;
	finishing?: boolean;
	buttonRef?: RefObject<HTMLButtonElement | null>;
	titleRef?: RefObject<HTMLHeadingElement | null>;
	actions: ReactNode;
	options: ReactNode;
	sound?: ReactNode;
};

export default function PinballStage({
	candidates,
	numbers,
	frames,
	ranking,
	finishedCount,
	running,
	canStart,
	host,
	clockOffset,
	reduced,
	start,
	onFinish,
	finishing = false,
	buttonRef,
	titleRef,
	actions,
	options,
	sound,
}: Props) {
	const board = useRef<SVGSVGElement>(null);
	const positions = useRef<SVGGElement>(null);
	const rotors = useRef<SVGGElement>(null);
	const bumpers = useRef<SVGGElement>(null);
	const clockOffsetRef = useRef(clockOffset);
	clockOffsetRef.current = clockOffset;
	const [live, setLive] = useState<PinballFrame>();
	useEffect(() => {
		setLive(undefined);
		if (!running || !frames) return;
		if (reduced) {
			let shown = -1;
			const poll = () => {
				const last = frames.current.at(-1);
				if (!last || last.positions.length !== candidates.length) return;
				if (shown !== last.standingsTick) {
					shown = last.standingsTick;
					setLive(last);
				}
			};
			poll();
			const timer = window.setInterval(poll, 200);
			return () => window.clearInterval(timer);
		}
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
					Math.floor(
						(Date.now() + clockOffsetRef.current - last.start - 250) * 0.06,
					),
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
				`0 ${lerp(a.camera, b.camera) / 1000} 16 23`,
			);
			const ballNodes = positions.current.children;
			for (let i = 0; i < ballNodes.length; i++) {
				const [x, y] = a.positions[i];
				ballNodes[i].setAttribute(
					"transform",
					`translate(${lerp(x, b.positions[i][0]) / 1000} ${lerp(y, b.positions[i][1]) / 1000})`,
				);
			}
			for (let i = 0; i < movingGates.length; i++) {
				movingGates[i].setAttribute(
					"transform",
					`translate(${shuttleX(shuttles[i], tick)} ${shuttles[i].y})`,
				);
			}
			const rotorNodes = rotors.current?.children ?? [];
			for (let i = 0; i < rotorNodes.length; i++) {
				rotorNodes[i].firstElementChild?.setAttribute(
					"transform",
					`rotate(${(lerp(a.angles[i], b.angles[i]) * 180) / Math.PI})`,
				);
			}
			const bumperNodes = bumpers.current?.children ?? [];
			for (let i = 0; i < bumperNodes.length; i++) {
				const hit = b.flashes[i] <= tick ? b.flashes[i] : a.flashes[i];
				const elapsed = tick - hit;
				const circle = bumperNodes[i].firstElementChild;
				if (!circle) continue;
				if (elapsed < 18) {
					circle.setAttribute("fill", "var(--brand-orange)");
					circle.setAttribute("transform", "scale(1.16)");
				} else if (elapsed < SPRING_RECHARGE) {
					circle.setAttribute("fill", "#ffe0a8");
					circle.removeAttribute("transform");
				} else {
					circle.setAttribute("fill", "var(--brand-gold)");
					circle.removeAttribute("transform");
				}
			}
			if (shown !== a.standingsTick) {
				shown = a.standingsTick;
				for (const { id } of a.finishes) {
					positions.current.children[id - 1]?.setAttribute(
						"visibility",
						"hidden",
					);
				}
				setLive(a);
			}
			positions.current.dataset.tick = String(tick);
		}
		render();
		return () => cancelAnimationFrame(raf);
	}, [running, frames, candidates.length, reduced]);
	const racingStandings =
		running && live && live.tick > 0 ? live.standings : undefined;
	const order = ranking ?? racingStandings ?? candidates.map((_, i) => i);
	const finished = ranking
		? (finishedCount ?? ranking.length)
		: running
			? (live?.finishes.length ?? 0)
			: 0;
	const hasPlaces = Boolean(ranking || racingStandings);
	const leader = hasPlaces ? candidates[order[0]] : undefined;
	const status = ranking
		? "경기 종료"
		: running
			? live && live.tick > 0
				? "경주 중"
				: "출발 준비"
			: "출발 대기";
	const overLimit = candidates.length > maxPinballCandidates;
	const canEarlyFinish = Boolean(
		running &&
			host &&
			onFinish &&
			live &&
			live.finishes.length > 0 &&
			live.finishes.length < candidates.length,
	);
	const displayNumbers = candidates.map((_, i) => numbers?.[i] ?? i + 1);
	const showCourse = !ranking && !(reduced && running);
	const announcement =
		ranking && leader
			? `경기 종료 · ${leader.name} 우승`
			: finished > 0 && leader
				? `${leader.name} 1등 골인`
				: status;
	return (
		<section className="pinball-stage" aria-label="핀볼 경주 보드">
			{(options || sound) && (
				<div className="pinball-toolbar">
					{options}
					{sound}
				</div>
			)}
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
			<output className="sr-only">{announcement}</output>
			<div
				className="pinball-body"
				data-result={ranking || (reduced && running) ? true : undefined}
			>
				{showCourse && (
					<Course
						key={running ? "live" : "ready"}
						{...{ board, rotors, bumpers, positions }}
						count={Math.min(candidates.length, maxPinballCandidates)}
						labels={displayNumbers.slice(0, maxPinballCandidates)}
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
					{reduced && running && (
						<p className="pinball-reduced-note">
							동작 줄이기 설정으로 보드 움직임 대신 실시간 진행률을 표시해요.
						</p>
					)}
					<ol
						// biome-ignore lint/a11y/noNoninteractiveTabindex: Scrollable ranking list needs keyboard focus access.
						tabIndex={0}
						aria-label="전체 후보 순위"
						data-standings-tick={
							running && live && live.tick > 0 ? live.standingsTick : undefined
						}
					>
						{order.map((index, rank) => {
							const badgeNumber = displayNumbers[index] ?? index + 1;
							const crossed = rank < finished;
							const progress =
								reduced && running && live && !crossed
									? Math.min(
											99,
											Math.max(
												0,
												Math.round(
													((live.positions[index]?.[1] ?? 0) / (GOAL * 1000)) *
														100,
												),
											),
										)
									: undefined;
							return (
								<li
									key={candidates[index]?.id ?? index}
									data-id={index}
									data-lead={(hasPlaces && rank === 0) || undefined}
								>
									{hasPlaces && <strong>{rank + 1}위</strong>}
									<i style={{ backgroundColor: ballColor(badgeNumber) }}>
										{badgeNumber}
									</i>
									<span>{candidates[index]?.name}</span>
									{crossed ? (
										<small>골인</small>
									) : progress !== undefined ? (
										<small className="pinball-progress-label">
											{progress}%
										</small>
									) : null}
								</li>
							);
						})}
					</ol>
				</section>
			</div>
			{canEarlyFinish && live && (
				<div className="pinball-start pinball-early-finish">
					<p className="pinball-note">
						1등이 골인했어요. 남은 공을 기다리거나 지금 순위를 확정할 수 있어요.
					</p>
					<Button
						size="touch"
						variant="secondary"
						disabled={finishing}
						aria-busy={finishing || undefined}
						onClick={() => onFinish?.(live.round)}
					>
						{finishing && (
							<LoaderCircle
								className="motion-safe:animate-spin"
								size={18}
								aria-hidden="true"
							/>
						)}
						{finishing ? "결과 확정 중…" : "지금 결과 확정"}
					</Button>
				</div>
			)}
			{!running && !ranking && (
				<div className="pinball-start">
					{overLimit && (
						<output className="pinball-note">
							{host
								? "후보를 30개 이하로 줄이면 경주를 시작할 수 있어요."
								: "후보가 30개를 넘어 방장이 후보를 줄이면 경주를 시작할 수 있어요."}
						</output>
					)}
					{host ? (
						<Button
							ref={buttonRef}
							size="touch"
							disabled={!canStart || overLimit}
							onClick={start}
						>
							경주 시작
						</Button>
					) : (
						!overLimit && (
							<p className="pinball-note">
								방장이 경주를 시작하면 함께 관전할 수 있어요.
							</p>
						)
					)}
				</div>
			)}
			{actions}
		</section>
	);
}
