import { Link, useNavigate } from "react-router-dom";
import BottomNav from "../components/common/BottomNav";
import BoothCard from "../components/booth/BoothCard";
import PerformanceCard from "../components/performance/PerformanceCard";
import HomeBanner from "../components/HomeBanner";
import { useEffect, useState } from "react";
import { getPopularBooths } from "../apis/home";
import type { PopularBooth } from "../apis/types/home";
import ArtistCard from "../components/performance/ArtistCard";
import { getCurrentPerformance as getLivePerformance } from "../apis/performance";

/**
 * ARTIST 라이브 카드 배경 이미지 — performanceName → 자산 경로.
 * `/performance/artist/*` 는 공연 페이지(PerformanceListPage)가 이미 쓰고 있는
 * 정적 자산을 그대로 재활용한다(파일 추가 0). 매핑은 백엔드의 라이브 응답
 * performanceName 과 매칭. 이름이 매핑에 없으면 ArtistCard 의 onError 폴백.
 */
const ARTIST_IMAGE_BY_NAME: Record<string, string> = {
  신인류: "/performance/artist/shin-in-ryu.png",
  드래곤포니: "/performance/artist/dragon-pony.png",
  윤마치: "/performance/artist/mrch.png",
  터치드: "/performance/artist/touched.png",
  실리카겔: "/performance/artist/silicagel.png",
  YB: "/performance/artist/yb.png",
  민수: "/performance/artist/minsoo.png",
  오존: "/performance/artist/o3ohn.png",
  리도어: "/performance/artist/redoor.png",
  "데이먼스 이어": "/performance/artist/damons-year.png",
  카더가든: "/performance/artist/car-the-garden.png",
  넬: "/performance/artist/nell.png",
};

function Home() {
    const navigate = useNavigate();
    const [popularBooths, setPopularBooths] = useState<PopularBooth[]>([]);
    const [livePerformances, setLivePerformances] = useState<any[]>([]);
    const [currentLiveIndex, setCurrentLiveIndex] = useState(0);
    const [startX, setStartX] = useState(0);

      const formatTime = (time: string) => {
    return time.slice(0, 5);
  };
    
    useEffect(() => {

      getPopularBooths()
    .then((data) => {
      if (data.success) {
        setPopularBooths(data.data);
      }
    })
    .catch((error) => {
      console.error("인기 부스 조회 실패:", error);
    });
  }, []);

  useEffect(() => {
  async function fetchLivePerformances() {
    try {
      const data = await getLivePerformance(); // performance.ts의 live-stages API
      const performances = data.map(item => item.performance); // LivePerformance[] -> Performance[]
      setLivePerformances(performances);
    } catch (err) {
      console.error('Failed to fetch live performances', err);
      setLivePerformances([]);
    }
  }

  fetchLivePerformances();
}, []);

  const sectorPrefixMap: Record<string, string> = {
  백양로: "B",
  한글탑: "H",
};

useEffect(() => {
  if (livePerformances.length <= 1) return;

  const interval = setInterval(() => {
    setCurrentLiveIndex((prev) =>
      prev === livePerformances.length - 1 ? 0 : prev + 1
    );
  }, 3000);

  return () => clearInterval(interval);
}, [livePerformances.length]);

const movePrevLive = () => {
  setCurrentLiveIndex((prev) =>
    prev === 0 ? livePerformances.length - 1 : prev - 1
  );
};

const moveNextLive = () => {
  setCurrentLiveIndex((prev) =>
    prev === livePerformances.length - 1 ? 0 : prev + 1
  );
};

const handleLiveTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
  setStartX(e.touches[0].clientX);
};

const handleLiveTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
  const endX = e.changedTouches[0].clientX;
  const diff = startX - endX;

  if (diff > 50) moveNextLive();
  if (diff < -50) movePrevLive();
};

  return (
    <div className="min-h-dvh bg-white bg-gray-50">
        <div className="flex-1 overflow-y-auto scrollbar-hide pb-[83px]">
            <HomeBanner/>
            <div className="space-y-[1.5rem]">

                <section className="px-4 mb-[2.25rem]">
                <div className="flex justify-between items-center mb-5 mt-5">
                    <p className="text-heading-2 mt-[0.62rem]">현재 진행 중인 공연</p>
                    <button className="flex items-center gap-[0.62rem] text-[#1E53FF] text-body-1 mt-[0.62rem]">
                        <Link to="/performance">더보기</Link>
                        <img src="/home/addition-arrow.svg" alt="" className="w-[0.5rem] h-[0.5rem]"/>
                    </button>
                </div>

                 {livePerformances.length > 0 ? (
                  <div
                    className="overflow-hidden"
                    onTouchStart={handleLiveTouchStart}
                    onTouchEnd={handleLiveTouchEnd}
                  >
                    <div
                      className="flex transition-transform duration-300"
                      style={{
                        transform: `translateX(-${currentLiveIndex * 100}%)`,
                      }}
                    >
                      {livePerformances.map((performance) => {

                        return (
                          <div key={performance.id} className="w-full shrink-0">
                            {performance.performanceCategory === "ARTIST" ? (
                              <ArtistCard
                                performanceId={performance.id}
                                artistNameKor={performance.performanceName}
                                artistNameEng=""
                                imageUrl={ARTIST_IMAGE_BY_NAME[performance.performanceName]}
                                isLive
                              />
                            ) : (
                              <PerformanceCard
                                title={performance.performanceName}
                                time={`${formatTime(performance.startTime)} ~ ${formatTime(performance.endTime)}`}
                                location={performance.locationName}
                                tags={[
                                  performance.hashtag1,
                                  performance.hashtag2,
                                  performance.hashtag3,
                                ].filter(Boolean) as string[]}
                                isLive
                              />
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <div className="flex w-full h-[96px] overflow-hidden rounded-[14px] bg-white shadow-[0_1px_4px_rgba(0,0,0,0.08)]">
                    <div className="flex w-[80px] shrink-0 items-center justify-center bg-[#F1EEFF]">
                      <img
                        src="/performance/jellyu-pose-5.svg"
                        alt=""
                        className="h-[90px] w-[70px] object-contain"
                      />
                    </div>

                    <div className="flex flex-1 flex-col justify-center px-[20px]">
                      <p className="text-body-1">지금은 진행 중인 공연이 없어요</p>
                      <p className="mt-[4px] text-caption text-[#4A5568]">
                        조만간 멋진 공연들이 찾아올 예정이니 기다려 주세요!
                      </p>
                    </div>
                  </div>
                )}
                </section>

                <div className="h-[0.75rem] bg-[#EDEEF0]" />

                <section className="px-4">
                <div className="flex justify-between items-center">
                    <p className="text-heading-2">인기 부스</p>
                    <button className="flex items-center gap-[0.62rem] text-[#1E53FF] text-body-1">
                        <Link to="/booth">더보기</Link>
                        <img src="/home/addition-arrow.svg" alt="" className="w-[0.5rem] h-[0.5rem]"/>
                    </button>
                </div>
                <p className="text-caption text-[#4A5568] mt-[4px] mb-[20px]">부스별 조회수 기준</p>

                <div className="flex flex-col gap-[0.75rem] mb-[2.25rem]">
                    {popularBooths.slice(0, 3).map((booth) => (
                    <BoothCard
                        key={booth.boothId}
                        title={booth.name}
                        waiting={
                                booth.isReservable
                                    ? `대기 ${booth.waitingCount}팀`
                                    : undefined
                                }
                        department={booth.organization}
                        location={booth.sector}
                        boothNumber={
                          booth.location
                            ? `${sectorPrefixMap[booth.sector] ?? ""}-${booth.location}`
                            : null
                        }
                        tags={booth.representativeMenus}
                        rank={booth.rank}
                        imageUrl={booth.thumbnailUrl}
                        onClick={() => navigate(`/booths/${booth.boothId}`)}
                    />
                    ))}
                </div>
                </section>

            </div>
        </div>

      <BottomNav/>

    </div>
  );
}

export default Home;