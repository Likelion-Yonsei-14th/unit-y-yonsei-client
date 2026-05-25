import { useEffect, useState } from "react";
import { cancelReservation, getBoothDetail, getBoothMenus } from "../../apis/booth";
import type { BoothDetailResponse, MenuResponse } from "../../apis/types/booth";
import MenuCard from "../../components/booth/MenuCard";
import WaitingStatusCard from "../../components/booth/reservation/WaitingStatusCard";
import BottomNav from "../../components/common/BottomNav";
import TopBar from "../../components/common/TopBar";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import CancelConfirmModal from "../../components/CancelConfirmModal";

function BoothDetailPage() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [booth, setBooth] = useState<BoothDetailResponse | null>(null);
  const fromMyReservation = location.state?.fromMyReservation;
  const { reservation, reservationStatus, pin } = location.state ?? {};
  const waitingCount = booth?.waitingCount ?? 0;
  const [menus, setMenus] = useState<MenuResponse[]>([]);
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);

  const formatTime = (time: string | null) => {
  if (!time) return "";

  return time.slice(0, 5);
};

  const handleCancelReservation = async () => {
    try {
      await cancelReservation({
        id: reservation.id,
        bookerName: reservation.bookerName,
        phoneNumber: reservation.phoneNumber,
        pin,
      });

      navigate("/reservations/my", {
        state: {
          bookerName: reservation.bookerName,
          phoneNumber: reservation.phoneNumber,
          pin,
        },
      });
    } catch (error) {
      console.error("예약 취소 실패", error);
      alert("예약 취소에 실패했습니다.");
    }
  };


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

   const fetchMenus = async () => {
    if (!id) return;

    try {
      const data = await getBoothMenus(Number(id));
      setMenus(data);
    } catch (error) {
      console.error("메뉴 조회 실패", error);
    }
  };

  fetchBoothDetail();
  fetchMenus();
}, [id]);

 
if (!booth) {
  return (
    <div className="min-h-dvh bg-white">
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
    <div className="min-h-dvh bg-white">
      <div className="sticky top-0 z-20 bg-white">
        <TopBar title="부스 상세" showBackButton />
      </div>

      <main className="flex-1 overflow-y-auto no-scrollbar pb-[160px]">
        <section>
          <div className="h-[260px] overflow-hidden bg-[#EDEEF0]">
            <img
              src={booth.thumbnailUrl || "/home/no-image.svg"}
              alt=""
              className="h-full w-full object-cover"
            />
          </div>

          <div className="px-[16px] py-[20px]">
            <div className="flex items-center gap-[12px]">
              <p className="text-heading-2 text-[#1F242C]">
                {booth.name}
              </p>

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
              {booth.organization} · {booth.sector}
              {booth.location ? ` 부스 #${booth.location}` : ""}
            </p>

            <div className="flex items-center gap-1 pb-0 text-body-2 text-[#4A5568]">
              <img src="/performance/icon-clock.svg" alt="시계" />
              {formatTime(booth.openTime)} - {formatTime(booth.closeTime)}
            </div>

            <p className="mt-[12px] whitespace-pre-line text-body-2">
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
            {menus.map((menu) => (
              <MenuCard
                key={menu.id}
                title={menu.name}
                description={menu.description}
                price={menu.price}
                imageUrl={menu.imageUrl}
                Status={menu.isSoldOut ? "마감" : "판매중"}
              />
            ))}
          </div>
        </section>

        {booth.isReservable && (
        <>
        <div className="h-[12px] bg-[#EDEEF0]" />

        <section className="px-[16px] mt-[20px] mb-[20px]">
          <WaitingStatusCard count={waitingCount} />          
        </section>
        </>
        )}
      </main>

      {booth.isReservable && (
        <div className="fixed bottom-[83px] left-0 right-0 z-30 px-[16px] pb-[8px]">          {reservationStatus === "PENDING" ? (
              <div className="mt-[6px] flex gap-[8px]">
                <button
                  type="button"
                  onClick={() => setIsCancelModalOpen(true)}
                  className="h-[56px] w-[40%] rounded-[15px] bg-[#FF5A36] text-body-1 text-white shadow-[0_2px_10px_rgba(0,0,0,0.08)]"
                >
                  예약 취소
                </button>

                {isCancelModalOpen && (
                  <CancelConfirmModal
                    onCancel={handleCancelReservation}
                    onKeep={() => setIsCancelModalOpen(false)}
                  />
                )}

                <button
                  type="button"
                  disabled
                  className="h-[56px] flex-1 rounded-[15px] bg-[#C9CDD4] text-body-1 text-white shadow-[0_2px_10px_rgba(0,0,0,0.08)]"
                >
                  내 대기 순서 {reservation.aheadOfMe + 1}번째
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  if (getButtonText() !== "예약하기") return;

                  navigate(`/reservations/booths/${booth.id}`, {
                    state: {
                      booth,
                    },
                  });
                }}
                className="h-[56px] w-full rounded-[15px] bg-[#1E53FF] text-body-1 text-white shadow-[0_2px_10px_rgba(0,0,0,0.08)]"
              >
                {getButtonText()}
              </button>
            )}
        </div>
      )}

      <BottomNav />
    </div>
  );
}

export default BoothDetailPage;