import type { Mode } from "@/lib/drawHistory";

const orange = "var(--brand-orange)";
const gold = "var(--brand-gold)";
const ink = "var(--ink)";
const white = "var(--card)";

function Dice() {
	return (
		<>
			<g transform="rotate(14 213 90)">
				<rect x="156" y="30" width="117" height="117" rx="28" fill={white} />
				<g fill={ink}>
					<circle cx="186" cy="60" r="11" />
					<circle cx="243" cy="60" r="11" />
					<circle cx="214" cy="89" r="11" />
					<circle cx="186" cy="117" r="11" />
					<circle cx="243" cy="117" r="11" />
				</g>
			</g>
			<g transform="rotate(-15 119 125)">
				<rect x="54" y="61" width="134" height="134" rx="33" fill={gold} />
				<g fill={ink}>
					<circle cx="91" cy="97" r="13" />
					<circle cx="121" cy="128" r="13" />
					<circle cx="151" cy="159" r="13" />
				</g>
			</g>
		</>
	);
}

function Balls() {
	return (
		<>
			<circle cx="205" cy="82" r="65" fill={white} />
			<circle cx="205" cy="82" r="44" fill={orange} />
			<path
				d="M187 56h36v10l-20 42h-15l21-40h-22z"
				fill={ink}
				transform="rotate(13 205 82)"
			/>
			<circle cx="120" cy="135" r="69" fill={gold} />
			<circle cx="120" cy="135" r="45" fill={white} />
			<g transform="rotate(-12 120 135)" fill={ink}>
				<path d="m92 118 13-10h11v53h-12v-37l-7 5z" />
				<path d="M127 109h23v11h-13l-2 7c13-1 20 6 20 16 0 12-8 19-20 19-8 0-14-3-19-8l7-8c4 4 8 6 12 6 5 0 8-3 8-8s-4-7-9-7c-4 0-7 1-10 3l-4-4z" />
			</g>
		</>
	);
}

function Tickets() {
	return (
		<>
			<g transform="rotate(16 188 85)">
				<path
					d="M115 33h141q14 0 14 14v22a13 13 0 0 0 0 26v22q0 14-14 14H115q-14 0-14-14V95a13 13 0 0 0 0-26V47q0-14 14-14z"
					fill={gold}
				/>
			</g>
			<g transform="rotate(-12 140 133)">
				<path
					d="M70 74h149q17 0 17 17v24a14 14 0 0 0 0 28v24q0 17-17 17H70q-17 0-17-17v-24a14 14 0 0 0 0-28V91q0-17 17-17z"
					fill={white}
				/>
				<g fill={ink}>
					<rect x="81" y="97" width="54" height="10" rx="5" />
					<rect x="81" y="119" width="75" height="7" rx="3.5" />
					<rect x="81" y="135" width="59" height="7" rx="3.5" />
					<rect x="81" y="151" width="35" height="7" rx="3.5" />
				</g>
				<path
					d="m190 107 6 12 14 2-10 10 2 14-12-7-13 7 3-14-11-10 15-2z"
					fill={orange}
				/>
			</g>
		</>
	);
}

export default function DrawArtwork({ mode }: { mode: Mode }) {
	return (
		<svg
			aria-hidden="true"
			focusable="false"
			viewBox="0 0 320 214"
			className="draw-artwork"
		>
			{mode === "number" ? (
				<Dice />
			) : mode === "lotto" ? (
				<Balls />
			) : (
				<Tickets />
			)}
			<path
				d="M54 25c0 12-5 17-17 17 12 0 17 5 17 17 0-12 5-17 17-17-12 0-17-5-17-17z"
				fill={white}
			/>
			<circle cx="273" cy="164" r="7" fill={ink} />
		</svg>
	);
}
