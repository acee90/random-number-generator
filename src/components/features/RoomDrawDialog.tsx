import * as Dialog from "@radix-ui/react-dialog";
import { Check, Copy, X } from "lucide-react";
import {
	type CSSProperties,
	type RefObject,
	useEffect,
	useLayoutEffect,
	useRef,
	useState,
} from "react";
import CopyFallback from "@/components/features/CopyFallback";
import RoomDrawFeedback from "@/components/features/RoomDrawFeedback";
import { Button } from "@/components/ui/button";
import { drawViewLabels, readDrawView } from "@/lib/drawView";
import type { RoomDraw } from "@/lib/lunchRoom";
import { getSpinDeadline } from "@/lib/spinDrive";
import { getSourceDisplayName } from "@/services/randomService";

function probabilityLabel(draw: RoomDraw, index: number) {
	const probability = draw.probabilities?.[index] ?? 1 / draw.candidates.length;
	return `1/${draw.candidates.length} · 약 ${new Intl.NumberFormat("ko-KR", { style: "percent", maximumFractionDigits: 2 }).format(probability)}`;
}

export function roomDrawCopyText(
	draw: RoomDraw,
	votingWasOpen = false,
	solo = false,
) {
	const winner = draw.candidates[draw.winnerIndex];
	const revealAt = getSpinDeadline(draw);
	return [
		`당첨: ${winner.name}`,
		`분류: ${winner.category}`,
		`추첨 ID: ${draw.id}`,
		`후보 목록 버전: ${draw.listVersion}`,
		`추첨 요청: ${draw.requestedAt === undefined ? "이전 기록에는 요청 시각이 없습니다" : new Date(draw.requestedAt).toISOString()}`,
		`${draw.pinballRanking ? "출발 위치 배정" : "난수 결과 생성"}: ${new Date(draw.timestamp).toISOString()}`,
		`${drawViewLabels[readDrawView(draw.viewMode)]} 시작: ${new Date(draw.startedAt).toISOString()}`,
		`${draw.pinballRanking ? "경기 종료 시각" : "공개 예정 시각"}: ${Number.isFinite(revealAt) ? new Date(revealAt).toISOString() : "회전 중"}`,
		`난수 출처: ${getSourceDisplayName(draw.source)}`,
		...(solo || draw.votes === undefined
			? []
			: [
					"",
					votingWasOpen ? "조회 시점의 투표:" : "확정 투표:",
					...draw.votes.map(
						(vote) =>
							`- ${vote.name}: ${vote.vote === "up" ? "좋아요" : "싫어요"} (+${vote.reactionMs}ms · ${new Date(vote.timestamp).toISOString()})`,
					),
				]),

		...(solo
			? []
			: [
					"",
					"추첨 요청 시 참가자:",
					...(draw.participants === undefined
						? ["이전 기록에는 참가자 정보가 없습니다"]
						: draw.participants.length === 0
							? ["참가자 0명"]
							: draw.participants.map(
									(participant) =>
										`- ${participant.name}${participant.isHost ? " (방장)" : ""}`,
								)),
				]),
		"",
		...(draw.pinballRanking
			? [
					draw.pinballFinishedCount !== undefined &&
					draw.pinballFinishedCount < draw.pinballRanking.length
						? `최종 순위 (${draw.pinballFinishedCount}/${draw.pinballRanking.length} 골인 · 나머지 리타이어)`
						: "골인 순위",
					...draw.pinballRanking.map((i, k) => {
						const crossed =
							draw.pinballFinishedCount === undefined ||
							k < draw.pinballFinishedCount;
						return crossed
							? `${k + 1}위 · ${draw.candidates[i].name}`
							: `리타이어 · ${draw.candidates[i].name}`;
					}),
				]
			: [
					`후보와 확률 (${draw.probabilities ? "당시 기록된 확률" : "후보 수에 따른 균등 추첨 기준으로 계산"}):`,
					...draw.candidates.map(
						(place, index) =>
							`${index + 1}. ${place.name} (${place.category}) — ${probabilityLabel(draw, index)}`,
					),
				]),
	].join("\n");
}

