import { useEffect, useState } from "react";
import TopBar from "../../components/common/TopBar";
import TabBar from "../../components/common/TabBar";
import SearchBar from "../../components/common/SearchBar";
import FilterChip from "../../components/common/FilterChip";
import BoothCard from "../../components/booth/BoothCard";
import BottomNav from "../../components/common/BottomNav";
import { useLocation, useNavigate } from "react-router-dom";
import MapAccordion from "../../components/common/MapAccordion";
import FestivalBoothMap from "../../components/booth/map/FestivalBoothMap";
import { getBooths, getFestivalDay, postBoothClick, searchBooths } from "../../apis/booth";
import type { BoothResponse } from "../../apis/types/booth";


const FILTER_CHIPS = [
  { id: "all", label: "전체" },
  { id: "booth", label: "부스" },
  { id: "백양로", label: "백양로" },
  { id: "한글탑", label: "한글탑" },
  { id: "foodtruck", label: "푸드트럭" },
];

const DATE_TABS = [
  { id: "2", label: "5/27 송도" },
  { id: "3", label: "5/28 신촌" },
  { id: "4", label: "5/29 신촌" },
];

function BoothList() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const [booths, setBooths] = useState<BoothResponse[]>([]);
  const [mapMode, setMapMode] = useState(false);
  const location = useLocation();
  const initialActiveTab = location.state?.activeTab;
  const [activeTab, setActiveTab] = useState<string | null>(
    initialActiveTab ?? null
  );  
  const [showSearchArea, setShowSearchArea] = useState(true);
  

  const mapImage =
  !activeTab || activeTab === "2"
    ? undefined
    : activeFilter === "백양로"
      ? "/map/map-b.png"
      : activeFilter === "한글탑"
        ? "/map/map-h.png"
        : undefined;

  useEffect(() => {
  if (initialActiveTab) return;

  const fetchFestivalDay = async () => {
    try {
      const day = await getFestivalDay();
      setActiveTab(String(day));
    } catch (error) {
      console.error("축제 날짜 조회 실패", error);
      setActiveTab("2");
    }
  };

  fetchFestivalDay();
}, [initialActiveTab]);

useEffect(() => {
  let lastScrollY = window.scrollY;

  const handleScroll = () => {
    const currentScrollY = window.scrollY;

    useEffect(() => {
      let lastScrollY = window.scrollY;

      const handleScroll = () => {
        const currentScrollY = window.scrollY;
        const scrollDiff = currentScrollY - lastScrollY;

        if (Math.abs(scrollDiff) < 15) return;

        if (scrollDiff > 0 && currentScrollY > 80) {
          setShowSearchArea(false);
        }

        if (scrollDiff < 0) {
          setShowSearchArea(true);
        }

        lastScrollY = currentScrollY;
      };

      window.addEventListener("scroll", handleScroll);

      return () => {
        window.removeEventListener("scroll", handleScroll);
      };
    }, []);

    lastScrollY = currentScrollY;
  };

  window.addEventListener("scroll", handleScroll);

  return () => {
    window.removeEventListener("scroll", handleScroll);
  };
}, []);

  const navigate = useNavigate();

  const handleBoothClick = async (booth: BoothResponse) => {
  try {
    await postBoothClick(booth.id);
  } catch (error) {
    console.error("부스 클릭 로그 저장 실패", error);
  }

  navigate(`/booths/${booth.id}`, {
    state: {
      listBooth: booth,
      activeTab,
    },
  });
};

const visibleFilterChips =
  activeTab === "2"
    ? FILTER_CHIPS.filter(
        (chip) =>
          chip.id === "all" ||
          chip.id === "booth" ||
          chip.id === "foodtruck"
      )
    : FILTER_CHIPS.filter(
        (chip) => chip.id !== "booth"
      );

  function handleTabChange(tab: string) {
    setActiveTab(tab);
    setActiveFilter("all");
  }

  useEffect(() => {
    const fetchBooths = async () => {
      if (!activeTab) return;

      try {

        const sector =
          activeTab === "2"
            ? "송도"
            : activeFilter === "백양로" || activeFilter === "한글탑"
              ? activeFilter
              : undefined;

        if (searchQuery.trim()) {
        const data = await searchBooths(searchQuery.trim());

        const filteredData = data
        .filter((booth) => booth.date === Number(activeTab))
        .filter((booth) =>
          sector ? booth.sector === sector : true
        )
        .filter((booth) =>
          activeFilter === "all"
            ? true
            : booth.isFoodTruck === (activeFilter === "foodtruck")
        );
        setBooths(filteredData);
        return;
      }
              
        const data = await getBooths({
          date: Number(activeTab),
          sector,
          isFoodTruck:
            activeFilter === "all"
              ? undefined
              : activeFilter === "foodtruck",
          size: 100,
        });

        setBooths(data);
      } catch (error) {
        console.error("부스 목록 조회 실패", error);
      }
    };

    fetchBooths();
  }, [activeTab, activeFilter, searchQuery]);

  // 지도 이미지가 없는 상태(전체/송도)로 바뀌면 인라인 지도 모드 해제.
  useEffect(() => {
    if (mapMode && !mapImage) setMapMode(false);
  }, [mapMode, mapImage]);

  if (!activeTab) return null;

  return (
    <div className="min-h-dvh bg-white">
      <div className="sticky top-0 z-20 bg-white touch-pan-y">
        <TopBar title="부스" />
        <TabBar tabs={DATE_TABS} activeTab={activeTab} onTabChange={handleTabChange} />
        <div className="px-4 pt-4 flex flex-col gap-3 pb-2">

          {showSearchArea && (
            <>
              <SearchBar value={searchQuery} onChange={setSearchQuery} />
              <div className="flex gap-2">
                {visibleFilterChips.map((chip) => (
                  <FilterChip
                    key={chip.id}
                    label={chip.label}
                    selected={activeFilter === chip.id}
                    onClick={() => setActiveFilter(chip.id)}
                  />
                ))}
              </div>
            </>
          )}
          {!mapMode && (
            <MapAccordion
              title="부스 안내 지도"
              defaultOpen
              imageSrc={mapImage}
              onFindOnMap={mapImage ? () => setMapMode(true) : undefined}
            />
          )}
        </div>
        </div>
        
        {mapMode && mapImage ? (
        <FestivalBoothMap
          booths={booths}
          imageSrc={mapImage}
          onClose={() => setMapMode(false)}
          onBoothOpen={handleBoothClick}
        />
        ) : (
        <div className="flex-1 overflow-y-auto scrollbar-hide pb-[50px]">
        <div className="px-4 mt-2 pb-25">
          {booths.length === 0 ? (
            <div className="flex flex-col items-center pt-10">
              <img
                src="/character/no-result-character.svg"
                alt=""
                className="w-[148px] h-[150px]"
              />

              <p className="mt-4 text-heading-2 text-[#4A5568]">
                검색 결과가 없어요
              </p>

              <p className="mt-1 text-caption text-[#9CA3AF]">
                다른 키워드로 검색해보세요
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {booths.map((booth) => (
                <BoothCard
                  key={booth.id}
                  title={booth.name}
                  waiting={
                    booth.isReservable
                      ? `대기 ${booth.waitingCount}팀`
                      : undefined
                  }
                  department={booth.organization}
                  boothNumber={booth.location}
                  tags={booth.representativeMenus}
                  location={booth.sector}
                  imageUrl={booth.thumbnailUrl}
                  showArrow
                  onClick={() => handleBoothClick(booth)}
                />
              ))}
            </div>
          )}
        </div>
      </div>
        )}

      <BottomNav />
    </div>
  );
}

export default BoothList;
