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

  return (
    <div className="flex flex-col h-screen bg-gray-50">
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
                <div className="rounded-[0.88rem] bg-white p-5 text-body-2 text-[#8A8F9C]">
                    현재 진행 중인 공연이 없습니다.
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
                    {popularBooths.map((booth) => (
                    <BoothCard
                        key={booth.boothId}
                        title={booth.name}
                        waiting={
                                booth.isReservable
                                    ? `대기 ${booth.waitingCount}팀`
                                    : undefined
                                }
                        department={booth.organization}
                        boothNumber={`B-${booth.location}`}
                        tags={booth.representativeMenus}
                        rank={booth.rank}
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