export function RoomDrawRecordBody({
	draw,
	solo = false,
}: {
	draw: RoomDraw;
	solo?: boolean;
}) {
	const pinballRanking = draw.pinballRanking;
	const pinballPartial =
		pinballRanking !== undefined &&
		draw.pinballFinishedCount !== undefined &&
		draw.pinballFinishedCount < pinballRanking.length;
	const times = [
		{ label: "추첨 요청", value: draw.requestedAt },
		{
			label: draw.pinballRanking ? "출발 위치 배정" : "난수 결과 생성",
			value: draw.timestamp,
		},
		{
			label: `${drawViewLabels[readDrawView(draw.viewMode)]} 시작`,
			value: draw.startedAt,
		},
		{
			label: draw.pinballRanking ? "경기 종료 시각" : "공개 예정 시각",
			value: getSpinDeadline(draw),
		},
	];
	return (
		<div className="room-record-details">
			<dl>
				<div>
					<dt>추첨 ID</dt>
					<dd className="room-draw-id">{draw.id}</dd>
				</div>
				<div>
					<dt>난수 출처</dt>
					<dd>{getSourceDisplayName(draw.source)}</dd>
				</div>
				<div>
					<dt>후보 목록 버전</dt>
					<dd>{draw.listVersion}</dd>
				</div>
				{times.map(({ label, value }) => (
					<div key={label}>
						<dt>{label}</dt>
						<dd>
							{value === undefined ? (
								"이전 기록에는 요청 시각이 없습니다"
							) : !Number.isFinite(value) ? (
								"회전 중"
							) : (
								<time dateTime={new Date(value).toISOString()}>
									{new Date(value).toLocaleString("ko-KR", {
										year: "numeric",
										month: "2-digit",
										day: "2-digit",
										hour: "2-digit",
										minute: "2-digit",
										second: "2-digit",
									})}
								</time>
							)}
						</dd>
					</div>
				))}
			</dl>

			{!solo && (
				<>
					<h4>추첨 요청 시 참가자</h4>
					{draw.participants === undefined ? (
						<p>이전 기록에는 참가자 정보가 없습니다.</p>
					) : draw.participants.length === 0 ? (
						<p>참가자 0명</p>
					) : (
						<ul className="room-draw-participants">
							{draw.participants.map((participant) => (
								<li key={participant.id}>
									{participant.name}
									{participant.isHost && (
										<span className="room-host-badge">방장</span>
									)}
								</li>
							))}
						</ul>
					)}
				</>
			)}
			{pinballRanking ? (
				<>
					<h4>{pinballPartial ? "최종 순위" : "골인 순위"}</h4>
					{pinballPartial && draw.pinballFinishedCount !== undefined && (
						<p className="room-probability-note">
							{draw.pinballFinishedCount} / {pinballRanking.length} 골인 ·
							나머지 {pinballRanking.length - draw.pinballFinishedCount}개
							리타이어
						</p>
					)}
					<ol className="room-draw-candidates">
						{pinballRanking.map((index, rank) => {
							const crossed =
								draw.pinballFinishedCount === undefined ||
								rank < draw.pinballFinishedCount;
							return (
								<li key={draw.candidates[index]?.id ?? index}>
									<strong>{draw.candidates[index].name}</strong>
									<span>
										{crossed
											? `${rank + 1}위${pinballPartial ? " · 골인" : ""}`
											: "리타이어"}
									</span>
								</li>
							);
						})}
					</ol>
				</>
			) : (
				<>
					<h4>후보와 확률</h4>
					<p className="room-probability-note">
						{draw.probabilities
							? "당시 기록된 후보별 확률입니다."
							: "이전 기록은 후보 수에 따른 균등 추첨 기준으로 계산했습니다."}
					</p>
					<ol className="room-draw-candidates">
						{draw.candidates.map((place, index) => (
							<li key={place.id}>
								<strong>{place.name}</strong>
								<span>{probabilityLabel(draw, index)}</span>
							</li>
						))}
					</ol>
				</>
			)}
		</div>
	);
}

