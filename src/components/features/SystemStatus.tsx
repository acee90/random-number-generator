import { CheckCircle, Database, XCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { getSystemStatus } from "@/services/randomApi";
import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from "@/components/ui/tooltip";

interface SystemStatusData {
	timestamp: number;
	kv: {
		status: "connected" | "error" | "unavailable";
		error: string | null;
	};
	pool: {
		exists: boolean;
		remaining: number;
		source: string | null;
		ageMinutes: number | null;
	};
}

const POOL_MAX = 1000;

export default function SystemStatusBar() {
	const [status, setStatus] = useState<SystemStatusData | null>(null);

	useEffect(() => {
		const fetchStatus = async () => {
			try {
				const data = await getSystemStatus();
				setStatus(data);
			} catch {
				// 실패 시 무시
			}
		};

		fetchStatus();
		const interval = setInterval(fetchStatus, 30000); // 30초마다 갱신
		return () => clearInterval(interval);
	}, []);

	if (!status) return null;

	const poolPercent = status.pool.exists
		? Math.round((status.pool.remaining / POOL_MAX) * 100)
		: 0;

	const getPoolColor = () => {
		if (poolPercent > 50) return "bg-foreground";
		if (poolPercent > 20) return "bg-primary";
		return "bg-destructive";
	};

	return (
		<TooltipProvider>
			<div className="min-h-8 px-4 py-2 flex flex-wrap items-center justify-end gap-x-4 gap-y-2 rounded-lg bg-card text-xs text-muted-foreground">
				{/* KV 상태 */}
				<div className="flex items-center gap-1.5">
					<Database className="w-3 h-3" aria-hidden="true" />
					<span>KV</span>
					{status.kv.status === "connected" ? (
						<CheckCircle
							className="w-3 h-3 text-foreground"
							role="img"
							aria-label="연결됨"
						/>
					) : (
						<XCircle
							className="w-3 h-3 text-destructive"
							role="img"
							aria-label="연결할 수 없음"
						/>
					)}
				</div>

				{/* Pool 게이지 */}
				<Tooltip>
					<TooltipTrigger asChild>
						<Button
							type="button"
							variant="ghost"
							size="sm"
							className="min-h-11"
						>
							<span>Pool</span>
							<span className="w-16 h-2 bg-muted rounded-full overflow-hidden">
								<span
									className={`block h-full motion-safe:transition-[width] ${getPoolColor()}`}
									style={{ width: `${poolPercent}%` }}
								/>
							</span>
							<span className="w-8 text-right">{poolPercent}%</span>
						</Button>
					</TooltipTrigger>
					<TooltipContent side="top">
						<p>
							남은 시드: {status.pool.remaining.toLocaleString()} /{" "}
							{POOL_MAX.toLocaleString()}
						</p>
					</TooltipContent>
				</Tooltip>
			</div>
		</TooltipProvider>
	);
}
