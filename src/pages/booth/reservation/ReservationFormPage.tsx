import { useEffect, useState } from "react";
import TopBar from "../../../components/common/TopBar";
import ReservationCard from "../../../components/booth/reservation/ReservationCard";
import WaitingStatusCard from "../../../components/booth/reservation/WaitingStatusCard";
import BottomNav from "../../../components/common/BottomNav";
import { createReservation, getBoothDetail, updateReservation } from "../../../apis/booth";
import { useLocation, useNavigate } from "react-router-dom";


  function WaitingFormPage() {
  const [isAgreed, setIsAgreed] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const { booth, reservation, isEdit, pin } = location.state ?? {};

  const [name, setName] = useState(reservation?.bookerName ?? "");
  const [phone, setPhone] = useState(reservation?.phoneNumber ?? "");
  const [peopleCount, setPeopleCount] = useState<number>(Number(reservation?.partySize ?? 1));
  const [password, setPassword] = useState(pin ?? "");
  const formatPhoneNumber = (value: string) => {
  const numbers = value.replace(/[^0-9]/g, "");

    if (numbers.length < 4) {
      return numbers;
    }

    if (numbers.length < 8) {
      return `${numbers.slice(0, 3)}-${numbers.slice(3)}`;
    }

    return `${numbers.slice(0, 3)}-${numbers.slice(3, 7)}-${numbers.slice(7, 11)}`;
  };

  const [currentBooth, setCurrentBooth] = useState(booth);

  useEffect(() => {
    const fetchBooth = async () => {
      if (!booth?.id) return;

      try {
        const data = await getBoothDetail(booth.id);
        setCurrentBooth(data);
      } catch (error) {
        console.error("부스 정보 조회 실패", error);
      }
    };

    fetchBooth();
  }, [booth?.id]);

  const waitingCount = currentBooth?.waitingCount ?? 0;
  const isDecreaseActive = peopleCount >= 2;

  const isFormValid =
    name.trim() !== "" &&
    phone.trim() !== "" &&
    password.trim() !== "" &&
    isAgreed;

  if (!booth) return null;

  const handleDecrease = () => {
    if (peopleCount < 2) return;

    setPeopleCount((prev) => prev - 1);
  };

  const handleIncrease = () => {
    setPeopleCount((prev) => prev + 1);
  };

  const handleSubmit = async () => {
    if (!isFormValid) {
      alert("필수 정보를 입력해주세요.");
      return;
    }

  try {
    if (isEdit) {
      const updatedReservation = await updateReservation({
        id: reservation.id,
        bookerName: reservation.bookerName,
        phoneNumber: reservation.phoneNumber,
        pin: password,
        newBookerName: name,
        newPhoneNumber: phone,
        newPartySize: peopleCount,
      });

      navigate("/reservation-complete", {
      state: {
        reservation: updatedReservation,
        booth: currentBooth,
        pin: password,
        isEdit: true,
      },
      });

      return;
    }

    const newReservation = await createReservation({
      boothId: booth.id,
      bookerName: name,
      phoneNumber: phone,
      partySize: peopleCount,
      pin: password,
      privacyConsent: isAgreed,
    });

    navigate("/reservation-complete", {
      state: {
        reservation: newReservation,
        booth,
        pin: password,
      },
    });
  } catch (error) {
    console.error(error);

    alert(
      isEdit
        ? "예약 수정에 실패했습니다."
        : "예약 생성에 실패했습니다."
    );
  }
};



  return (
    <div className="min-h-dvh bg-white">
      <div className="sticky top-0 z-20 bg-white">
        <TopBar 
          title="예약하기" 
          showBackButton />
      </div>

      <main className="pt-[36px] overflow-y-auto no-scrollbar pb-[83px]">
        <section className="px-[16px]">
          <ReservationCard
            title={booth.name}
            department={booth.organization}
            boothNumber={booth.location}
            location={booth.sector}
          />

          <WaitingStatusCard count={waitingCount} />
        </section>

        <div className="mt-[36px] h-[12px] bg-[#EDEEF0]" />

        <section>
          <p className="text-heading-2 px-[16px] py-[20px]">
            예약 정보 입력
          </p>

          <div className="flex flex-col px-[16px] gap-[24px]">
            <div>
              <p className="text-caption text-[#4A5568] py-[10px]">
                이름
                <span className="text-[#FF5A36]"> *</span>
              </p>

              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="이름을 입력하세요"
                className="
                  mt-[8px]
                  h-[49px]
                  w-full
                  rounded-[10px]
                  bg-[#EDEEF0]
                  px-[20px]
                  py-[14px]
                  text-body-2
                  outline-none
                  placeholder:text-[#ACB1BA]
                "
              />
            </div>

            <div>
              <p className="text-caption text-[#4A5568]">
                연락처
                <span className="text-[#FF5A36]"> *</span>
              </p>

              <input
                value={phone}
                onChange={(e) => setPhone(formatPhoneNumber(e.target.value))}
                placeholder="010-0000-0000"
                className="
                  mt-[8px]
                  h-[49px]
                  w-full
                  rounded-[10px]
                  bg-[#EDEEF0]
                  px-[20px]
                  py-[14px]
                  text-body-2
                  outline-none
                  placeholder:text-[#ACB1BA]
                "
              />
            </div>

            <div>
              <p className="text-caption text-[#4A5568]">
                인원 수
                <span className="text-[#FF5A36]"> *</span>
              </p>

              <div className="mt-[8px] flex items-center gap-[32px]">
                <button
                  type="button"
                  onClick={handleDecrease}
                  disabled={!isDecreaseActive}
                  className={`
                    shrink-0
                    flex
                    h-[33px]
                    w-[33px]
                    items-center
                    justify-center
                    rounded-full
                    text-[20px]
                    text-white
                    ${isDecreaseActive ? "bg-[#1F242C]" : "bg-[#C7CAD0]"}
                  `}
                >
                  -
                </button>

                <span className="w-[24px] text-center text-heading-3">
                  {peopleCount}
                </span>

                <button
                  type="button"
                  onClick={handleIncrease}
                  className="
                    shrink-0
                    flex
                    h-[33px]
                    w-[33px]
                    items-center
                    justify-center
                    rounded-full
                    bg-[#1F242C]
                    text-[20px]
                    text-white
                  "
                >
                  +
                </button>
              </div>
            </div>

            <div>
              <p className="text-caption text-[#4A5568]">
                비밀번호
                <span className="text-[#FF5A36]"> *</span>
              </p>

              <input
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="숫자 4자리 입력"
                maxLength={4}
                className="
                  mt-[8px]
                  h-[49px]
                  w-full
                  rounded-[10px]
                  bg-[#EDEEF0]
                  px-[20px]
                  py-[14px]
                  text-body-2
                  outline-none
                  placeholder:text-[#ACB1BA]
                "
              />

              <div className="mt-[12px] text-caption text-[#4A5568]">
                <p> ⓘ  예약 조회 시 보안을 위해 사용됩니다. 분실에 대비해 비밀번호를 따로 </p>
                
                <p className="px-[15px]">기록해 두시기를 권장합니다.</p>
              </div>
            </div>

            <label
              className="
                flex
                gap-[8px]
                rounded-[14px]
                border
                border-[#1E53FF]
                bg-[#E9EEFF]
                px-[24px]
                py-[20px]
              "
            >
              <input
                type="checkbox"
                checked={isAgreed}
                onChange={(e) => setIsAgreed(e.target.checked)}
                className="mt-[4px] h-[16px] w-[16px]"
              />

              <div>
                <p className="text-body-1">
                  개인정보 수집 · 이용에 동의합니다
                <br/>(수집된 정보는 예약 처리 후 즉시 파기됩니다.)
                </p>
              </div>
            </label>

            <button
              type="button"
              onClick={handleSubmit}
              disabled={!isFormValid}
              className={`
                h-[56px]
                rounded-[15px]
                text-heading-3
                text-white
                mb-[36px]
                ${isFormValid ? "bg-[#1E53FF]" : "bg-[#C9CDD4]"}
              `}
            >
              {isEdit ? "예약 정보 수정하기" : "예약 신청하기"}
            </button>
          </div>
        </section>
      </main>

      <BottomNav />
    </div>
  );
}

export default WaitingFormPage;