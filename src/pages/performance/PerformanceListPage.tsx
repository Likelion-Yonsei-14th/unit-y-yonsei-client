import { useState, useEffect } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import BottomNav from "../../components/common/BottomNav";
import TopBar from "../../components/common/TopBar";
import PerformanceCard from "../../components/performance/PerformanceCard";
import ArtistCard from "../../components/performance/ArtistCard";
import MapAccordion from "../../components/common/MapAccordion";
import TabBar from "../../components/common/TabBar";
import { getCurrentPerformance, getPerformanceTimetable } from "../../apis/performance"; 
import type { Performance } from "../../apis/types/performance";

const DAY_TABS = [
  { id: "songdo", label: "5/27 송도" },
  { id: "sinchon1", label: "5/28 신촌" },
  { id: "sinchon2", label: "5/29 신촌" },
];

const LOCATION_TABS = [
  { id: "all", label: "전체" },
  { id: "nocheon", label: "노천극장" },
  { id: "dongmun", label: "동문광장" },
];

const MAP_IMAGES: Record<string, string | undefined> = {
  songdo: "/performance/map-songdo.svg",
  all: undefined,
  nocheon: "/performance/map-sinchon-nocheon.svg",
  dongmun: "/performance/map-sinchon-dongmun.svg",
};

function PerformanceListPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const activeDay = new URLSearchParams(location.search).get("day") || "songdo";
  const [activeLocation, setActiveLocation] = useState("all");

  const [performances, setPerformances] = useState<Performance[]>([]);
  const [livePerformance, setLivePerformance] = useState<Performance | null>(null);  const [isLoading, setIsLoading] = useState(true);

  const [isStudentOpen, setIsStudentOpen] = useState(true);
  const [isArtistOpen, setIsArtistOpen] = useState(true);


  useEffect(() => {
    const fetchPerformances = async () => {
      try {
        const [listResult, currentResult] = await Promise.all([
          getPerformanceTimetable(),
          getCurrentPerformance(),
        ]);

        const current = currentResult[0]?.performance ?? null;
        setLivePerformance(current);

        if (listResult) setPerformances(listResult);
      } catch (error) {
        console.error("데이터를 불러오지 못했습니다.", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchPerformances();
  }, []);

  const isSinchon = activeDay === "sinchon1" || activeDay === "sinchon2";
  const currentMap = isSinchon
    ? MAP_IMAGES[activeLocation]
    : MAP_IMAGES["songdo"];

  const handleDayChange = (id: string) => {
    navigate(`?day=${id}`, { replace: true });
    setActiveLocation("all"); // 날짜 바뀌면 장소 탭 초기화
  };

  const formatTime = (time: string) => {
    return time.slice(0, 5);
  };

  const filteredPerformances = performances.filter((perf) => {
    const matchDay =
      activeDay === "songdo" ? perf.performanceDate === 1 :
      activeDay === "sinchon1" ? perf.performanceDate === 2 :
      activeDay === "sinchon2" ? perf.performanceDate === 3 : true;

      const matchLocation =
        activeLocation === "all" ? true :
        activeLocation === "nocheon" ? perf.locationName === "노천극장" :
        activeLocation === "dongmun" ? perf.locationName === "동문광장" : true;

    return matchDay && matchLocation;
  });
  
  const studentPerformances = filteredPerformances.filter((perf) => perf.performanceCategory !== "ARTIST");
  const artistPerformances = filteredPerformances.filter((perf) => perf.performanceCategory === "ARTIST");

  if (isLoading) {
    return <div className="flex min-h-dvh items-center justify-center">로딩 중...</div>;
  }

  return (
    <div className="min-h-dvh bg-white">
      <div className="sticky top-0 z-20 bg-white">
        <TopBar title="공연" />
      </div>
      <TabBar
          tabs={DAY_TABS}
          activeTab={activeDay}
          onTabChange={handleDayChange}
        />
      <main className="flex-1 overflow-y-auto scrollbar-hide pb-[83px]">
        {/* 날짜 탭바 */}
        

        {/* 라이브 공연 섹션 */}
        {livePerformance && (
          <section className="bg-gradient-to-b from-[#7052FF] to-[#FF40A5] pb-[20px]">
            <div className="px-4">
              <p className="py-5 text-heading-2 text-white">
                현재 진행 중인 공연
              </p>
              <Link
                to={`/performance/${livePerformance.id}`}
                className="block active:opacity-70 transition-opacity"
              >
                {livePerformance.performanceCategory === "ARTIST" ? (

                  <ArtistCard
                    performanceId={livePerformance.id}
                    artistNameKor={livePerformance.performanceName}
                    artistNameEng={livePerformance.lineupName}
                    isLive={true}
                  />
                ) : (
                  <PerformanceCard
                  title={livePerformance.performanceName}
                  time={`${formatTime(livePerformance.startTime)} ~ ${formatTime(livePerformance.endTime)}`}
                  location={livePerformance.locationName}
                  tags={[livePerformance.hashtag1, livePerformance.hashtag2, livePerformance.hashtag3].filter(Boolean) as string[]} // null 값 제거
                  isLive={true}
                />
                )}
              </Link>
            </div>
          </section>
        )}

        <div className="self-stretch px-4 py-5 bg-white inline-flex justify-start items-center gap-28">
          <div className="justify-start text-heading-2">공연 타임테이블</div>
        </div>

        <div className="flex flex-col px-4">
          {/* 신촌일 때만 장소 탭 표시 */}
          {isSinchon && (
            <div className="flex gap-2 pb-4">
              {LOCATION_TABS.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveLocation(tab.id)}
                  className={`px-4 py-1.5 rounded-full text-body-2 transition-colors
              ${
                activeLocation === tab.id
                  ? "bg-[#1E53FF] text-white"
                  : "bg-[#EDEEF0] text-[#4A5568]"
              }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          )}
          <MapAccordion
            title="공연 안내 지도"
            imageSrc={currentMap}
          />
        </div>

        {/* 공연 리스트 섹션 */}
        <section className="flex flex-col pt-4 pb-10">
          
          {/* 🎓 학생 공연 그룹 */}
          {studentPerformances.length > 0 && (
            <div className="flex flex-col w-full">
              {/* 학생 공연 토글 헤더 */}
              <div className="flex items-center justify-between px-4 py-2 bg-white">
                <div className="text-heading-3 text-[#1F242C]">학생 공연</div>
                <button onClick={() => setIsStudentOpen(!isStudentOpen)} className="active:opacity-70">
                  <img
                    src="/svg/Chevron_Down.svg"
                    alt="toggle accordion"
                    width={24}
                    height={24}
                    className={`transform transition-transform ${isStudentOpen ? "rotate-180" : ""}`}
                  />
                </button>
              </div>
              
              {/* 학생 공연 리스트 본문 (isStudentOpen이 true일 때만 보임) */}
              {isStudentOpen && (
                <div className="flex flex-col px-4 pb-4">
                  {studentPerformances.map((perf) => {
                    const isLive = perf.performanceStatus === "ONGOING";
                    return (
                      <Link key={perf.id} to={`/performance/${perf.id}`} className="block active:opacity-70 transition-opacity">
                        <div
                          className={`flex w-full flex-col py-4 border-l-[4px] ${
                            isLive ? "bg-gradient-to-r from-[#F1EEFF] to-[#FFECF6]" : "border-[#868D9A] bg-white"
                          }`}
                          style={{
                            borderImage: isLive ? 'linear-gradient(180deg, #7052FF 0%, #FF40A5 100%) 1' : 'none',
                          }}
                        >
                          <div className="flex flex-col gap-[8px] pl-[12px] pr-4">
                            <p className="text-[#4A5568] text-caption">{formatTime(perf.startTime)}</p>
                            <PerformanceCard
                              title={perf.performanceName}
                              time={`${formatTime(perf.startTime)} ~ ${formatTime(perf.endTime)}`}
                              location={perf.locationName}
                              tags={[perf.hashtag1, perf.hashtag2, perf.hashtag3].filter(Boolean) as string[]}
                              isLive={isLive}
                            />
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* 🎤 아티스트 공연 그룹 */}
          {artistPerformances.length > 0 && (
            <div className="flex flex-col w-full bg-gradient-to-b from-[#FFF0F8]/50 to-white mt-2 border-t-1 border-[#EDEEF0]">
              {/* 아티스트 공연 토글 헤더 */}
              <div className="flex items-center justify-between px-4 py-2 border-b-1 border-[#EDEEF0]">
                <div className="text-heading-3 text-[#1F242C]">아티스트 공연</div>
                <button onClick={() => setIsArtistOpen(!isArtistOpen)} className="active:opacity-70">
                  <img
                    src="/svg/Chevron_Down.svg"
                    alt="toggle accordion"
                    width={24}
                    height={24}
                    className={`transform transition-transform ${isArtistOpen ? "rotate-180" : ""}`}
                  />
                </button>
              </div>
              
              {/* 아티스트 공연 리스트 본문 (isArtistOpen이 true일 때만 보임) */}
              {isArtistOpen && (
                <div className="flex flex-col px-4 gap-4 pb-6 pt-4">
                  {artistPerformances.map((perf) => {
                    const isLive = perf.performanceStatus === "ONGOING";
                    return (
                      <Link key={perf.id} to={`/performance/${perf.id}`} className="block active:opacity-70 transition-opacity">
                        <div className="flex flex-col gap-[8px]">
                          <p className="text-[#4A5568] text-caption">{formatTime(perf.startTime)}</p>
                          <ArtistCard
                            performanceId={perf.id} 
                            artistNameKor={perf.performanceName}
                            artistNameEng={perf.lineupName}
                            isLive={isLive}
                          />
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          )}

        </section>        
      </main>

      <BottomNav />
    </div>
  );
}

export default PerformanceListPage;
