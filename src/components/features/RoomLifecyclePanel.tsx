import { List, LoaderCircle, Trash2 } from "lucide-react";
import { type ReactNode, useEffect, useId, useRef, useState } from "react";
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import type { useLunchRoom } from "@/hooks/useLunchRoom";
import {
	lunchMenuPresetSourceId,
	recordCandidateListUse,
	savedCandidateListSourceId,
} from "@/lib/candidateListUsage";
import { type DrawView, drawViewLabels } from "@/lib/drawView";
import {
	defaultCategorySuggestions,
	defaultLunchMenuCandidates,
} from "@/lib/lunch";
import {
	type RoomGameFilter as GameFilter,
	getEligibleRoomCandidates,
	getRoomDrawView,
	getRoomPhase,
	type RoomCandidate,
	type RoomDrawStartOptions,
	type RoomSnapshot,
} from "@/lib/lunchRoom";
import CandidateListLoadDialog, {
	type CandidateListSelection,
} from "./CandidateListLoadDialog";
import CandidateListSaveDialog from "./CandidateListSaveDialog";
import RoomCandidateAuthor from "./RoomCandidateAuthor";
import RoomCandidateEditor from "./RoomCandidateEditor";
import type { ExclusionOptions } from "./RoomExclusionPanel";
import RoomIllustration from "./RoomIllustration";
import "./room-lifecycle.css";

type Room = ReturnType<typeof useLunchRoom>;
type StageAction = "open" | "close" | "finalize";

function gameFilterFor(snapshot: RoomSnapshot | null): GameFilter {
	return {
		categories: snapshot?.gameFilter?.categories ?? null,
		excludedIds: [
			...new Set([
				...(snapshot?.gameFilter?.excludedIds ?? []),
				...(snapshot?.candidates
					.filter((candidate) => candidate.included === false)
					.map((candidate) => candidate.id) ?? []),
			]),
		],
	};
}
function filterSignature(filter: GameFilter) {
	return JSON.stringify({
		categories:
			filter.categories === null ? null : [...filter.categories].sort(),
		excludedIds: [...filter.excludedIds].sort(),
	});
}

