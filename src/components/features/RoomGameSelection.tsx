import {
	ArrowRight,
	Check,
	ChevronDown,
	Disc3,
	GalleryVertical,
	Orbit,
	List,
	LoaderCircle,
} from "lucide-react";
import { type ReactNode, type RefObject, useEffect, useRef } from "react";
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
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { type DrawView, drawViewLabels } from "@/lib/drawView";

const games = [
	{ id: "slot-v1", icon: GalleryVertical },
	{ id: "wheel", icon: Disc3 },
	{ id: "pinball", icon: Orbit },
] as const;

export type GameSwitchPromptReason =
	| "incompatible"
	| "empty-candidates"
	| "close-vote";

function hangulFinalIndex(word: string) {
	const last = word.trim().at(-1);
	if (!last) return null;
	const code = last.charCodeAt(0);
	if (code < 0xac00 || code > 0xd7a3) return null;
	return (code - 0xac00) % 28;
}

function withEuro(word: string) {
	const jong = hangulFinalIndex(word);
	if (jong === null) return `${word}(으)로`;
	return jong === 0 || jong === 8 ? `${word}로` : `${word}으로`;
}

function withTopic(word: string) {
	const jong = hangulFinalIndex(word);
	if (jong === null) return `${word}은(는)`;
	return jong === 0 ? `${word}는` : `${word}은`;
}

export function RoomGameWorkspace({
	children,
	chatCollapsed,
	online = true,
	active,
	pendingTarget,
	editingTarget,
	isHost,
	disabled,
	onSelect,
}: {
	children: ReactNode;
	chatCollapsed?: boolean;
	online?: boolean;
	active: DrawView;
	pendingTarget?: DrawView;
	editingTarget?: DrawView;
	isHost: boolean;
	disabled: boolean;
	onSelect: (game: DrawView, trigger: HTMLButtonElement) => void;
}) {
	const availableGames = online
		? games
		: games.filter((game) => game.id !== "pinball");
	const mobileTrigger = useRef<HTMLButtonElement>(null);
	const choosing = useRef(false);
	return (
		<div className="room-workspace">
			{isHost && (
				<nav className="room-game-nav" aria-label="게임 목록">
					<div className="room-game-rail">
						<h2>게임 목록</h2>
						{availableGames.map(({ id, icon: Icon }) => (
							<Button
								key={id}
								size="touch"
								variant={id === active ? "secondary" : "ghost"}
								aria-pressed={id === active}
								aria-busy={id === pendingTarget || undefined}
								disabled={disabled}
								onClick={(event) => {
									if (id !== active) onSelect(id, event.currentTarget);
								}}
							>
								<Icon aria-hidden="true" />
								{drawViewLabels[id]}
								{id === pendingTarget ? (
									<LoaderCircle
										className="room-game-mark motion-safe:animate-spin"
										aria-hidden="true"
									/>
								) : id === active ? (
									<Check className="room-game-mark" aria-hidden="true" />
								) : (
									id === editingTarget && (
										<ArrowRight className="room-game-mark" aria-hidden="true" />
									)
								)}
							</Button>
						))}
					</div>
					<div className="room-game-picker">
						<DropdownMenu>
							<DropdownMenuTrigger asChild>
								<Button
									ref={mobileTrigger}
									variant="outline"
									size="touch"
									aria-busy={Boolean(pendingTarget) || undefined}
									disabled={disabled}
								>
									{pendingTarget ? (
										<>
											<LoaderCircle
												className="motion-safe:animate-spin"
												aria-hidden="true"
											/>
											변경 중…
										</>
									) : (
										<>
											<List aria-hidden="true" />
											게임 변경
											<ChevronDown aria-hidden="true" />
										</>
									)}
								</Button>
							</DropdownMenuTrigger>
							<DropdownMenuContent
								align="start"
								aria-label="게임 선택"
								onCloseAutoFocus={(event) => {
									if (choosing.current) event.preventDefault();
									choosing.current = false;
								}}
							>
								{availableGames.map(({ id, icon: Icon }) => (
									<DropdownMenuItem
										key={id}
										onSelect={() => {
											if (id !== active && mobileTrigger.current) {
												choosing.current = true;
												onSelect(id, mobileTrigger.current);
											}
										}}
									>
										<Icon aria-hidden="true" />
										{drawViewLabels[id]}
										{id === active && (
											<>
												<Check aria-hidden="true" />
												<span className="sr-only">현재 게임</span>
											</>
										)}
									</DropdownMenuItem>
								))}
							</DropdownMenuContent>
						</DropdownMenu>
					</div>
				</nav>
			)}
			<div className="room-layout" data-chat-collapsed={chatCollapsed}>
				{children}
			</div>
		</div>
	);
}

