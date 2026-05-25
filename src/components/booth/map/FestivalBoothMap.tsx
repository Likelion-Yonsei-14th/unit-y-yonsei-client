import { useEffect, useMemo, useState } from "react";
import type { BoothResponse } from "../../../apis/types/booth";
import BoothMapCanvas from "./BoothMapCanvas";
import BoothCardSlider from "./BoothCardSlider";
import { DEFAULT_MAP_META, MAP_IMAGE_META } from "./sections";

type FestivalBoothMapProps = {
  /** 이미 (날짜·섹션)으로 필터된 부스들. 각 항목에 mapLocation 좌표 포함. */
  booths: BoothResponse[];
  /** 현재 섹션의 지도 이미지 (예: /map/map-b.png). */
  imageSrc: string;
  /** 인라인 지도 모드 해제 → 세로 목록으로 복귀. */
  onClose: () => void;
  /** 카드 탭 시 부스 상세로 이동 (BoothList.handleBoothClick). */
  onBoothOpen: (booth: BoothResponse) => void;
};

/** location(부스 번호) 오름차순. 숫자 아니면 맨 뒤. (admin boothsInSection 정렬과 동일) */
function byBoothNumber(a: BoothResponse, b: BoothResponse): number {
  const na = Number(a.location);
  const nb = Number(b.location);
  if (Number.isNaN(na)) return Number.isNaN(nb) ? 0 : 1;
  if (Number.isNaN(nb)) return -1;
  return na - nb;
}

/**
 * 인라인 부스 지도 모드 (오케스트레이터).
 *
 * 별도 화면으로 튀지 않고 부스 페이지 안에서 펼쳐진다 — 지도가 아래로 크게 확장되고,
 * 세로 카드 목록은 "한 장짜리 가로 슬라이더"로 바뀐다. 카드를 옆으로 넘기면 지도가
 * 해당 핀으로 이동(auto-pan)·하이라이트되고, 핀을 탭하면 슬라이더가 그 카드로 점프한다.
 *
 * 단일 진실원천 focusedBoothId 를 소유. 지도 캔버스(핀·핀치줌·auto-pan)와 슬라이더는
 * 어드민 예약 부스 피커에서 이식한 엔진을 그대로 재사용. (BOOTH_MAP_PORT_GUIDE.md)
 */
export default function FestivalBoothMap({
  booths,
  imageSrc,
  onClose,
  onBoothOpen,
}: FestivalBoothMapProps) {
  const meta = MAP_IMAGE_META[imageSrc] ?? DEFAULT_MAP_META;

  // 핀 대상: mapLocation 있고 HIDDEN 아닌 부스. 번호순 정렬(슬라이더 순서와 일치).
  const pinnedBooths = useMemo(
    () =>
      booths
        .filter((b) => b.mapLocation && b.mapLocation.displayStatus !== "HIDDEN")
        .sort(byBoothNumber),
    [booths],
  );

  const [focusedBoothId, setFocusedBoothId] = useState<number | null>(
    pinnedBooths[0]?.id ?? null,
  );

  // booths 변경으로 focus 가 무효화되면 첫 핀으로 리셋. (admin 동일)
  useEffect(() => {
    if (focusedBoothId != null && pinnedBooths.some((b) => b.id === focusedBoothId)) return;
    setFocusedBoothId(pinnedBooths[0]?.id ?? null);
  }, [pinnedBooths, focusedBoothId]);

  return (
    // 헤더와 고정 BottomNav(h-83) 사이를 채우는 높이. 지도가 영역을 채우고 카드는 그 위에 떠 있다.
    <div className="flex flex-col" style={{ height: "calc(100dvh - 296px)", minHeight: 380 }}>
      {/* 헤더: 안내 문구 + 목록으로 복귀 */}
      <div className="flex items-center justify-between px-[16px] py-[10px]">
        <span className="text-caption text-[#9CA3AF]">
          카드를 옆으로 넘겨 지도에서 찾아보세요
        </span>
        <button
          type="button"
          onClick={onClose}
          className="shrink-0 rounded-[10px] border border-[#EDEEF0] px-[12px] py-[6px] text-body-2 text-[#4A5568]"
        >
          목록으로
        </button>
      </div>

      {pinnedBooths.length > 0 ? (
        <div className="relative flex-1">
          <BoothMapCanvas
            imageSrc={imageSrc}
            aspectRatio={meta.aspectRatio}
            defaultScale={meta.defaultScale}
            booths={pinnedBooths}
            focusedBoothId={focusedBoothId}
            onPinClick={setFocusedBoothId}
          />
          {/* 지도 위에 떠 있는 한 장짜리 카드 슬라이더 (지도와 분리감 제거) */}
          <div className="absolute inset-x-0 bottom-[12px]">
            <BoothCardSlider
              booths={pinnedBooths}
              focusedBoothId={focusedBoothId}
              onFocus={setFocusedBoothId}
              onOpen={onBoothOpen}
            />
          </div>
        </div>
      ) : (
        <div className="flex flex-1 items-center justify-center px-[24px] text-center text-body-2 text-[#9CA3AF]">
          이 구역에 표시할 부스 위치 정보가 아직 없어요.
        </div>
      )}
    </div>
  );
}
