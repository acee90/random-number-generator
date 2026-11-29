import type { ReactNode } from "react";
import chefMark from "../../../public/favicon.svg?inline";
import { cn } from "@/lib/utils";
import "./site-header.css";

type Tool = "number" | "lotto" | "pension";

interface SiteHeaderProps {
	children?: ReactNode;
	className?: string;
	active?: "lunch" | Tool;
	homeCurrent?: boolean;
	onToolChange?: (mode: Tool) => void;
	toolsDisabled?: boolean;
}

export default function SiteHeader({
	children,
	className,
	homeCurrent,
}: SiteHeaderProps) {
	return (
		<header className={cn("site-header", className)}>
			<a
				className="site-header-brand"
				href="/"
				aria-label="점메추 홈"
				aria-current={homeCurrent ? "page" : undefined}
			>
				<span
					className="site-header-symbol"
					aria-hidden="true"
					style={{ backgroundImage: `url("${chefMark}")` }}
				/>
				<span className="site-header-wordmark">
					점메추<span className="site-header-period">.</span>
				</span>
			</a>
			{children}
		</header>
	);
}
