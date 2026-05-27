import { useEffect, useState } from "react";

import BoothCard from "../../../components/booth/BoothCard";
import BottomNav from "../../../components/common/BottomNav";
import TopBar from "../../../components/common/TopBar";
import FilterChip from "../../../components/common/FilterChip";
import { useLocation, useNavigate } from "react-router-dom";
import TabBar from "../../../components/common/TabBar";
import SearchBar from "../../../components/common/SearchBar";
import { getFestivalDay, getReservableBooths, postBoothClick, searchBooths } from "../../../apis/booth";
import type { ReservableBoothResponse } from "../../../apis/types/booth";

type TabId = "2" | "3" | "4" | "reservation";

function AvailableBoothListPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const initialTab = location.state?.activeTab as TabId | undefined;
  const [searchtext, setSearchtext] = useState("");
  const [activeTab, setActiveTab] = useState<TabId | null>(null);
  const [showSearchArea, setShowSearchArea] = useState(true);

  const [selectedFilters, setSelectedFilters] = useState<Record<TabId, string>>({
    "2": "전체",
    "3": "전체",
    "4": "전체",
    "reservation": "전체",
  })

    useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
      return;
    }

    const fetchFestivalDay = async () => {
      try {
        const day = await getFestivalDay();
        setActiveTab(String(day) as TabId);
      } catch (error) {
        console.error("축제 날짜 조회 실패", error);
        setActiveTab("2");
      }
    };

    fetchFestivalDay();
  }, [initialTab]);

  const selectedFilter = activeTab ? selectedFilters[activeTab] : "전체";    const [reservableBooths, setReservableBooths] = useState<ReservableBoothResponse[]>([]);

  useEffect(() => {
    if (!activeTab) return;
    
    const fetchReservableBooths = async () => {
      try {
        if (searchtext.trim()) {
          const data = await searchBooths(searchtext.trim());

          const filteredData = data
            .filter((booth) => booth.isReservable)
            .filter((booth) => booth.date === Number(activeTab))
            .filter((booth) =>
              selectedFilter === "전체" ? true : booth.sector === selectedFilter
            );

          setReservableBooths(filteredData);
          return;
        }

        const data = await getReservableBooths();
        setReservableBooths(data);
      } catch (error) {
        console.error("예약 가능 부스 목록 조회 실패", error);
      }
    };

    fetchReservableBooths();
  }, [activeTab, selectedFilter, searchtext]);

  useEffect(() => {
  let lastScrollY = window.scrollY;

  const handleScroll = () => {
    const currentScrollY = window.scrollY;

    if (currentScrollY > lastScrollY && currentScrollY > 80) {
      setShowSearchArea(false);
    } else {
      setShowSearchArea(true);
    }

    lastScrollY = currentScrollY;
  };

  window.addEventListener("scroll", handleScroll);

  return () => window.removeEventListener("scroll", handleScroll);
}, []);

const filteredBooths = reservableBooths
  .filter((booth) =>
    activeTab === "reservation" ? true : booth.date === Number(activeTab)
  )
  .filter((booth) =>
    selectedFilter === "전체" ? true : booth.sector === selectedFilter
  );
   
  const tabs = [
    { id: "2", label: "5/27 송도" },
    { id: "3", label: "5/28 신촌" },
    { id: "4", label: "5/29 신촌" },
    { id: "reservation", label: "내 예약" },
  ];

  const filterMap: Record<TabId, string[]> = {
    "2": [],
    "3": ["전체", "백양로", "한글탑"],
    "4": ["전체", "백양로", "한글탑"],
    "reservation": ["전체", "대기중", "예약 취소", "입장 완료"],
  }

  const currentFilters = activeTab ? filterMap[activeTab] : [];  
  if (!activeTab) return null;  

  const handleBoothClick = async (
  booth: ReservableBoothResponse
) => {
  try {
    await postBoothClick(booth.id);
  } catch (error) {
    console.error("부스 클릭 로그 저장 실패", error);
  }

  navigate(`/booths/${booth.id}`, {
    state: {
      listBooth: booth,
    },
  });
};


  return (
    <div className="min-h-dvh bg-white">
      <div className="sticky top-0 z-20 bg-white touch-pan-y">
        <TopBar title="부스 예약" />
          <TabBar
            tabs={tabs}
            activeTab={activeTab}
            onTabChange={(tab) => {
              if (tab === "reservation") {
                navigate("/reservations/check");
                return;
              }

              setActiveTab(tab as TabId);
            }}
          />
      
      {activeTab !== "reservation" && (
        <div className="h-[4.125rem] bg-white px-[1rem] py-[1.25rem]">
          <p className="text-heading-2">예약 가능 부스</p>
        </div>
      )}

      {activeTab === "reservation" && (
        <div className="mb-[16px]"/>
      )}

      {showSearchArea && (
  <>
    {activeTab !== "reservation" && (
      <div className="px-[1rem] mb-[0.5rem]">
        <SearchBar
          value={searchtext}
          onChange={setSearchtext}
        />
      </div>
    )}

    {currentFilters.length > 0 && (
      <div className="flex gap-[0.5rem] px-[1rem] mb-[0.5rem] pb-2">
        {currentFilters.map((filter) => (
          <FilterChip
            key={filter}
            label={filter}
            selected={selectedFilter === filter}
            onClick={() =>
              setSelectedFilters((prev) => ({
                ...prev,
                [activeTab]: filter,
              }))
            }
          />
        ))}
      </div>
    )}
  </>
)}

      
      </div>

      <main className="flex-1 overflow-y-auto scrollbar-hide px-[16px] pb-[83px]">
         <div className="pb-6">
          {filteredBooths.length === 0 ? (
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
        <div className="mb-[1.25rem] flex flex-col gap-[0.75rem]">
          {[...filteredBooths]
                .sort((a, b) => a.location - b.location)
                .map((booth) => (
            <BoothCard
              key={booth.id}
              title={booth.name}
              waiting={activeTab === "reservation" ? undefined : `대기 ${booth.waitingCount}팀`}
              department={booth.organization}
              boothNumber={`${booth.location}`}
              tags={booth.representativeMenus}
              location={booth.sector}
              showArrow
              onClick={() => handleBoothClick(booth)}
            />
          ))}
        </div>
          )}
          

          {activeTab === "reservation" && (
          <div className="mb-[10px] px-[1rem] text-center">
            <p className="text-caption text-[#ACB1BA]">
              총 {filteredBooths.length}개의 예약이 있습니다
              <br/> 예약 수정·취소는 각 부스별로 확인해주세요
            </p>
          </div>
        )}
        </div>
      </main>

      <BottomNav />
    </div>
  );
}

export default AvailableBoothListPage;