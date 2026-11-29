import SiteHeader from "@/components/layout/SiteHeader";
import { lunchRoomLimits } from "@/lib/lunchRoom";
import CreateLunchRoom from "./CreateLunchRoom";
import { SetupArt } from "./home-showcase/KitchenArt";

export default function CreateLunchRoomPage({
	solo = false,
}: {
	solo?: boolean;
}) {
	return (
		<div className="random-lab setup-page">
			<SiteHeader active="lunch" />
			<main id="main-content" className="setup-main" data-solo={solo}>
				<div className="setup-illustration" aria-hidden="true">
					<SetupArt solo={solo} />
				</div>
				<div className="setup-fields">
					<CreateLunchRoom solo={solo} />
					<p className="setup-note">
						{solo
							? "이 브라우저에 최대 24시간 보관 · 닫았다가 열어도 이어서 이용"
							: `최대 ${lunchRoomLimits.maxParticipants}명 · 방과 기록은 24시간 뒤 삭제`}
					</p>
				</div>
			</main>
		</div>
	);
}