export function RoomGameSwitchDialog({
	active,
	target,
	reason,
	voteCount,
	closingVote,
	disabled,
	returnFocusRef,
	onConfirm,
	onClose,
}: {
	active: DrawView;
	target: DrawView | null;
	reason: GameSwitchPromptReason | null;
	voteCount: number;
	closingVote: boolean;
	disabled: boolean;
	returnFocusRef: RefObject<HTMLButtonElement | null>;
	onConfirm: () => void;
	onClose: () => void;
}) {
	const open = Boolean(target && reason);
	const confirmedRef = useRef(false);
	useEffect(() => {
		if (open) confirmedRef.current = false;
	}, [open]);

	const activeLabel = drawViewLabels[active];
	const targetLabel = target ? drawViewLabels[target] : "";
	const voteClause =
		voteCount > 0
			? `현재 ${voteCount}명이 참여한 결과 투표가 마감되고, 이번 결과는 지난 기록에 보관됩니다.`
			: "진행 중인 결과 투표가 마감되고, 이번 결과는 지난 기록에 보관됩니다.";

	const copy =
		reason === "incompatible"
			? {
					title: `${withTopic(targetLabel)} 후보 목록을 새로 준비해야 해요`,
					description: `${activeLabel}의 후보 목록을 자동으로 이어받을 수 없어요. 새 목록을 준비한 뒤 ${withEuro(targetLabel)} 바꿀 수 있어요.${closingVote ? ` 적용하면 ${voteClause}` : ""}`,
					confirmLabel: "목록 준비하기",
				}
			: reason === "empty-candidates"
				? {
						title: `${targetLabel}에 쓸 후보가 없어요`,
						description: `현재 방에 후보가 없어 자동으로 이어받을 수 없어요. 후보를 준비한 뒤 ${withEuro(targetLabel)} 바꿀 수 있어요.`,
						confirmLabel: "후보 준비하기",
					}
				: {
						title: `투표를 마감하고 ${withEuro(targetLabel)} 바꿀까요?`,
						description: `${voteClause} 현재 후보 목록은 그대로 이어서 사용해요.`,
						confirmLabel: "투표 마감 후 변경",
					};

	return (
		<AlertDialog
			open={open}
			onOpenChange={(nextOpen) => {
				if (!nextOpen) onClose();
			}}
		>
			<AlertDialogContent
				onCloseAutoFocus={(event) => {
					event.preventDefault();
					if (!confirmedRef.current) {
						returnFocusRef.current?.focus({ preventScroll: true });
					}
				}}
			>
				<AlertDialogHeader>
					<AlertDialogTitle>{copy.title}</AlertDialogTitle>
					<AlertDialogDescription>{copy.description}</AlertDialogDescription>
				</AlertDialogHeader>
				<AlertDialogFooter>
					<AlertDialogCancel>돌아가기</AlertDialogCancel>
					<AlertDialogAction
						disabled={disabled}
						onClick={() => {
							confirmedRef.current = true;
							onConfirm();
						}}
					>
						{copy.confirmLabel}
					</AlertDialogAction>
				</AlertDialogFooter>
			</AlertDialogContent>
		</AlertDialog>
	);
}
