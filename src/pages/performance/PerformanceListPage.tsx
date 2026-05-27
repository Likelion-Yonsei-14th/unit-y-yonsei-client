import { useState, useEffect } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import BottomNav from "../../components/common/BottomNav";
import TopBar from "../../components/common/TopBar";
import PerformanceCard from "../../components/performance/PerformanceCard";
import MapAccordion from "../../components/common/MapAccordion";
import TabBar from "../../components/common/TabBar";
import { getPerformanceImages, getPerformanceTimetable } from "../../apis/performance"; 
import type { Performance } from "../../apis/types/performance";
import ArtistCard from "../../components/performance/ArtistCard";

type MockArtist = {
  id: number;
  performanceName: string;
  lineupName: string;
  imageUrl: string;
};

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

const MOCK_ARTISTS: Record<string, MockArtist[]> = {
  "sinchon1": [
    {
      id: 1001,
      performanceName: "신인류",
      lineupName: "Shin In Ryu",
      imageUrl: "/performance/artist/shin-in-ryu.png",
    },
    {
      id: 1002,
      performanceName: "드래곤포니",
      lineupName: "Dragon Pony",
      imageUrl: "/performance/artist/dragon-pony.png",
    },
    {
      id: 1003,
      performanceName: "윤마치",
      lineupName: "MRCH",
      imageUrl: "/performance/artist/mrch.png",
    },
    {
      id: 1004,
      performanceName: "터치드",
      lineupName: "Touched",
      imageUrl: "/performance/artist/touched.png",
    },
    {
      id: 1005,
      performanceName: "실리카겔",
      lineupName: "Silica Gel",
      imageUrl: "/performance/artist/silicagel.png",
    },
    {
      id: 1006,
      performanceName: "YB",
      lineupName: "YB",
      imageUrl: "/performance/artist/yb.png",
    },
  ],

  "sinchon2": [
    {
      id: 2001,
      performanceName: "민수",
      lineupName: "MINSOO",
      imageUrl: "/performance/artist/minsoo.png",
    },
    {
      id: 2002,
      performanceName: "오존",
      lineupName: "O3ohn",
      imageUrl: "/performance/artist/o3ohn.png",
    },
    {
      id: 2003,
      performanceName: "리도어",
      lineupName: "Redoor",
      imageUrl: "/performance/artist/redoor.png",
    },
    {
      id: 2004,
      performanceName: "데이먼스 이어",
      lineupName: "DAMONS YEAR",
      imageUrl: "/performance/artist/damons-year.png",
    },
    {
      id: 2005,
      performanceName: "카더가든",
      lineupName: "Car, the Garden",
      imageUrl: "/performance/artist/car-the-garden.png",
    },
    {
      id: 2006,
      performanceName: "넬",
      lineupName: "NELL",
      imageUrl: "/performance/artist/nell.png",
    },
  ],
};

function PerformanceListPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const activeDay = new URLSearchParams(location.search).get("day") || "songdo";
  const [activeLocation, setActiveLocation] = useState("all");

  const [performances, setPerformances] = useState<Performance[]>([]);
  const [livePerformance, setLivePerformance] = useState<Performance | null>(null);  
  const [isLoading, setIsLoading] = useState(true);
  const [performanceImageMap, setPerformanceImageMap] = useState<Record<number, string>>({});

  const [isStudentOpen, setIsStudentOpen] = useState(true);
  const [isArtistOpen, setIsArtistOpen] = useState(true);


  useEffect(() => {
    const fetchPerformances = async () => {
      try {
        const listResult = await getPerformanceTimetable();

          if (listResult) {
            setPerformances(listResult);

            const ongoingPerformance =
              listResult.find((perf) => perf.performanceStatus === "ONGOING") ?? null;

            setLivePerformance(ongoingPerformance);

            const imageResults = await Promise.all(
              listResult.map(async (performance) => {
                try {
                  const images = await getPerformanceImages(performance.id);
                  const firstImage = images?.[0]?.imageUrl;

                  return {
                    id: performance.id,
                    imageUrl: firstImage,
                  };
                } catch {
                  return {
                    id: performance.id,
                    imageUrl: null,
                  };
                }
              })
            );

            const imageMap = imageResults.reduce<Record<number, string>>((acc, item) => {
              if (item.imageUrl) {
                acc[item.id] = item.imageUrl;
              }
              return acc;
            }, {});

            setPerformanceImageMap(imageMap);
          }

        if (listResult) {
            setPerformances(listResult);

            Promise.all(
            listResult.map(async (performance) => {
              try {
                const images = await getPerformanceImages(performance.id);
                const firstImage = images?.[0]?.imageUrl;

                return {
                  id: performance.id,
                  imageUrl: firstImage,
                };
              } catch {
                return {
                  id: performance.id,
                  imageUrl: null,
                };
              }
            })
          ).then((imageResults) => {
            const imageMap = imageResults.reduce<Record<number, string>>(
              (acc, item) => {
                if (item.imageUrl) {
                  acc[item.id] = item.imageUrl;
                }
                return acc;
              },
              {}
            );

            setPerformanceImageMap(imageMap);
          });
          }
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
      activeDay === "songdo" ? perf.performanceDate === 2 :
      activeDay === "sinchon1" ? perf.performanceDate === 3 :
      activeDay === "sinchon2" ? perf.performanceDate === 4 : true;

      const matchLocation =
        activeDay === "songdo"
          ? perf.locationName === "언기도 앞"
          : activeLocation === "all"
            ? perf.locationName === "노천극장" || perf.locationName === "동문광장"
            : activeLocation === "nocheon"
              ? perf.locationName === "노천극장"
              : activeLocation === "dongmun"
                ? perf.locationName === "동문광장"
                : true;

    return matchDay && matchLocation;
  });
  
  const studentPerformances = filteredPerformances.filter((perf) => perf.performanceCategory !== "ARTIST");
  const artistPerformances =
  MOCK_ARTISTS[activeDay as keyof typeof MOCK_ARTISTS] ?? [];

  if (isLoading) {
    return <div className="flex min-h-dvh items-center justify-center">로딩 중...</div>;
  }

  const currentArtist = livePerformance
  ? Object.values(MOCK_ARTISTS)
      .flat()
      .find(
        (artist) => artist.performanceName === livePerformance.performanceName
      )
  : null;

  return (
    <div className="min-h-dvh bg-white">
      <div className="sticky top-0 z-20 bg-white touch-pan-y">
        <TopBar title="공연" />
      </div>
      <TabBar
          tabs={DAY_TABS}
          activeTab={activeDay}
          onTabChange={handleDayChange}
        />
      <main className="flex-1 overflow-y-auto no-scrollbar pb-[83px]">
        {/* 날짜 탭바 */}
        

        {/* 라이브 공연 섹션 */}
        <section className="bg-gradient-to-b from-[#7052FF] to-[#FF40A5] pb-[20px]">
          <div className="px-4">
            <p className="py-5 text-heading-2 text-white">
              현재 진행 중인 공연
            </p>

            {livePerformance ? (
              livePerformance.performanceCategory === "ARTIST" ? (
                <div className="pointer-events-none">
                  <ArtistCard
                    performanceId={currentArtist?.id ?? 0}
                    artistNameKor={
                      currentArtist?.performanceName ?? livePerformance.performanceName
                    }
                    artistNameEng={currentArtist?.lineupName ?? ""}
                    imageUrl={
                      currentArtist?.imageUrl ?? "/character/no-result-character.svg"
                    }
                    isLive={true}
                  />
                </div>
              ) : (
                <Link
                  to={`/performance/${livePerformance.id}`}
                  className="block active:opacity-70 transition-opacity"
                >
                  <PerformanceCard
                    title={livePerformance.performanceName}
                    time={`${formatTime(livePerformance.startTime)} ~ ${formatTime(
                      livePerformance.endTime
                    )}`}
                    location={livePerformance.locationName}
                    tags={[
                      livePerformance.hashtag1,
                      livePerformance.hashtag2,
                      livePerformance.hashtag3,
                    ].filter(Boolean) as string[]}
                    isLive={true}
                    imageUrl={performanceImageMap[livePerformance.id] || null}
                  />
                </Link>
              )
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
            </div>
          </section>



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
                <div className="text-heading-3 text-[#1F242C] h-[40px] items-center flex">학생 공연</div>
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
                            isLive 
                            ? "bg-gradient-to-r from-[#F1EEFF] to-[#FFECF6] border-transparent"
                            : "border-[#868D9A] bg-white"
                          }`}
                          style={{
                            borderImage: isLive ? 'linear-gradient(180deg, #7052FF 0%, #FF40A5 100%) 1' : 'none',
                          }}
                        >
                          <div className="flex flex-col pl-[12px] pr-4">
                            <PerformanceCard
                              title={perf.performanceName}
                              time={`${formatTime(perf.startTime)} ~ ${formatTime(perf.endTime)}`}
                              location={perf.locationName}
                              tags={[perf.hashtag1, perf.hashtag2, perf.hashtag3].filter(Boolean) as string[]}
                              isLive={isLive}
                              imageUrl={performanceImageMap[perf.id] || null}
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
            {isSinchon && activeLocation !== "dongmun" && artistPerformances.length > 0 && (            <div className="flex flex-col w-full mt-2">
              {/* 아티스트 공연 토글 헤더 */}
              <div className="flex items-center justify-between px-4 py-2">
                <div className="text-heading-3 text-[#1F242C] h-[40px] items-center flex">아티스트 공연</div>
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
                <div className="flex flex-col px-4 pb-4">
                  {artistPerformances.map((artist) => {
                    const isLive =
                      livePerformance?.performanceCategory === "ARTIST" &&
                      livePerformance.performanceName === artist.performanceName;
                    return (
                        
                        <div
                          className={`flex w-full flex-col py-2 border-l-[4px] ${
                            isLive 
                              ? "bg-gradient-to-r from-[#F1EEFF] to-[#FFECF6] border-transparent" 
                              : "bg-white border-[#868D9A]"
                          }`}
                          style={{
                            borderImage: isLive ? 'linear-gradient(180deg, #7052FF 0%, #FF40A5 100%) 1' : 'none',
                          }}
                        >
                          {/* 내부 여백 및 텍스트/카드 배치 레이아웃 */}
                          <div className="flex flex-col pl-[12px] pr-4">
                            
                            {/* 이전에 설계한 아티스트 전용 카드 컴포넌트 연결 */}
                            <ArtistCard
                              performanceId={artist.id}
                              artistNameKor={artist.performanceName}
                              artistNameEng={artist.lineupName}
                              imageUrl={artist.imageUrl}
                              isLive={isLive}
                            />
                          </div>
                        </div>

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
