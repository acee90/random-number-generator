export const drawViewLabels = {
	"slot-v1": "슬롯머신",
	wheel: "룰렛",
	pinball: "핀볼 경주",
} as const;
export type DrawView = keyof typeof drawViewLabels;
export const defaultDrawView = "slot-v1" satisfies DrawView;

export const drawViewCandidateModes = {
	"slot-v1": "candidate-list",
	wheel: "candidate-list",
	pinball: "candidate-list",
} as const satisfies Record<DrawView, string>;

export type DrawViewCandidateMode = (typeof drawViewCandidateModes)[DrawView];

export function canInheritDrawViewCandidates(
	from: DrawView,
	to: DrawView,
): boolean {
	return drawViewCandidateModes[from] === drawViewCandidateModes[to];
}

export function isDrawView(value: unknown): value is DrawView {
	return typeof value === "string" && Object.hasOwn(drawViewLabels, value);
}

export function readDrawView(value: unknown): DrawView {
	// Unversioned rooms and draws used the wheel before selectable views existed.
	return isDrawView(value) ? value : "wheel";
}
