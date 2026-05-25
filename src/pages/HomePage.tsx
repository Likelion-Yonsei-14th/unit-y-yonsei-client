import { Link, useNavigate } from "react-router-dom";
import BottomNav from "../components/common/BottomNav";
import BoothCard from "../components/booth/BoothCard";
import PerformanceCard from "../components/performance/PerformanceCard";
import HomeBanner from "../components/HomeBanner";
import { useEffect, useState } from "react";
import { getCurrentPerformance, getPopularBooths } from "../apis/home";
import type { CurrentPerformance, PopularBooth } from "../apis/types/home";

function Home() {
    const navigate = useNavigate();
    const [popularBooths, setPopularBooths] = useState<PopularBooth[]>([]);
    const [currentPerformance, setCurrentPerformance] =
    useState<CurrentPerformance | null>(null);

    useEffect(() => {
    getCurrentPerformance()
      .then((data) => {
        if (data.success) {
          setCurrentPerformance(data.data);
        }
      })
      .catch((error) => {
        console.error("현재 공연 조회 실패:", error);
      });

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

  const sectorPrefixMap: Record<string, string> = {
  백양로: "B",
  한글탑: "H",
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

                 {currentPerformance ? (
                <PerformanceCard
                    title={currentPerformance.performanceName}
                    time={`${currentPerformance.startTime} ~ ${currentPerformance.endTime}`}
                    location={currentPerformance.locationName}
                    tags={[
                    currentPerformance.hashtag1,
                    currentPerformance.hashtag2,
                    currentPerformance.hashtag3,
                    ]}
                    isLive
                />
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
                    <p className="text-body-1">
                      지금은 진행 중인 공연이 없어요
                    </p>
                    <p className="mt-[4px] text-caption text-[#4A5568]">
                      조만간 멋진 공연들이 찾아올 예정이니 기다려 주세요!
                    </p>
                  </div>
                </div>
              )}
                </section>

                <div className="h-[0.75rem] bg-[#EDEEF0]" />

                <section className="px-4">
                <div className="flex justify-between items-center mb-5">
                    <h2 className="text-heading-2">인기 부스</h2>
                    <button className="flex items-center gap-[0.62rem] text-[#1E53FF] text-body-1">
                        <Link to="/booth">더보기</Link>
                        <img src="/home/addition-arrow.svg" alt="" className="w-[0.5rem] h-[0.5rem]"/>
                    </button>
                </div>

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