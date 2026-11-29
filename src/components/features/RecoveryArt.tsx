import "./route-recovery.css";

export default function RecoveryArt() {
	return (
		<svg
			className="recovery-illustration"
			aria-hidden="true"
			focusable="false"
			viewBox="0 0 240 216"
		>
			<rect
				x="9"
				y="5"
				width="222"
				height="206"
				rx="48"
				fill="var(--brand-orange)"
			/>
			<path
				d="M45 211c5-60 33-99 81-99 52 0 82 39 87 88-8 7-19 11-34 11z"
				fill="var(--brand-gold)"
			/>
			<g transform="rotate(-12 120 96)">
				<rect
					x="77"
					y="80"
					width="97"
					height="58"
					rx="22"
					fill="var(--paper)"
				/>
				<path
					d="M83 113c-23 0-34-13-34-29 0-15 11-29 30-30 6-17 19-25 35-25 15 0 27 6 34 18 21-8 42 5 45 26 3 22-15 36-32 37z"
					fill="var(--card)"
				/>
			</g>
			<g fill="var(--ink)">
				<ellipse cx="116" cy="166" rx="6" ry="11" />
				<ellipse cx="151" cy="160" rx="6" ry="11" />
			</g>
		</svg>
	);
}
