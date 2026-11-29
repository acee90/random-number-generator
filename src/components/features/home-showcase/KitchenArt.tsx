// Decorative cut-paper shapes shared by the home and setup screens.
const orange = "var(--brand-orange, #ff650b)";
const gold = "var(--brand-gold, #ffbf00)";
const ink = "var(--ink)";
const white = "var(--card)";

function Spark({ x, y, size }: { x: number; y: number; size: number }) {
	return (
		<path
			transform={`translate(${x} ${y}) scale(${size / 24})`}
			fill={white}
			d="M12 0c1 8 4 11 12 12-8 1-11 4-12 12C11 16 8 13 0 12 8 11 11 8 12 0Z"
		/>
	);
}

function Tomato({ x, y }: { x: number; y: number }) {
	return (
		<g transform={`translate(${x} ${y})`}>
			<circle r="20" fill={orange} />
			<path d="m-3-12-9-7 10 2 3-8 3 8 9-1-8 7-2-4z" fill={ink} />
		</g>
	);
}

export function ServingChef() {
	return (
		<svg aria-hidden="true" focusable="false" viewBox="0 0 420 330">
			<Spark x={44} y={96} size={26} />
			<Spark x={363} y={37} size={16} />
			<g transform="rotate(-9 279 240)">
				<ellipse cx="286" cy="342" rx="134" ry="185" fill={gold} />
				<g fill={ink}>
					<path d="M213 217q15 11 32-2l6 9q-18 19-44 5z" />
					<path d="M273 214q16 11 32-2l6 9q-19 20-44 5z" />
				</g>
				<rect
					x="191"
					y="131"
					width="124"
					height="54"
					rx="22"
					fill="var(--paper)"
				/>
				<path
					d="M199 155c-29 1-52-14-53-36-1-21 14-36 34-39 1-27 22-48 48-48 20 0 37 9 47 25 13-9 30-11 46-4 24 10 35 35 28 59-8 29-40 44-77 46-29 2-50 1-73-3Z"
					fill={white}
				/>
				<path d="m179 276 60 42 58-41 27 58H168Z" fill={white} />
			</g>
			<g transform="rotate(-8 124 235)">
				<ellipse cx="137" cy="259" rx="48" ry="16" fill={gold} />
				<path d="M50 225c6 33 31 47 79 47s76-14 85-47Z" fill="var(--paper)" />
				<ellipse cx="132" cy="224" rx="85" ry="21" fill={white} />
				<path
					d="M73 222c0-23 24-39 52-39 27 0 51 16 54 39-28 8-78 9-106 0Z"
					fill={gold}
				/>
				<path d="M123 182c1-16 12-24 26-23-2 14-10 21-26 23Z" fill={ink} />
				<Tomato x={168} y={211} />
			</g>
		</svg>
	);
}

export function SetupArt({ solo }: { solo: boolean }) {
	return (
		<svg viewBox="0 0 320 268" aria-hidden="true" focusable="false">
			{solo ? (
				<g transform="rotate(-10 160 134)">
					<rect x="48" y="54" width="224" height="160" rx="40" fill={ink} />
					<rect x="61" y="62" width="198" height="134" rx="28" fill={white} />
					<g fill={gold}>
						<path d="M82 130c-15-17-3-46 20-46 10-11 31-9 40 1 20-1 33 16 30 34-2 19-22 33-42 29-16 9-37 1-48-18Z" />
						<circle cx="216" cy="154" r="23" />
					</g>
					<path d="M91 162q25-18 51 2l-4 9q-22-12-43 1z" fill={ink} />
					<Tomato x={204} y={102} />
					<g fill={ink}>
						<rect
							x="90"
							y="222"
							width="171"
							height="5"
							rx="3"
							transform="rotate(3 90 222)"
						/>
						<rect x="90" y="232" width="171" height="5" rx="3" />
					</g>
				</g>
			) : (
				<g transform="rotate(-6 165 155)">
					<g fill={white}>
						<path d="M96 115c-13-17 8-27 1-43 18 14-1 29 6 41Z" />
						<path d="M120 108c-9-12 6-18 2-31 14 11 0 22 4 30Z" />
					</g>
					<g transform="rotate(-12 177 106)">
						<path
							d="M125 92c17-18 50-29 71-27 3-9 22-9 24 2 20 5 34 14 45 28Z"
							fill={white}
						/>
						<rect x="119" y="90" width="154" height="8" rx="4" fill={ink} />
					</g>
					<path
						d="M50 159h40v14H50c-14 0-14-14 0-14Zm185 0h40c14 0 14 14 0 14h-40Z"
						fill={ink}
					/>
					<path
						d="M73 143h179v38c0 39-27 54-88 54-66 0-91-17-91-58Z"
						fill={gold}
					/>
					<ellipse cx="162" cy="144" rx="90" ry="22" fill={ink} />
					<ellipse cx="162" cy="145" rx="75" ry="13" fill={orange} />
					<path
						d="M155 149c-16-5-23-17-20-31 13 0 22 8 23 19 2-15 12-23 25-24 1 19-8 30-28 36Z"
						fill={white}
					/>
					<g fill={gold}>
						<circle cx="197" cy="141" r="7" />
						<circle cx="210" cy="146" r="4" />
					</g>
				</g>
			)}
		</svg>
	);
}