export default function RoomDrawDialog({
	draw,
	solo = false,
	votingWasOpen = false,
	columnRef,
	returnFocusRef,
	fallbackFocusRef,
	chatInputRef,
	onChatFocus,
	onClose,
}: {
	draw: RoomDraw;
	solo?: boolean;
	votingWasOpen?: boolean;
	columnRef: RefObject<HTMLDivElement | null>;
	returnFocusRef: RefObject<HTMLButtonElement | null>;
	fallbackFocusRef: RefObject<HTMLElement | null>;
	chatInputRef: RefObject<HTMLTextAreaElement | null>;
	onChatFocus?: () => void;
	onClose: () => void;
}) {
	const [modal, setModal] = useState(
		() =>
			typeof window !== "undefined" &&
			window.matchMedia("(max-width: 900px)").matches,
	);
	const [bounds, setBounds] = useState<{ left: number; width: number } | null>(
		null,
	);
	const [copied, setCopied] = useState(false);
	const [copyFailure, setCopyFailure] = useState(false);
	const titleRef = useRef<HTMLHeadingElement>(null);
	const copyButtonRef = useRef<HTMLButtonElement>(null);
	const copyAttemptRef = useRef(0);
	useEffect(() => {
		const media = window.matchMedia("(max-width: 900px)");
		const update = () => setModal(media.matches);
		media.addEventListener("change", update);
		return () => {
			media.removeEventListener("change", update);
			copyAttemptRef.current++;
		};
	}, []);
	useLayoutEffect(() => {
		const column = columnRef.current;
		if (!column) return;
		function measure() {
			if (!column) return;
			const rect = column.getBoundingClientRect();
			setBounds((previous) =>
				previous?.left === rect.left && previous.width === rect.width
					? previous
					: { left: rect.left, width: rect.width },
			);
		}
		measure();
		const observer =
			typeof ResizeObserver === "function" ? new ResizeObserver(measure) : null;
		observer?.observe(column);
		window.addEventListener("resize", measure);
		window.addEventListener("scroll", measure, true);
		return () => {
			observer?.disconnect();
			window.removeEventListener("resize", measure);
			window.removeEventListener("scroll", measure, true);
		};
	}, [columnRef]);
	async function copyRecord() {
		const attempt = ++copyAttemptRef.current;
		setCopied(false);
		setCopyFailure(false);
		try {
			await navigator.clipboard.writeText(
				roomDrawCopyText(draw, votingWasOpen, solo),
			);
			if (attempt !== copyAttemptRef.current) return;
			setCopied(true);
			copyButtonRef.current?.focus();
		} catch {
			if (attempt === copyAttemptRef.current) setCopyFailure(true);
		}
	}
	function restoreFocus() {
		for (const target of [
			returnFocusRef.current,
			fallbackFocusRef.current,
			chatInputRef.current,
		]) {
			if (!target?.isConnected) continue;
			target.focus();
			if (document.activeElement === target) break;
		}
	}
	const frameStyle = bounds
		? ({
				"--room-record-left": `${bounds.left}px`,
				"--room-record-width": `${bounds.width}px`,
			} as CSSProperties)
		: undefined;
	const winner = draw.candidates[draw.winnerIndex];
	return (
		<Dialog.Root
			open
			modal={modal}
			onOpenChange={(open) => {
				if (!open) onClose();
			}}
		>
			<Dialog.Portal>
				{modal && <Dialog.Overlay className="room-record-overlay" />}
				<div
					className="room-record-frame"
					data-modal={modal ? "true" : "false"}
					style={frameStyle}
				>
					{!modal && (
						<div className="room-record-left-shade" aria-hidden="true" />
					)}
					<Dialog.Content
						className="room-record-dialog"
						aria-modal={modal || undefined}
						onOpenAutoFocus={(event) => {
							event.preventDefault();
							titleRef.current?.focus();
						}}
						onCloseAutoFocus={(event) => {
							event.preventDefault();
							restoreFocus();
						}}
						onInteractOutside={(event) => {
							if (!modal) event.preventDefault();
						}}
					>
						<div className="room-record-heading">
							<div>
								<Dialog.Title
									ref={titleRef}
									tabIndex={-1}
									className="room-record-title"
								>
									{winner.name} 상세 기록
								</Dialog.Title>
								<Dialog.Description className="room-record-description">
									{solo
										? "이 회차에 저장된 후보와 추첨 정보를 표시합니다."
										: "이 회차에 저장된 후보와 참가자 정보를 표시합니다."}
								</Dialog.Description>
							</div>
							<Dialog.Close asChild>
								<Button
									type="button"
									variant="ghost"
									size="icon"
									aria-label="상세 기록 닫기"
								>
									<X size={18} aria-hidden="true" />
								</Button>
							</Dialog.Close>
						</div>
						<div className="room-record-body">
							<RoomDrawRecordBody draw={draw} solo={solo} />
							{!solo && draw.votes && (
								<RoomDrawFeedback
									draw={draw}
									isHost={false}
									connected={false}
									pending={false}
									readOnlyNotice={
										votingWasOpen
											? "상세 기록을 열었을 때의 투표 현황입니다."
											: undefined
									}
									readOnly
									onVote={() => false}
								/>
							)}
							{copyFailure && (
								<CopyFallback
									text={roomDrawCopyText(draw, votingWasOpen, solo)}
									onRetry={() => void copyRecord()}
									onClose={() => {
										copyAttemptRef.current++;
										setCopyFailure(false);
										copyButtonRef.current?.focus();
									}}
								/>
							)}
						</div>
						<div className="room-record-actions">
							{onChatFocus && !modal && (
								<Button
									variant="outline"
									size="default"
									type="button"
									className="room-outline-button"
									onClick={onChatFocus}
								>
									채팅으로 이동
								</Button>
							)}
							<Button
								variant="outline"
								size="default"
								type="button"
								className="room-outline-button"
								ref={copyButtonRef}
								onClick={() => void copyRecord()}
							>
								{copied ? (
									<Check size={16} aria-hidden="true" />
								) : (
									<Copy size={16} aria-hidden="true" />
								)}
								{copied ? "전체 기록 복사됨" : "전체 기록 복사"}
							</Button>
							<Dialog.Close asChild>
								<Button type="button" variant="outline">
									닫기
								</Button>
							</Dialog.Close>
						</div>
					</Dialog.Content>
				</div>
			</Dialog.Portal>
		</Dialog.Root>
	);
}