export default function RoomLifecyclePanel({
	room,
	solo = false,
	switchTarget,
	onFinishSwitch,
	busy,
	showResult,
	onEditResult,
	onStart,
	children,
}: {
	room: Room;
	solo?: boolean;
	switchTarget: DrawView | null;
	onFinishSwitch: (accepted: boolean) => void;
	busy: boolean;
	showResult: boolean;
	onEditResult?: () => boolean;
	onStart: (options?: RoomDrawStartOptions) => boolean;
	children: (
		requestStart: (
			options?: Pick<RoomDrawStartOptions, "driveId" | "driveStartIndex">,
		) => boolean,
		exclusion: ExclusionOptions,
		gameCandidates: ReactNode,
	) => ReactNode;
}) {
	const id = useId();
	const snapshot = room.snapshot;
	const liveSnapshot = useRef(snapshot);
	liveSnapshot.current = snapshot;
	const phase = snapshot ? getRoomPhase(snapshot) : "waiting";
	const editPhase = ["editing", "collecting", "reviewing"].includes(phase);
	const sharedAdd = phase === "collecting";
	const [switchEditRevision, setSwitchEditRevision] = useState<number | null>(
		null,
	);
	const [switchPending, setSwitchPending] = useState(false);
	const switchRequest = useRef(false);
	const editingSwitch = switchTarget !== null;
	const listScreen = editPhase || editingSwitch;
	const connected = room.connection === "connected";
	const isHost = room.self?.isHost === true;
	const [stagePending, setStagePending] = useState<StageAction | null>(null);
	const stageRequest = useRef(false);
	const pending = Boolean(room.mutationPending) || room.candidatesPending;
	const locked =
		busy || pending || !connected || stagePending !== null || switchPending;
	const candidates = snapshot?.candidates ?? [];
	const viewMode = getRoomDrawView(snapshot);
	const eligible = snapshot ? getEligibleRoomCandidates(snapshot) : [];
	const preparedCount = snapshot
		? getEligibleRoomCandidates({ ...snapshot, excludeDrawn: false }).length
		: 0;
	const excludedIds = snapshot?.excludedIds ?? [];
	const revision = snapshot?.revision ?? snapshot?.listVersion ?? 1;
	const switchConflict =
		editingSwitch &&
		switchEditRevision !== null &&
		revision !== switchEditRevision;
	const excludeDrawn = snapshot?.excludeDrawn ?? false;
	const [recommendation, setRecommendation] = useState("");
	const [recommendationCategory, setRecommendationCategory] = useState("");
	const [recommendationCategoryOpen, setRecommendationCategoryOpen] =
		useState(false);
	const [recommendationCategoryDraft, setRecommendationCategoryDraft] =
		useState("");
	const recommendationCategoryTriggerRef = useRef<HTMLButtonElement | null>(
		null,
	);
	const [recommendationPending, setRecommendationPending] = useState(false);
	const recommendationAttempt = useRef(0);
	const [guestCandidatesOpen, setGuestCandidatesOpen] = useState(false);
	const phaseTitleRef = useRef<HTMLHeadingElement>(null);
	const editorTitleRef = useRef<HTMLHeadingElement>(null);
	const focusEditorRef = useRef(false);
	const editPending = (room.nextPending || pending) && focusEditorRef.current;
	useEffect(() => {
		if (!focusEditorRef.current || locked) return;
		focusEditorRef.current = false;
		if (phase === "editing" || editingSwitch)
			(editorTitleRef.current ?? phaseTitleRef.current)?.focus();
	}, [locked, phase, editingSwitch]);
	const preparedSwitchTarget = useRef<DrawView | null>(null);
	const prepareSwitchEditRef = useRef((nextRevision: number) => {
		void nextRevision;
	});
	useEffect(() => {
		if (!switchTarget) {
			preparedSwitchTarget.current = null;
			setSwitchEditRevision(null);
			return;
		}
		if (preparedSwitchTarget.current === switchTarget) return;
		preparedSwitchTarget.current = switchTarget;
		prepareSwitchEditRef.current(revision);
	}, [switchTarget, revision]);
	useEffect(() => {
		if (listScreen || !candidates.length) setGuestCandidatesOpen(false);
	}, [listScreen, candidates.length]);
	const [discardOpen, setDiscardOpen] = useState(false);
	const discardButtonRef = useRef<HTMLButtonElement | null>(null);
	const [confirmCloseVoteOpen, setConfirmCloseVoteOpen] = useState(false);
	const candidatesButtonRef = useRef<HTMLButtonElement | null>(null);
	const [draftCandidates, setDraftCandidates] = useState<RoomCandidate[]>(() =>
		candidates.map((entry) => ({ ...entry })),
	);
	const [draftBaseVersion, setDraftBaseVersion] = useState(
		snapshot?.listVersion ?? 1,
	);
	const [originalCandidates, setOriginalCandidates] = useState(
		JSON.stringify(candidates),
	);
	const [draftPhase, setDraftPhase] = useState(phase);
	const [draftIntakeId, setDraftIntakeId] = useState<string | null>(
		snapshot?.intakeId ?? null,
	);
	const [draftStageInvalid, setDraftStageInvalid] = useState(false);
	const [editorGeneration, setEditorGeneration] = useState(0);
	const [loadOpen, setLoadOpen] = useState(false);
	const loadButtonRef = useRef<HTMLButtonElement | null>(null);
	const loadFallbackRef = useRef<HTMLButtonElement | null>(null);
	const [pendingLoad, setPendingLoad] = useState<CandidateListSelection | null>(
		null,
	);
	const [sourceId, setSourceId] = useState<string>();
	const [sourceName, setSourceName] = useState("후보 목록");
	const previousSourceId = useRef(sourceId);
	const previousSourceName = useRef(sourceName);
	const [saveOpen, setSaveOpen] = useState(false);
	const saveButtonRef = useRef<HTMLButtonElement | null>(null);
	const [saveCandidates, setSaveCandidates] = useState<RoomCandidate[]>([]);
	const [removeOwn, setRemoveOwn] = useState<RoomCandidate | null>(null);
	const [editError, setEditError] = useState("");
	const liveFilter = gameFilterFor(snapshot);
	const liveFilterKey = filterSignature(liveFilter);
	const [draftFilter, setDraftFilter] = useState<GameFilter>(() =>
		gameFilterFor(snapshot),
	);
	const [originalFilter, setOriginalFilter] = useState(() =>
		filterSignature(gameFilterFor(snapshot)),
	);
	const filterDirty = filterSignature(draftFilter) !== originalFilter;
	const draftIds = new Set(draftCandidates.map((candidate) => candidate.id));
	const draftFilterMatchesLive =
		liveFilterKey ===
		filterSignature({
			...draftFilter,
			excludedIds: draftFilter.excludedIds.filter((candidateId) =>
				draftIds.has(candidateId),
			),
		});
	const candidatesDirty =
		JSON.stringify(draftCandidates) !== originalCandidates;
	const unsaved = candidatesDirty || filterDirty;
	const sameDraftStage =
		phase === draftPhase &&
		(snapshot?.intakeId ?? null) === draftIntakeId &&
		!draftStageInvalid;
	const editable = isHost && listScreen && sameDraftStage && !locked;
	const categorySuggestions = [
		...new Set(
			[
				...defaultCategorySuggestions,
				...candidates.map((entry) => entry.category),
				...draftCandidates.map((entry) => entry.category),
			].filter(Boolean),
		),
	];
	const liveCandidates = JSON.stringify(candidates);
	const liveKey = JSON.stringify([
		snapshot?.roomId,
		phase,
		snapshot?.intakeId,
		snapshot?.listVersion,
		liveCandidates,
		liveFilterKey,
		isHost,
	]);
	const observedLive = useRef<string | null>(null);
	const lastEditAttempt = useRef<string | null>(null);
	const phaseLabel =
		phase === "editing"
			? candidates.length === 0
				? "후보 만들기"
				: "후보 편집 중"
			: phase === "collecting"
				? "후보 추천 접수 중"
				: "접수 종료 · 목록 확인";
	// Inclusion is a game condition. A saved draft may predate the migration of
	// legacy included flags, so always project that condition from the live room.
	const currentById = new Map(
		candidates.map((candidate) => [candidate.id, candidate]),
	);
	const liveDraftCandidates = draftCandidates.map((candidate) => ({
		...candidate,
		category: candidate.category.trim() || "미분류",
		included: currentById.get(candidate.id)?.included ?? candidate.included,
	}));
	const previewSnapshot = snapshot
		? {
				...snapshot,
				candidates: filterDirty
					? liveDraftCandidates.map((candidate) => ({
							...candidate,
							included: true,
						}))
					: liveDraftCandidates,
				gameFilter: draftFilter,
			}
		: null;
	const previewEligible = previewSnapshot
		? getEligibleRoomCandidates(previewSnapshot)
		: [];
	const previewPreparedCount = previewSnapshot
		? getEligibleRoomCandidates({ ...previewSnapshot, excludeDrawn: false })
				.length
		: 0;

	useEffect(() => {
		if (phase !== "collecting") setRecommendationCategoryOpen(false);
	}, [phase]);

	// Only real shared changes rebase clean fields. Chat, view popups and local
	// keystrokes must never replace a draft; only our own ACK completes a save.
	useEffect(() => {
		if (!snapshot || !isHost || observedLive.current === liveKey) return;
		observedLive.current = liveKey;
		if (
			unsaved &&
			(phase !== draftPhase || (snapshot.intakeId ?? null) !== draftIntakeId)
		) {
			setDraftStageInvalid(true);
			return;
		}
		if (!unsaved) {
			setDraftPhase(phase);
			setDraftIntakeId(snapshot.intakeId ?? null);
			setDraftStageInvalid(false);
		}
		if (!filterDirty) {
			setDraftFilter(gameFilterFor(snapshot));
			setOriginalFilter(liveFilterKey);
		}
		if (!candidatesDirty) {
			setDraftCandidates(candidates.map((entry) => ({ ...entry })));
			setOriginalCandidates(liveCandidates);
			setDraftBaseVersion(snapshot.listVersion);
		} else if (sharedAdd) {
			// Recommendations append independent rows. Show them without resetting
			// a host's inline edits or treating them as edits made by the host.
			const baseLength = (JSON.parse(originalCandidates) as RoomCandidate[])
				.length;
			const additions = candidates.slice(baseLength);
			if (
				additions.length > 0 &&
				additions.every((candidate) => candidate.ownerId) &&
				JSON.stringify(candidates.slice(0, baseLength)) === originalCandidates
			) {
				setDraftCandidates((draft) => {
					const ids = new Set(draft.map(({ id }) => id));
					return [...draft, ...additions.filter(({ id }) => !ids.has(id))];
				});
				setOriginalCandidates(liveCandidates);
				setDraftBaseVersion(snapshot.listVersion);
			}
		}
	}, [
		snapshot,
		isHost,
		liveKey,
		unsaved,
		phase,
		draftPhase,
		draftIntakeId,
		candidatesDirty,
		filterDirty,
		liveFilterKey,
		candidates,
		liveCandidates,
		originalCandidates,
		sharedAdd,
	]);

	function resetDraft() {
		const current = liveSnapshot.current;
		if (!current) return;
		setEditorGeneration((generation) => generation + 1);
		const copy = current.candidates.map((entry) => ({ ...entry }));
		setDraftCandidates(copy);
		setDraftFilter(gameFilterFor(current));
		setOriginalFilter(filterSignature(gameFilterFor(current)));
		setOriginalCandidates(JSON.stringify(copy));
		setDraftBaseVersion(current.listVersion);
		setDraftPhase(getRoomPhase(current));
		setDraftIntakeId(current.intakeId ?? null);
		setDraftStageInvalid(false);
		setEditError("");
		lastEditAttempt.current = null;
	}
	prepareSwitchEditRef.current = (nextRevision: number) => {
		previousSourceId.current = sourceId;
		previousSourceName.current = sourceName;
		resetDraft();
		setSwitchEditRevision(nextRevision);
		editorTitleRef.current?.focus();
	};
	function requestReset(trigger?: HTMLButtonElement | null) {
		discardButtonRef.current = trigger ?? null;
		if (unsaved) setDiscardOpen(true);
		else resetDraft();
	}
	function requestStart(
		options?: Pick<RoomDrawStartOptions, "driveId" | "driveStartIndex">,
	) {
		return onStart({ expectedRevision: revision, ...options });
	}
	async function recommend() {
		const name = recommendation.trim();
		if (!name || locked || recommendationPending || phase !== "collecting")
			return;
		const attempt = ++recommendationAttempt.current;
		setRecommendationPending(true);
		const category = recommendationCategory.trim() || "미분류";
		const accepted = await room.addCandidate(name, category);
		if (attempt !== recommendationAttempt.current) return;
		setRecommendationPending(false);
		if (accepted) {
			setRecommendation((value) => (value.trim() === name ? "" : value));
			setRecommendationCategory((value) =>
				(value.trim() || "미분류") === category ? "" : value,
			);
		}
	}
	async function applyEdit(): Promise<boolean> {
		if (!editable) return false;
		if (!unsaved) return true;
		const items = liveDraftCandidates;
		if (items.some((entry) => !entry.name.trim())) {
			setEditError("모든 후보 이름을 입력해 주세요.");
			return false;
		}
		const itemIds = new Set(items.map((candidate) => candidate.id));
		const nextFilter = {
			...draftFilter,
			excludedIds: draftFilter.excludedIds.filter((candidateId) =>
				itemIds.has(candidateId),
			),
		};
		// A persisted snapshot can arrive even when the mutation ACK is lost. A
		// retry may finish the user's intended condition without writing it again.
		const filterAlreadyApplied = liveFilterKey === filterSignature(nextFilter);
		if (
			filterDirty &&
			liveFilterKey !== originalFilter &&
			!filterAlreadyApplied
		) {
			setEditError(
				"공유 필터가 바뀌었습니다. 초안을 보존했어요. 최신 조건을 확인한 뒤 다시 편집해 주세요.",
			);
			return false;
		}
		const changedCandidates = candidatesDirty;
		const payload = {
			baseVersion: changedCandidates
				? draftBaseVersion
				: (snapshot?.listVersion ?? 1),
			...(changedCandidates ? { candidates: items } : {}),
		};
		const signature = JSON.stringify(payload);
		if (
			changedCandidates &&
			snapshot?.listVersion !== draftBaseVersion &&
			lastEditAttempt.current !== signature
		) {
			setEditError(
				"후보 목록이 바뀌었습니다. 초안을 보존했어요. 최신 목록과 비교한 뒤 다시 편집해 주세요.",
			);
			return false;
		}
		lastEditAttempt.current = signature;
		setEditError("");
		try {
			if (changedCandidates && !(await room.editRoom(payload))) return false;
			const current = liveSnapshot.current;
			const expectedVersion = payload.baseVersion + Number(changedCandidates);
			const acknowledged =
				changedCandidates && current && current.listVersion >= expectedVersion
					? current.candidates.map((entry) => ({ ...entry }))
					: items;
			setDraftCandidates(acknowledged);
			setOriginalCandidates(JSON.stringify(acknowledged));
			setDraftBaseVersion(Math.max(current?.listVersion ?? 1, expectedVersion));
			if (changedCandidates) {
				setDraftFilter(nextFilter);
				// Candidate deletion prunes filter IDs on the server. Keep that expected
				// baseline when a later filter save fails, so the remaining draft can retry.
				setOriginalFilter(
					filterSignature({
						...liveFilter,
						excludedIds: liveFilter.excludedIds.filter((candidateId) =>
							itemIds.has(candidateId),
						),
					}),
				);
			}
			if (filterDirty) {
				// The hook reads its acknowledged snapshot ref. A React render may still
				// be queued after the candidate ACK, so don't pass a stale render revision.
				if (!filterAlreadyApplied && !(await room.updateGameFilter(nextFilter)))
					return false;
				setDraftFilter(nextFilter);
				setOriginalFilter(filterSignature(nextFilter));
				const normalized = acknowledged.map((candidate) => ({
					...candidate,
					included: true,
				}));
				setDraftCandidates(normalized);
				setOriginalCandidates(JSON.stringify(normalized));
			}
			lastEditAttempt.current = null;
			return true;
		} catch {
			setEditError(
				"변경을 저장하지 못했습니다. 입력을 유지했으니 다시 시도해 주세요.",
			);
			return false;
		}
	}
	async function changeStage(action: StageAction) {
		if (!isHost || locked || stageRequest.current) return;
		stageRequest.current = true;
		setStagePending(action);
		try {
			if (unsaved && !(await applyEdit())) return;
			if (action === "open") await room.openIntake();
			else if (action === "close") await room.closeIntake();
			else await room.finalizeIntake();
		} finally {
			stageRequest.current = false;
			setStagePending(null);
		}
	}
	useEffect(() => {
		if (!showResult || !onEditResult || listScreen)
			setConfirmCloseVoteOpen(false);
	}, [showResult, onEditResult, listScreen]);
	function confirmEditAfterResult() {
		if (!onEditResult) return;
		setConfirmCloseVoteOpen(false);
		focusEditorRef.current = onEditResult();
	}
	function openEditor() {
		if (onEditResult) {
			if (!solo) {
				setConfirmCloseVoteOpen(true);
				return;
			}
			focusEditorRef.current = onEditResult();
			return;
		}
		focusEditorRef.current = true;
		void room.enterEditing(revision).then((accepted) => {
			if (!accepted) focusEditorRef.current = false;
		});
	}
	function addCandidateFromEditor(name: string) {
		if (!editable) return false;
		if (sharedAdd) return room.addCandidate(name);
		const candidate = {
			id: crypto.randomUUID(),
			name,
			category: "미분류",
			included: true,
		};
		setDraftCandidates((entries) => [...entries, candidate]);
		return true;
	}
	async function confirmSwitch() {
		if (
			!switchTarget ||
			!isHost ||
			locked ||
			switchRequest.current ||
			switchConflict
		)
			return;
		switchRequest.current = true;
		setSwitchPending(true);
		try {
			const changes = unsaved
				? {
						...(candidatesDirty && { candidates: liveDraftCandidates }),
						...(filterDirty && {
							filter: {
								...draftFilter,
								excludedIds: draftFilter.excludedIds.filter((id) =>
									draftIds.has(id),
								),
							},
						}),
					}
				: undefined;
			if (
				await room.switchGame(
					switchTarget,
					switchEditRevision ?? revision,
					changes,
				)
			) {
				onFinishSwitch(true);
			}
		} finally {
			switchRequest.current = false;
			setSwitchPending(false);
		}
	}
	function appendNearby(items: RoomCandidate[]) {
		if (!editable || sharedAdd) return false;
		setDraftCandidates((entries) => [...entries, ...items]);
		return true;
	}
	function importList(selection: CandidateListSelection) {
		if (!editable) return false;
		setEditorGeneration((generation) => generation + 1);
		setDraftCandidates(
			selection.candidates.map((candidate) => ({
				...candidate,
				included: true,
			})),
		);
		setDraftFilter({
			categories: null,
			excludedIds: selection.candidates
				.filter((candidate) => candidate.included === false)
				.map(({ id }) => id),
		});
		setSourceId(selection.sourceId);
		setSourceName(selection.name);
		setEditError("");
		setLoadOpen(false);
		setPendingLoad(null);
		recordCandidateListUse(selection.sourceId);
		return true;
	}
	function selectList(selection: CandidateListSelection) {
		if (!editable) return false;
		if (draftCandidates.length > 0) {
			setPendingLoad(selection);
			return false;
		}
		return importList(selection);
	}
	function openLoader(
		trigger: HTMLButtonElement | null,
		fallback?: HTMLButtonElement | null,
	) {
		loadButtonRef.current = trigger;
		loadFallbackRef.current = fallback ?? null;
		setLoadOpen(true);
	}
	function openSave(trigger: HTMLButtonElement | null) {
		if (!editable) return;
		saveButtonRef.current = trigger;
		setSaveCandidates(draftCandidates);
		setSaveOpen(true);
	}
	function exclusionReason(candidate: RoomCandidate) {
		if (
			candidate.included === false ||
			snapshot?.gameFilter?.excludedIds.includes(candidate.id)
		)
			return "후보 필터에서 제외";
		if (
			snapshot?.gameFilter?.categories &&
			!snapshot.gameFilter.categories.includes(candidate.category || "미분류")
		)
			return "분류 조건으로 제외";
		if (excludeDrawn && excludedIds.includes(candidate.id)) return "당첨 제외";
		return "추첨 포함";
	}

	function renderCandidateList() {
		const eligibleIds = new Set(eligible.map((entry) => entry.id));
		const eligibleProbability = eligible.length
			? new Intl.NumberFormat("ko-KR", {
					style: "percent",
					maximumFractionDigits: 2,
				}).format(1 / eligible.length)
			: "0%";
		return (
			<ul className="room-options-readonly">
				{candidates.map((candidate) => (
					<li key={candidate.id}>
						<strong>{candidate.name}</strong>
						<span>{exclusionReason(candidate)}</span>
						<small>
							{candidate.ownerName
								? `${candidate.ownerName} 추천`
								: candidate.category}
						</small>
						<small>
							추첨 확률{" "}
							{eligibleIds.has(candidate.id) ? eligibleProbability : "0%"}
						</small>
					</li>
				))}
			</ul>
		);
	}

	const roster = snapshot?.members?.length
		? snapshot.members
		: (snapshot?.participants ?? []);
	const memberCandidates: RoomCandidate[] = roster.map((member) => ({
		id: member.id,
		name: member.name,
		category: "방 멤버",
		included: !("status" in member) || member.status === "online",
	}));

	const pinballBoard = viewMode === "pinball" && !listScreen;
	const candidateTools = (
		<div className="room-lifecycle-tools">
			{!listScreen && snapshot && (isHost || candidates.length > 0) && (
				<Button
					ref={candidatesButtonRef}
					variant="outline"
					aria-describedby={`${id}-candidate-count`}
					title={
						isHost && onEditResult && !solo
							? "투표를 마감하고 후보 편집"
							: undefined
					}
					aria-expanded={isHost ? undefined : guestCandidatesOpen}
					aria-controls={isHost ? undefined : `${id}-guest-candidates`}
					aria-busy={editPending || undefined}
					disabled={
						isHost &&
						(locked ||
							(phase !== "waiting" && !onEditResult) ||
							Boolean(
								snapshot.draw && room.votePendingDrawId === snapshot.draw.id,
							))
					}
					onClick={
						isHost
							? openEditor
							: () => setGuestCandidatesOpen(!guestCandidatesOpen)
					}
				>
					{editPending ? (
						<LoaderCircle
							className="motion-safe:animate-spin"
							aria-hidden="true"
						/>
					) : (
						<List aria-hidden="true" />
					)}
					후보
					<span className="room-candidate-count" aria-hidden="true">
						{eligible.length}
					</span>
				</Button>
			)}
			<span className="sr-only" id={`${id}-candidate-count`}>
				전체 후보 {candidates.length}개 중 이번 추첨 {eligible.length}개
			</span>
		</div>
	);

	return (
		<section
			className="room-lifecycle-panel"
			data-phase={phase}
			aria-label="게임 진행"
		>
			{!pinballBoard && (
				<div className="room-lifecycle-heading" hidden={isHost && listScreen}>
					<div className="room-phase-title">
						{listScreen && (
							<h2 ref={phaseTitleRef} tabIndex={-1}>
								{phaseLabel}
							</h2>
						)}
						{!listScreen && snapshot && (
							<span className="room-view-label">
								<span className="sr-only">현재 게임 · </span>
								{drawViewLabels[viewMode]}
							</span>
						)}
					</div>
					{candidateTools}
				</div>
			)}

			{!isHost && !listScreen && (
				<section
					id={`${id}-guest-candidates`}
					aria-label="후보 목록"
					className="room-guest-candidates"
					hidden={!guestCandidatesOpen}
				>
					{guestCandidatesOpen && renderCandidateList()}
				</section>
			)}
			<datalist id={`${id}-categories`}>
				{categorySuggestions.map((category) => (
					<option key={category} value={category} />
				))}
			</datalist>
			{!listScreen && unsaved && (
				<output className="room-draft-notice">
					적용하지 않은 편집 내용을 보관하고 있어요. 편집 단계에서 확인할 수
					있습니다.
				</output>
			)}
			{listScreen ? (
				<div className="room-intake-screen">
					<div className="room-art-banner room-list-banner">
						<strong>{drawViewLabels[switchTarget ?? viewMode]}</strong>
						<RoomIllustration variant="list" />
					</div>
					{!isHost && (
						<p className="room-intake-description">
							{phase === "editing"
								? "방장이 후보 목록을 편집하고 있습니다. 편집을 마치거나 추천 접수를 열 때까지 기다려 주세요."
								: phase === "collecting"
									? "추천할 후보를 추가해 주세요. 방장이 마감하면 추첨 화면으로 돌아갑니다."
									: "접수가 종료되었습니다. 방장이 목록을 확인하고 있습니다. 다시 열리면 추천을 이어갈 수 있어요."}
						</p>
					)}
					{isHost ? (
						<RoomCandidateEditor
							titleRef={editorTitleRef}
							title={
								editingSwitch && switchTarget
									? `${drawViewLabels[switchTarget]} 후보 준비`
									: phase === "collecting"
										? "후보 추천 접수 중"
										: phase === "reviewing"
											? "접수 종료 · 목록 확인"
											: "후보 편집"
							}
							headerActions={
								editingSwitch ? (
									<>
										<Button
											variant="outline"
											size="touch"
											disabled={switchPending}
											onClick={() => {
												resetDraft();
												setSourceId(previousSourceId.current);
												setSourceName(previousSourceName.current);
												setSwitchEditRevision(null);
												onFinishSwitch(false);
											}}
										>
											취소
										</Button>
										<Button
											size="touch"
											disabled={
												locked || switchConflict || previewPreparedCount === 0
											}
											aria-busy={switchPending || undefined}
											onClick={() => void confirmSwitch()}
										>
											{switchPending ? "전환 중…" : "적용하고 계속"}
										</Button>
									</>
								) : (
									<Button
										disabled={
											locked ||
											!sameDraftStage ||
											(unsaved ? previewPreparedCount : preparedCount) === 0
										}
										onClick={() => void changeStage("finalize")}
									>
										{stagePending === "finalize" ? "마감 중…" : "마감"}
									</Button>
								)
							}
							sourceName={sourceName}
							candidates={draftCandidates}
							filter={draftFilter}
							onCandidatesChange={setDraftCandidates}
							onFilterChange={setDraftFilter}
							onAdd={addCandidateFromEditor}
							onAddNearby={sharedAdd ? undefined : appendNearby}
							addOwnerId={sharedAdd ? room.self?.id : undefined}
							onLoad={openLoader}
							onSave={openSave}
							onDiscard={requestReset}
							disabled={!editable}
							unsaved={unsaved}
							showSaveStatus={!editingSwitch}
							categorySuggestions={categorySuggestions}
							preparedCount={previewPreparedCount}
							eligibleCount={previewEligible.length}
							excludedIds={excludedIds}
							excludeDrawn={excludeDrawn}
							contextKey={[
								snapshot?.roomId,
								phase,
								snapshot?.intakeId,
								sharedAdd ? null : draftBaseVersion,
								sameDraftStage,
								editorGeneration,
							].join(":")}
							notices={
								<>
									{switchConflict && (
										<div className="room-edit-conflict">
											<p>편집하는 동안 방의 조건이 바뀌었어요.</p>
											<Button
												variant="outline"
												disabled={locked}
												onClick={() => {
													resetDraft();
													setSwitchEditRevision(revision);
												}}
											>
												최신 후보로 다시 편집
											</Button>
										</div>
									)}
									{candidatesDirty &&
										snapshot?.listVersion !== draftBaseVersion && (
											<div className="room-edit-conflict">
												<p>
													편집하는 동안 공유 후보가 바뀌었습니다. 현재 초안은
													유지됩니다.
												</p>
												<details>
													<summary>공유 후보 확인</summary>
													{renderCandidateList()}
												</details>
												<Button
													variant="outline"
													size="sm"
													disabled={locked}
													onClick={(event) => requestReset(event.currentTarget)}
												>
													최신 후보 불러오기
												</Button>
											</div>
										)}
									{filterDirty &&
										liveFilterKey !== originalFilter &&
										!draftFilterMatchesLive && (
											<div className="room-edit-conflict">
												<p>
													편집하는 동안 공유 필터가 바뀌었습니다. 현재 초안은
													유지됩니다.
												</p>
												<Button
													variant="outline"
													size="sm"
													disabled={locked}
													onClick={(event) => requestReset(event.currentTarget)}
												>
													최신 조건 불러오기
												</Button>
											</div>
										)}
									{!sameDraftStage && (
										<div className="room-edit-conflict">
											<p>
												게임 단계가 바뀌어 적용을 잠갔습니다. 초안은 보관됩니다.
												최신 목록을 확인한 뒤 다시 편집해 주세요.
											</p>
											<Button
												variant="outline"
												size="sm"
												disabled={locked}
												onClick={(event) => requestReset(event.currentTarget)}
											>
												최신 목록으로 다시 편집
											</Button>
										</div>
									)}
									{editError && (
										<p role="alert" className="room-error">
											{editError}
										</p>
									)}
									{room.error && (
										<p role="alert" className="room-error">
											{room.error}
										</p>
									)}
								</>
							}
						>
							<div
								className={
									editingSwitch
										? "room-editor-stage-actions room-game-presets"
										: "room-editor-stage-actions"
								}
							>
								{editingSwitch ? (
									<>
										<Button
											variant="outline"
											size="touch"
											disabled={!editable}
											onClick={() =>
												importList({
													sourceId: lunchMenuPresetSourceId,
													name: "점심 메뉴 추천",
													candidates: defaultLunchMenuCandidates.map(
														(candidate) => ({
															...candidate,
															id: crypto.randomUUID(),
														}),
													),
												})
											}
										>
											점심 메뉴
										</Button>
										{!solo && (
											<Button
												variant="outline"
												size="touch"
												disabled={!editable || !memberCandidates.length}
												onClick={() =>
													importList({
														sourceId: "room-members",
														name: "방 멤버",
														candidates: memberCandidates,
													})
												}
											>
												방 멤버 {memberCandidates.length}명
											</Button>
										)}
									</>
								) : !solo ? (
									<label
										className="room-intake-switch"
										htmlFor={`${id}-intake-enabled`}
									>
										<Switch
											id={`${id}-intake-enabled`}
											aria-label="후보 추천받기"
											checked={phase === "collecting"}
											disabled={locked || !sameDraftStage}
											aria-busy={
												stagePending === "open" || stagePending === "close"
											}
											onCheckedChange={(checked) => {
												if (checked === (phase === "collecting")) return;
												void changeStage(checked ? "open" : "close");
											}}
										/>
										<span>후보 추천받기</span>
									</label>
								) : null}
							</div>
						</RoomCandidateEditor>
					) : (
						<>
							{phase !== "editing" && (
								<form
									className="room-recommend-form"
									onSubmit={(event) => {
										event.preventDefault();
										void recommend();
									}}
								>
									<Label htmlFor={`${id}-recommend`}>후보 추천</Label>
									<div className="room-candidate-add room-recommend-add">
										<Input
											id={`${id}-recommend`}
											value={recommendation}
											maxLength={80}
											placeholder="추천할 후보 이름"
											disabled={
												phase !== "collecting" ||
												locked ||
												recommendationPending
											}
											onChange={(event) =>
												setRecommendation(event.target.value)
											}
										/>

										<Button
											type="submit"
											disabled={
												phase !== "collecting" ||
												locked ||
												recommendationPending ||
												!recommendation.trim()
											}
										>
											{recommendationPending ? "추천 보내는 중…" : "추천하기"}
										</Button>
									</div>
									<Button
										variant="ghost"
										size="sm"
										className="room-recommend-category"
										aria-haspopup="dialog"
										aria-label="추천 후보 분류 변경"
										ref={recommendationCategoryTriggerRef}
										disabled={
											phase !== "collecting" || locked || recommendationPending
										}
										onClick={() => {
											setRecommendationCategoryDraft(recommendationCategory);
											setRecommendationCategoryOpen(true);
										}}
									>
										{recommendationCategory || "미분류"} · 분류 변경
									</Button>
									{phase === "reviewing" && (
										<p className="room-panel-note">
											접수가 다시 열릴 때까지 입력한 내용은 보관합니다.
										</p>
									)}
								</form>
							)}
							<div className="room-intake-count">
								전체 {candidates.length}개 · 이번 추첨 {eligible.length}개
							</div>
							<ul className="room-intake-list room-recommend-list">
								{candidates.map((candidate) => (
									<li key={candidate.id}>
										<div>
											<strong>{candidate.name}</strong>
											<div className="room-recommend-row-meta">
												{candidate.ownerName ? (
													<RoomCandidateAuthor name={candidate.ownerName} />
												) : (
													<small>방장 후보</small>
												)}
												{exclusionReason(candidate) !== "추첨 포함" && (
													<small>{exclusionReason(candidate)}</small>
												)}
											</div>
										</div>
										<span className="room-recommend-row-category">
											{candidate.category || "미분류"}
										</span>
										{phase === "collecting" &&
											candidate.ownerId === room.self?.id && (
												<Button
													variant="ghost"
													size="sm"
													disabled={locked}
													onClick={() => setRemoveOwn(candidate)}
													aria-label={`${candidate.name} 내 추천 삭제`}
												>
													<Trash2 size={16} aria-hidden="true" />
												</Button>
											)}
									</li>
								))}
							</ul>
							{candidates.length === 0 && (
								<p className="room-candidate-empty">
									{phase === "collecting"
										? "첫 후보를 추천해 주세요."
										: phase === "editing"
											? "방장이 후보를 준비하고 있어요. 추천 접수가 열리면 추가할 수 있습니다."
											: "현재 후보가 없습니다. 방장이 접수를 다시 열거나 후보를 추가할 때까지 기다려 주세요."}
								</p>
							)}
						</>
					)}
				</div>
			) : (
				<>
					<div
						className="room-roulette-and-exclusions"
						data-result={showResult || undefined}
					>
						<div className="room-lifecycle-main">
							{children(
								requestStart,
								{
									snapshot,
									isHost,
									locked,
									busy,
									showResult,
									onToggle: room.updateRoomOptions,
									onReset: room.resetExclusions,
								},
								pinballBoard ? candidateTools : null,
							)}
						</div>
					</div>
					{!busy && eligible.length === 0 && (
						<output className="room-waiting-empty">
							{isHost
								? "추첨할 후보가 없습니다. ‘후보’에서 필터를 변경하거나 당첨 제외 목록을 초기화해 주세요."
								: "추첨할 후보가 없습니다. 방장이 후보를 준비할 때까지 기다려 주세요."}
						</output>
					)}
				</>
			)}
			<Dialog
				open={recommendationCategoryOpen && phase === "collecting"}
				onOpenChange={setRecommendationCategoryOpen}
			>
				<DialogContent
					className="room-category-dialog"
					onCloseAutoFocus={(event) => {
						event.preventDefault();
						recommendationCategoryTriggerRef.current?.focus();
					}}
				>
					<DialogHeader>
						<DialogTitle>추천 후보 분류</DialogTitle>
						<DialogDescription>
							분류는 선택 사항입니다. 직접 입력하거나 기존 분류를 선택하세요.
						</DialogDescription>
					</DialogHeader>
					<form
						onSubmit={(event) => {
							event.preventDefault();
							if (phase !== "collecting" || locked || recommendationPending)
								return;
							setRecommendationCategory(
								recommendationCategoryDraft.normalize("NFC").trim(),
							);
							setRecommendationCategoryOpen(false);
						}}
					>
						<Label htmlFor={`${id}-recommendation-category`}>분류 (선택)</Label>
						<Input
							id={`${id}-recommendation-category`}
							aria-label="추천 후보 분류"
							value={recommendationCategoryDraft}
							list={`${id}-categories`}
							maxLength={24}
							disabled={locked || recommendationPending}
							onChange={(event) =>
								setRecommendationCategoryDraft(event.target.value)
							}
						/>
						<DialogFooter>
							<Button
								type="button"
								variant="outline"
								onClick={() => setRecommendationCategoryOpen(false)}
							>
								취소
							</Button>
							<Button type="submit" disabled={locked || recommendationPending}>
								적용
							</Button>
						</DialogFooter>
					</form>
				</DialogContent>
			</Dialog>
			<CandidateListLoadDialog
				roomMembers={solo ? undefined : memberCandidates}
				open={loadOpen}
				onOpenChange={setLoadOpen}
				onSelect={selectList}
				disabled={!editable}
				returnFocusRef={loadButtonRef}
				fallbackFocusRef={loadFallbackRef}
			/>
			<CandidateListSaveDialog
				open={saveOpen}
				onOpenChange={setSaveOpen}
				name={sourceName}
				sourceId={sourceId}
				candidates={saveCandidates}
				disabled={!editable}
				returnFocusRef={saveButtonRef}
				onSaved={(saved) => {
					setSourceId(savedCandidateListSourceId(saved.id));
					setSourceName(saved.name);
				}}
			/>
			<AlertDialog
				open={Boolean(pendingLoad)}
				onOpenChange={(open) => {
					if (!open) setPendingLoad(null);
				}}
			>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>현재 후보 목록을 바꿀까요?</AlertDialogTitle>
						<AlertDialogDescription>
							작성 중인 후보가 선택한 목록의 사본으로 바뀝니다. 기존 저장본과
							적용된 방 목록은 마감 또는 변경 적용 전까지 유지됩니다.
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel>목록 선택으로 돌아가기</AlertDialogCancel>
						<AlertDialogAction
							disabled={!editable}
							onClick={(event) => {
								if (!pendingLoad || !importList(pendingLoad))
									event.preventDefault();
							}}
						>
							목록 바꾸기
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
			<AlertDialog
				open={Boolean(removeOwn)}
				onOpenChange={(open) => {
					if (!open) setRemoveOwn(null);
				}}
			>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>내 추천을 삭제할까요?</AlertDialogTitle>
						<AlertDialogDescription>
							{removeOwn?.name} 후보가 공유 목록에서 삭제됩니다. 기존 당첨 제외
							내역도 함께 삭제됩니다.
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel>취소</AlertDialogCancel>
						<AlertDialogAction
							disabled={
								locked ||
								phase !== "collecting" ||
								!candidates.some(
									(candidate) =>
										candidate.id === removeOwn?.id &&
										candidate.ownerId === room.self?.id,
								)
							}
							onClick={() => {
								if (removeOwn && !locked && phase === "collecting") {
									void room.removeCandidate(removeOwn.id);
									setRemoveOwn(null);
								}
							}}
						>
							추천 삭제
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
			<AlertDialog open={discardOpen} onOpenChange={setDiscardOpen}>
				<AlertDialogContent
					onCloseAutoFocus={(event) => {
						event.preventDefault();
						if (discardButtonRef.current?.isConnected)
							discardButtonRef.current.focus();
						else editorTitleRef.current?.focus();
					}}
				>
					<AlertDialogHeader>
						<AlertDialogTitle>편집한 내용을 버릴까요?</AlertDialogTitle>
						<AlertDialogDescription>
							아직 적용하지 않은 변경사항이 있습니다.
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel>계속 편집</AlertDialogCancel>
						<AlertDialogAction
							onClick={() => {
								setDiscardOpen(false);
								resetDraft();
							}}
						>
							변경 버리기
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
			<AlertDialog
				open={confirmCloseVoteOpen}
				onOpenChange={setConfirmCloseVoteOpen}
			>
				<AlertDialogContent
					onCloseAutoFocus={(event) => {
						if (focusEditorRef.current) return;
						event.preventDefault();
						candidatesButtonRef.current?.focus();
					}}
				>
					<AlertDialogHeader>
						<AlertDialogTitle>
							투표를 마감하고 후보를 편집할까요?
						</AlertDialogTitle>
						<AlertDialogDescription>
							{snapshot?.draw?.votes?.length
								? `현재 ${snapshot.draw.votes.length}명이 참여한 결과 투표가 마감되고, 이번 결과는 지난 기록에 보관됩니다.`
								: "진행 중인 결과 투표가 마감되고, 이번 결과는 지난 기록에 보관됩니다."}
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel>돌아가기</AlertDialogCancel>
						<AlertDialogAction
							disabled={
								locked ||
								!onEditResult ||
								Boolean(
									snapshot?.draw && room.votePendingDrawId === snapshot.draw.id,
								)
							}
							onClick={confirmEditAfterResult}
						>
							투표 마감 후 편집
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
		</section>
	);
}
