import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import BoothCard, { type WaitingStatus } from "../../../components/booth/BoothCard";
import BottomNav from "../../../components/common/BottomNav";
import TopBar from "../../../components/common/TopBar";
import FilterChip from "../../../components/common/FilterChip";
import TabBar from "../../../components/common/TabBar";
import { getMyReservations } from "../../../apis/booth";

type ReservationStatus = "PENDING" | "CANCELED" | "CANCELLED" | "CONFIRMED";

type MyReservationResponse = {
  id: number;
  status: ReservationStatus;
  booth: {
    id: number;
    name: string;
    organization: string;
    location: number;
    sector: string;
    isFood: boolean;
    waitingCount: number;
    representativeMenus: string[];
    thumbnailUrl: string;
  };
};

function MyReservationPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const { bookerName, phoneNumber, pin } = location.state ?? {};

  const [selectedFilter, setSelectedFilter] = useState("전체");
  const [reservations, setReservations] = useState<MyReservationResponse[]>([]);

  const tabs = [
    { id: "2", label: "5/27 송도" },
    { id: "3", label: "5/28 신촌" },
    { id: "4", label: "5/29 신촌" },
    { id: "reservation", label: "내 예약" },
  ];

  const filters = ["전체", "대기중", "예약 취소", "입장 완료"];

  const statusLabelMap: Record<ReservationStatus, WaitingStatus> = {
    PENDING: "대기중",
    CANCELED: "예약 취소",
    CANCELLED: "예약 취소",
    CONFIRMED: "입장 완료",
  };

  useEffect(() => {
    if (!bookerName || !phoneNumber) {
      navigate("/reservations/check");
      return;
    }

    const fetchReservations = async () => {
      try {
        const data = await getMyReservations({
          bookerName,
          phoneNumber,
          pin,
        });

        setReservations(data);
      } catch (error) {
        console.error("내 예약 조회 실패", error);
      }
    };

    fetchReservations();
  }, [bookerName, phoneNumber, pin, navigate]);

  const filteredReservations =
    selectedFilter === "전체"
      ? reservations
      : reservations.filter(
          (reservation) => statusLabelMap[reservation.status] === selectedFilter
        );

  return (
    <div className="min-h-dvh bg-white">
      <div className="sticky top-0 z-20 bg-white">
        <TopBar title="부스 예약" />

      <TabBar
        tabs={tabs}
        activeTab="reservation"
        onTabChange={(tab) => {
          if (tab === "reservation") return;

          navigate("/reservation", {
            state: {
              activeTab: tab,
            },
          });
        }}
      />

      <div className="mb-[16px]" />

      <div className="mb-[16px] flex gap-[8px] px-[16px]">
        {filters.map((filter) => (
          <FilterChip
            key={filter}
            label={filter}
            selected={selectedFilter === filter}
            onClick={() => setSelectedFilter(filter)}
          />
        ))}
      </div>

      </div>

      <main className="flex-1 overflow-y-auto scrollbar-hide px-[16px] pb-[83px]">
        <div className="mb-[20px] flex flex-col gap-[12px]">
          {filteredReservations.length === 0 ? (
            <div className="flex flex-col items-center pt-[80px]">
                <p className="text-heading-2 text-[#4A5568]">예약 정보가 없어요</p>
                <p className="mt-[4px] text-caption text-[#ACB1BA]">
                입력한 정보를 다시 확인해주세요
                </p>
            </div>
            ) : (
            filteredReservations.map((reservation) => (
                <BoothCard
                key={reservation.id}
                title={reservation.booth.name}
                waitingStatus={statusLabelMap[reservation.status]}
                department={reservation.booth.organization}
                boothNumber={`${reservation.booth.location}`}
                tags={reservation.booth.representativeMenus}
                location=""
                imageUrl={reservation.booth.thumbnailUrl}
                showArrow
                onClick={() =>
                    navigate(`/booths/${reservation.booth.id}`, {
                    state: {
                        fromMyReservation: true,
                        reservationStatus: reservation.status,
                        reservation,
                        pin,
                    },
                    })
                }
                />
            ))
            )}

          <div className="mb-[10px] px-[16px] text-center">
            <p className="text-caption text-[#ACB1BA]">
              총 {filteredReservations.length}개의 예약이 있습니다
              <br />
              예약 수정·취소는 각 부스별로 확인해주세요
            </p>
          </div>
        </div>
      </main>

      <BottomNav />
    </div>
  );
}

export default MyReservationPage;