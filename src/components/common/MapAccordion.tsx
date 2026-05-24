import { useState } from "react";

type MapAccordionProps = {
  title?: string;
  defaultOpen?: boolean;
  imageSrc?: string;
};

export default function MapAccordion({
  title = "안내 지도",
  defaultOpen = false,
  imageSrc,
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
            style={{
              touchAction: "pan-x pan-y pinch-zoom",
            }}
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
              className="w-[1200px] max-w-none object-contain"
              style={{
                touchAction: "pinch-zoom",
              }}
            />
          </div>
        </div>
      )}
    </>
  );
}