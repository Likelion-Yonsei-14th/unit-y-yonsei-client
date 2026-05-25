import { useState } from "react";

type MapAccordionProps = {
  title?: string;
  defaultOpen?: boolean;
  imageSrc?: string;
  /**
   * 부스 페이지에서 "지도에서 부스 찾기" CTA 를 노출하고 싶을 때 주입.
   * 누르면 인라인 지도 모드로 전환한다(상태는 부모가 관리). 미지정 시 CTA 없음 —
   * 공연 목록 등 공유 사용처는 기존 동작(Expand 아이콘 → 정적 이미지 모달)을 그대로 유지.
   */
  onFindOnMap?: () => void;
};

export default function MapAccordion({
  title = "안내 지도",
  defaultOpen = false,
  imageSrc,
  onFindOnMap,
}: MapAccordionProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const [isFullMapOpen, setIsFullMapOpen] = useState(false);

  if (!imageSrc) return null;

  return (
    <>
      <div className="flex w-full flex-col gap-[8px]">
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          className="
            flex
            h-[45px]
            w-full
            items-center
            justify-between
            rounded-[10px]
            border
            border-[#EDEEF0]
            bg-white
            px-[14px]
            py-[12px]
          "
        >
          <div className="flex items-center">
            <img src="/map.svg" alt="Map" className="shrink-0" />

            <span className="ml-[8px] text-body-2">
              {title}
            </span>
          </div>

          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            className={`shrink-0 transition-transform ${
              isOpen ? "" : "rotate-180"
            }`}
          >
            <path
              d="M12 10L8 6L4 10"
              stroke="#868D9A"
              strokeWidth="1.2"
            />
          </svg>
        </button>

        {isOpen && (
          <div
            className="
              relative
              h-[180px]
              w-full
              overflow-hidden
              rounded-[14px]
              border
              border-[#EDEEF0]
              bg-white
            "
          >
            <img
              src={imageSrc}
              alt={title}
              className="h-full w-full object-cover object-center"
            />

            {/* 공유 사용처(공연 등): 기존 Expand 아이콘 → 정적 이미지 모달 */}
            {!onFindOnMap && (
              <button
                type="button"
                onClick={() => setIsFullMapOpen(true)}
                className="absolute bottom-[12px] right-[12px]"
              >
                <img
                  src="/map/Expand.svg"
                  alt="전체 지도 보기"
                  className="h-[24px] w-[24px]"
                />
              </button>
            )}

            {/* 부스 페이지: 인라인 지도 모드 진입 CTA (어두운 글래스 펠 — 지난 버전 스타일) */}
            {onFindOnMap && (
              <button
                type="button"
                onClick={onFindOnMap}
                className="absolute bottom-[12px] right-[12px] rounded-[10px] bg-black/55 px-[12px] py-[6px] text-label text-white backdrop-blur"
              >
                지도에서 부스 찾기
              </button>
            )}
          </div>
        )}
      </div>

      {isFullMapOpen && (
        <div
          className="
            fixed inset-0 z-50
            flex items-center justify-center
            bg-black/60 px-[16px]
          "
        >
          <div
            className="
              relative
              max-h-[90vh]
              w-full
              overflow-auto
              rounded-[16px]
              bg-white
              p-[12px]
            "
          >
            <button
              type="button"
              onClick={() => setIsFullMapOpen(false)}
              className="
                absolute right-[12px] top-[12px]
                z-10 rounded-[12px]
                bg-white px-[10px] py-[6px]
                text-body-2 shadow
              "
            >
              닫기
            </button>

            <img
              src={imageSrc}
              alt={title}
              className="w-full object-contain"
            />
          </div>
        </div>
      )}
    </>
  );
}