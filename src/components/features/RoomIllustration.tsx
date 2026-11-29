/** Flat cut-paper illustrations for the invitation, candidate list and archive. */
export default function RoomIllustration({
	variant,
}: {
	variant: "invite" | "list" | "archive";
}) {
	return (
		<svg
			viewBox="0 0 180 100"
			fill="none"
			preserveAspectRatio="xMidYMax meet"
			aria-hidden="true"
			className="room-illustration"
		>
			{variant === "list" ? (
				<>
					<g transform="rotate(-16 64 67)" fill="var(--ink)">
						<rect x="31" y="30" width="66" height="85" rx="12" />
						<circle cx="48" cy="48" r="4" fill="var(--brand-gold)" />
						<circle cx="48" cy="65" r="4" fill="var(--brand-gold)" />
						<circle cx="48" cy="82" r="4" fill="var(--brand-gold)" />
						<path
							d="M61 48h22m-22 17h16m-16 17h21"
							stroke="white"
							strokeWidth="5"
							strokeLinecap="round"
						/>
					</g>
					<g transform="rotate(11 114 73)">
						<rect
							x="83"
							y="56"
							width="62"
							height="64"
							rx="28"
							fill="var(--brand-gold)"
						/>
						<path
							d="M85 48c-18-15-2-35 14-29 6-17 31-17 37 0 18-4 29 18 13 29l-4 9H87z"
							fill="white"
						/>
						<path
							d="M97 68q4 6 9 0m14 0q4 6 9 0"
							stroke="var(--ink)"
							strokeWidth="4"
							strokeLinecap="round"
						/>
					</g>
				</>
			) : (
				<>
					<g transform="rotate(-11 74 73)">
						<rect
							x="17"
							y="44"
							width="104"
							height="78"
							rx="37"
							fill="var(--brand-gold)"
						/>
						<path
							d="M27 41C10 29 20 10 37 13 40-3 65-5 72 10 88 0 109 17 98 33l-9 16-55 2z"
							fill="white"
						/>
						<path
							d="M43 64q6 8 13 0m19 0q6 8 13 0"
							stroke="var(--ink)"
							strokeWidth="5"
							strokeLinecap="round"
						/>
					</g>
					<g transform="rotate(11 132 65)">
						<rect
							x="96"
							y="40"
							width="72"
							height="48"
							rx="10"
							fill="var(--ink)"
						/>
						{variant === "archive" ? (
							<path
								d="m121 64 8 8 17-18"
								stroke="white"
								strokeWidth="5"
								strokeLinecap="round"
								strokeLinejoin="round"
							/>
						) : (
							<path
								d="M105 49l25 19a4 4 0 0 0 5 0l24-19"
								stroke="white"
								strokeWidth="4"
								strokeLinecap="round"
								strokeLinejoin="round"
							/>
						)}
					</g>
				</>
			)}
		</svg>
	);
}
