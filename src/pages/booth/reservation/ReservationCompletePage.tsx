import { useLocation, useNavigate } from "react-router-dom";
import ReservationCompleteCard from "../../../components/booth/reservation/ReservationCompleteCard";
import BottomNav from "../../../components/common/BottomNav";
import TopBar from "../../../components/common/TopBar";
import { cancelReservation } from "../../../apis/booth";

function ReservationCompletePage() {
  const location = useLocation();
  const navigate = useNavigate();

  const { reservation, booth, pin } = location.state ?? {};

  if (!reservation || !booth) return null;

  const maskName = (name: string) => {
  if (name.length <= 1) return name;

  return name[0] + "*".repeat(name.length - 1);
};

const maskPhoneNumber = (phone: string) => {
  const numbers = phone.replace(/-/g, "");

  if (numbers.length !== 11) return phone;

  return `${numbers.slice(0, 3)}-****-${numbers.slice(7)}`;
};

  const formatKoreanTime = (dateString: string) => {
    return new Date(`${dateString}Z`).toLocaleTimeString("ko-KR", {
      timeZone: "Asia/Seoul",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
  };

  const formatBoothDate = (day: number) => {
    const dateMap: Record<number, string> = {
      1: "5/26",
      2: "5/27",
      3: "5/28",
      4: "5/29",
    };

    return `${day}일차(${dateMap[day] ?? ""})`;
  };

  const reservationInfo = {
    boothName: reservation.boothName ?? booth.name,
    department: booth.organization,
    boothNumber: `${booth.location}`,
    waitingOrder: reservation.aheadOfMe + 1,
    name: maskName(reservation.bookerName),
    phone: maskPhoneNumber(reservation.phoneNumber),
    peopleCount: reservation.partySize,
    date: formatBoothDate(Number(booth.date)),
    time: formatKoreanTime(reservation.createdAt),
  };

  const handleCancelReservation = async () => {
    try {
      await cancelReservation({
        id: reservation.id,
        bookerName: reservation.bookerName,
        phoneNumber: reservation.phoneNumber,
        pin,
      });

      alert("예약이 취소되었습니다.");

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
  

  return (
    <div className="min-h-dvh bg-white">
      <div className="sticky top-0 z-20 bg-white">
        <TopBar 
          title="예약 완료"
          showBackButton />
      </div>

      <main className="overflow-y-auto no-scrollbar pt-[26px] pb-[83px]">
        <section className="flex flex-col items-center px-[16px]">
          <img
            src="/character/reservation-complete-character.svg"
            alt="예약 완료 캐릭터"
            className="h-[128px] w-[147px]"
          />

          <p className="mt-[16px] text-heading-1 text-[#1E53FF]">
            내 대기 순서 {reservationInfo.waitingOrder}번째
          </p>

          <div className="mt-[24px] w-full rounded-[14px] border border-[#1E53FF] bg-[#E9EEFF] px-[24px] py-[20px] text-center">
            <p className="text-body-1">
              📞 본인 차례가 되면 부스에서 전화드립니다.
              <br />
              전화를 받지 않으면 자동으로 취소될 수 있습니다.
            </p>
          </div>
        </section>

        <div className="mt-[36px] h-[12px] bg-[#EDEEF0]" />

        <section className="px-[16px] pt-[35px]">
          <ReservationCompleteCard reservation={reservationInfo} />

          <div className="mt-[24px] flex gap-[12px]">
            <button
              onClick={() =>
                navigate(`/reservations/booths/${booth.id}`, {
                  state: {
                    booth,
                    reservation,
                    isEdit: true,
                    pin,
                  },
                })
              }
              className="h-[56px] px-[20px] py-[8px] flex-1 rounded-[18px] bg-[#1E53FF] text-heading-3 text-white"
            >
              예약 정보 수정
            </button>

            <button 
              onClick={handleCancelReservation}
              className="h-[56px] px-[20px] py-[8px] flex-1 rounded-[18px] bg-[#FFF0EC] text-heading-3 text-[#FF5A36]">
              예약 취소
            </button>
          </div>

          <button 
          onClick={() =>
            navigate("/reservations/my", {
              state: {
                bookerName: reservation.bookerName,
                phoneNumber: reservation.phoneNumber,
                pin,
              },
            })
          }
          className="mt-[12px] h-[56px] w-full rounded-[15px] bg-[#EDEEF0] text-heading-3 mb-[36px]">
            예약 목록으로
          </button>
        </section>
      </main>

      <BottomNav />
    </div>
  );
}

export default ReservationCompletePage;