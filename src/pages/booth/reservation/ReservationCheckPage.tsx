import { useState } from "react";
import { useNavigate } from "react-router-dom";

import TopBar from "../../../components/common/TopBar";
import TabBar from "../../../components/common/TabBar";
import BottomNav from "../../../components/common/BottomNav";

function ReservationCheckPage() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [pin, setPin] = useState("");
  
  const tabs = [
    { id: "2", label: "5/27 송도" },
    { id: "3", label: "5/28 신촌" },
    { id: "4", label: "5/29 신촌" },
    { id: "reservation", label: "내 예약" },
  ];

  const isFormValid =
  name.trim() !== "" &&
  phoneNumber.trim() !== "" &&
  pin.trim() !== "";

  const formatPhoneNumber = (value: string) => {
    const numbers = value.replace(/[^0-9]/g, "");

    if (numbers.length < 4) return numbers;

    if (numbers.length < 8) {
      return `${numbers.slice(0, 3)}-${numbers.slice(3)}`;
    }

    return `${numbers.slice(0, 3)}-${numbers.slice(3, 7)}-${numbers.slice(7, 11)}`;
  };

  function handleSubmit() {
    if (!isFormValid) return;

    navigate("/reservations/my", {
      state: {
        bookerName: name,
        phoneNumber,
        pin,
      },
    });
  }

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
      </div>
      
      <main className="flex-1 px-[16px] pt-[24px] pb-[83px]">
        <div className="mb-[16px] flex h-[63px] items-center rounded-[18px] border border-[#1E53FF] bg-[#E9EEFF] px-[24px]">
          <span className="mr-[10px] text-[15px]">👤</span>
          <p className="text-body-1">
            예약 시 입력한 정보로 조회해주세요
          </p>
        </div>
        <div>
              <p className="text-caption text-[#4A5568] mb-[10px]">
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

            <div className="py-[10px]">
              <p className="text-caption text-[#4A5568]">
                연락처
                <span className="text-[#FF5A36]"> *</span>
              </p>

              <input
                value={formatPhoneNumber(phoneNumber)}
                onChange={(e) => setPhoneNumber(e.target.value)}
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

            <div className="py-[10px]">
              <p className="text-caption text-[#4A5568]">
                비밀번호
                <span className="text-[#FF5A36]"> *</span>
              </p>

              <input
                value={pin}
                onChange={(e) => setPin(e.target.value)}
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
            </div>

            <button
              type="button"
              onClick={handleSubmit}
              disabled={!isFormValid}
              className={`
                h-[56px]
                w-full
                rounded-[15px]
                text-heading-3
                text-white
                mb-[36px]
                mt-[14px]
                ${
                  isFormValid
                    ? "bg-[#1E53FF]"
                    : "bg-[#C9CDD4]"
                }
              `}
            >
              예약 조회하기
            </button>
          </main>

      <BottomNav />
    </div>
  );
}

export default ReservationCheckPage;