import { ArrowRight, Dices, History, X } from "lucide-react";
import { useEffect, useState } from "react";
import SiteHeader from "@/components/layout/SiteHeader";
import { Button } from "@/components/ui/button";
import {
	type RecentLunchRoom,
	readRecentLunchRooms,
	removeRecentLunchRoom,
} from "@/lib/recentRooms";
import HomeHowItWorks from "./home-showcase/HomeHowItWorks";
import HomeRoomShowcase from "./home-showcase/HomeRoomShowcase";
import { ServingChef } from "./home-showcase/KitchenArt";
import "./lunch-home.css";

export default function LunchHome() {
	const [recentRooms, setRecentRooms] = useState<RecentLunchRoom[]>([]);
	useEffect(() => {
		setRecentRooms(readRecentLunchRooms());
	}, []);
	function dismissRoom(roomId: string) {
		removeRecentLunchRoom(roomId);
		setRecentRooms((current) =>
			current.filter((entry) => entry.roomId !== roomId),
		);
	}
	return (
		<div className="random-lab jeommechu-home">
			<SiteHeader active="lunch" homeCurrent />
			<main id="main-content">
				<section
					className="lunch-home-start"
					aria-labelledby="lunch-home-title"
				>
					<div className="lunch-home-intro">
						<h1 id="lunch-home-title">
							오늘 점심,
							<br />뭐 먹을까요?
						</h1>
						<p>먹고 싶은 메뉴를 모아 슬롯·룰렛으로 뽑아보세요.</p>
						<div className="lunch-home-actions">
							<Button asChild size="touch">
								<a className="lunch-home-create" href="/create">
									방 만들기
									<ArrowRight size={18} aria-hidden="true" />
								</a>
							</Button>
							<Button asChild variant="secondary" size="touch">
								<a className="lunch-home-solo" href="/solo">
									<Dices size={20} aria-hidden="true" />
									혼자 추첨하기
								</a>
							</Button>
						</div>
					</div>
					<div className="lunch-home-art">
						<ServingChef />
					</div>
				</section>
				{recentRooms.length > 0 && (
					<section className="lunch-home-recent" aria-label="최근 추첨방">
						<div className="lunch-home-recent-head">
							<h2>
								<History size={16} aria-hidden="true" /> 최근 추첨방
							</h2>
						</div>
						<ul className="lunch-home-recent-list">
							{recentRooms.map((room) => (
								<li key={room.roomId}>
									<Button
										asChild
										variant="outline"
										size="default"
										className="lunch-home-recent-link"
									>
										<a href={`/lunch-room/${room.roomId}`}>
											<span className="lunch-home-recent-meta">
												<strong>{room.title}</strong>
												<small>
													{room.role === "host" ? "방장" : "참여자"}
												</small>
											</span>
											<ArrowRight size={16} aria-hidden="true" />
										</a>
									</Button>
									<Button
										type="button"
										variant="ghost"
										size="icon"
										className="lunch-home-recent-dismiss"
										aria-label={`${room.title} 최근 목록에서 숨기기`}
										onClick={() => dismissRoom(room.roomId)}
									>
										<X size={16} aria-hidden="true" />
									</Button>
								</li>
							))}
						</ul>
					</section>
				)}
				<HomeHowItWorks />
				<HomeRoomShowcase />
			</main>
			<footer className="lunch-home-footer">
				<span>jeommechu.dev</span>
				<span>점심 메뉴 슬롯·룰렛 · 실시간 채팅</span>
			</footer>
		</div>
	);
}
