import { useEffect, useState } from "react";
import { getBoothDetail } from "../../apis/booth";
import type { BoothDetailResponse } from "../../apis/types/booth";
import MenuCard from "../../components/booth/MenuCard";
import WaitingStatusCard from "../../components/booth/reservation/WaitingStatusCard";
import BottomNav from "../../components/common/BottomNav";
import TopBar from "../../components/common/TopBar";
import { useLocation, useParams } from "react-router-dom";

function BoothDetailPage() {
  const { id } = useParams();
  const location = useLocation();
  const [booth, setBooth] = useState<BoothDetailResponse | null>(null);
  const fromMyReservation = location.state?.fromMyReservation;
  const reservationStatus = location.state?.reservationStatus;


useEffect(() => {
  const fetchBoothDetail = async () => {
    if (!id) return;

    try {
      const data = await getBoothDetail(Number(id));
      setBooth(data);
    } catch (error) {
      console.error("부스 상세 조회 실패", error);
    }
  };

  fetchBoothDetail();
}, [id]);

if (!booth) {
  return (
    <div className="flex h-screen flex-col bg-white">
      <TopBar title="부스 상세" showBackButton />
      <div className="flex flex-1 items-center justify-center text-body-2 text-[#4A5568]">
        불러오는 중...
      </div>
    </div>
  );
}


const getButtonText = () => {
  if (!fromMyReservation) return "예약하기";

  if (reservationStatus === "PENDING") return "대기중";
  if (reservationStatus === "COMPLETED") return "입장 완료";
  if (reservationStatus === "CANCELED") return "예약하기";

  return "예약하기";
};

  return (
    <div className="flex h-screen flex-col bg-white">
      <TopBar title="부스 상세" showBackButton />

      <main className="flex-1 overflow-y-auto no-scrollbar pb-[12px]">
        <section>
          <div className="h-[260px] overflow-hidden bg-[#EDEEF0]">
            <img
              src={booth.thumbnailUrl || "/character/booth-character.svg"}
              alt=""
              className="h-full w-full object-cover"
            />
          </div>

          <div className="px-[16px] py-[20px]">
            <div className="flex items-center gap-[12px]">
              <h1 className="text-heading-2 text-[#1F242C]">
                {booth.name}
              </h1>

              <span
                className={`rounded-full px-[10px] py-[4px] text-body-2 ${
                  booth.isReservable
                    ? "bg-[#E0FFF3] text-[#00C070]"
                    : "bg-[#FFF0EC] text-[#FF5A36]"
                }`}
              >
                {booth.isReservable ? "예약 가능" : "예약 불가"}
              </span>
            </div>

            <p className="mt-[16px] text-heading-3 text-[#4A5568]">
              {booth.organization} · {booth.mapLocation.locationName} 부스 #{booth.id}
            </p>

            <p className="mt-[8px] text-body-2 text-[#4A5568]">
              ◷ {booth.openTime} - {booth.closeTime}
            </p>

            <p className="mt-[12px] text-body-2">
              {booth.description}
            </p>

            <div className="mt-[16px] rounded-[14px] border border-[#00C070] bg-[#E0FFF3] px-[24px] py-[20px] pb-[20px]">
              <p className="text-body-1">
                {booth.notice || " 공지사항이 없습니다."}
              </p>
            </div>
          </div>
        </section>

        <div className="h-[12px] bg-[#EDEEF0]" />

        <section className="px-[16px] py-[20px]">
          <div className="flex flex-col gap-[12px]">
            {booth.representativeMenus.map((menu) => (
              <MenuCard
                key={menu}
                title={menu}
                description=""
                price={0}
                Status="판매중"
              />
            ))}
          </div>
        </section>

        <div className="h-[12px] bg-[#EDEEF0]" />

        <section className="px-[16px] mt-[20px] mb-[20px]">
          <WaitingStatusCard count={booth.waitingCount} />

          <button
            type="button"
            className="mt-[6px] h-[58px] w-full rounded-[18px] bg-[#1E53FF] text-body-1 font-bold text-white"
          >
            {getButtonText()}
          </button>
        </section>
      </main>

      <BottomNav />
    </div>
  );
}

export default BoothDetailPage;