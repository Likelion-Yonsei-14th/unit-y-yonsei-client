import { useEffect, useState } from "react";

import BoothCard, { type WaitingStatus } from "../../../components/booth/BoothCard";
import BottomNav from "../../../components/common/BottomNav";
import TopBar from "../../../components/common/TopBar";
import FilterChip from "../../../components/common/FilterChip";
import { useLocation, useNavigate } from "react-router-dom";
import TabBar from "../../../components/common/TabBar";
import SearchBar from "../../../components/common/SearchBar";
import { getReservableBooths } from "../../../apis/booth";
import type { ReservableBoothResponse } from "../../../apis/types/booth";

type Booth = {
  title: string;
  location: string;
  waiting: string;
  waitingStatus: WaitingStatus;
  department: string;
  boothNumber: string;
  tags: string[];
};

function AvailableBoothListPage() {
  const navigate = useNavigate();
  const [searchtext, setSearchtext] = useState("");
  const location = useLocation();
  const [activeTab, setActiveTab] = useState<TabId>(
  location.state?.activeTab ?? "2"
);

  const [selectedFilters, setSelectedFilters] = useState<Record<TabId, string>>({
    "2": "전체",
    "3": "전체",
    "4": "전체",
    "reservation": "전체",
  })

  const selectedFilter = selectedFilters[activeTab];
    const [reservableBooths, setReservableBooths] = useState<ReservableBoothResponse[]>([]);

useEffect(() => {
  const fetchReservableBooths = async () => {
    try {
      const data = await getReservableBooths();
      setReservableBooths(data);
    } catch (error) {
      console.error(error);
    }
  };

  fetchReservableBooths();
}, []);

const filteredBooths = reservableBooths
  .filter((booth) =>
    activeTab === "reservation" ? true : booth.date === Number(activeTab)
  )
  .filter((booth) =>
    selectedFilter === "전체" ? true : booth.sector === selectedFilter
  )
  .filter((booth) =>
    booth.name.toLowerCase().includes(searchtext.toLowerCase())
  );
   
        
  type TabId = "2" | "3" | "4" | "reservation";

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

  const currentFilters = filterMap[activeTab];
  


  return (
    <div className="flex h-screen flex-col bg-white">
      <TopBar title="부스 예약" />

      <div>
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
        </div>
      
      {activeTab !== "reservation" && (
        <div className="h-[4.125rem] bg-white px-[1rem] py-[1.25rem]">
          <p className="text-heading-2">예약 가능 부스</p>
        </div>
      )}

      {activeTab === "reservation" && (
        <div className="mb-[16px]"/>
      )}
      
    {currentFilters.length > 0 && (
      <div className="flex gap-[0.5rem] px-[1rem] mb-[1rem]">
        {currentFilters.map((filter) => (
          <FilterChip
            key={filter}
            label={filter}
            selected={selectedFilter === filter}
            onClick={() => setSelectedFilters((prev) => ({ ...prev, [activeTab]: filter }))}
          />
        ))}
      </div>
    )}

      {activeTab !== "reservation" && (
      <div className="px-[1rem] mb-[1rem]">
        <SearchBar
          value={searchtext}
          onChange={setSearchtext}
          />
      </div>
      )}

      <main className="flex-1 overflow-y-auto scrollbar-hide px-[1rem]">
        <div className="mb-[1.25rem] flex flex-col gap-[0.75rem]">
          {filteredBooths.map((booth) => (
            <BoothCard
              key={booth.id}
              title={booth.name}
              waiting={activeTab === "reservation" ? undefined : `대기 ${booth.waitingCount}팀`}
              department={booth.organization}
              boothNumber={`${booth.location}`}
              tags={booth.representativeMenus}
              location={booth.sector}
              showArrow
              onClick={() =>
                navigate(`/booths/${booth.id}`, {
                  state: {
                    listBooth: booth,
                  },
                })
              }
            />
          ))}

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