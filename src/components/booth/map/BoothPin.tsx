import type { BoothResponse } from "../../../apis/types/booth";
import { computePinRadius } from "../../../utils/pinRadius";

type BoothPinProps = {
  booth: BoothResponse;
  isFocused: boolean;
  onClick: () => void;
  /** 핀이 올라간 painted rect 의 unzoomed 픽셀 크기. borderRadius 계산용. */
  mapWidth: number;
  mapHeight: number;
  /** 보더 두께(px). 줌 transform 으로 확대되므로 섹션 기본 줌에 맞춰 보정한 값을 받는다. */
  strokeWidth: number;
};

/**
 * 좌표 정합 사각형 부스 핀.
 * mapLocation 의 mapX/mapY(중심 %) + width/height(%) 를 그대로 css % 로 그린다.
 * 부모(BoothMapCanvas)가 painted rect 위에 올려두므로 0~100% = 이미지 0~100%.
 * (admin: BoothMapCanvas 내부 BoothPin 에서 canEnter/myBooth/Star/lock 제거)
 */
export default function BoothPin({
  booth,
  isFocused,
  onClick,
  mapWidth,
  mapHeight,
  strokeWidth,
}: BoothPinProps) {
  const { mapX, mapY, width, height } = booth.mapLocation;

  // 가운데는 투명, 모서리(보더)만 — 얇은 1px 스트로크. 포커스 시 바이올렛 렌즈(반투명 채움).
  const stateClass = isFocused
    ? "bg-[#7052FF]/30 border border-[#7052FF] scale-[1.2] z-10"
    : "bg-transparent border border-[#7052FF]/55 hover:bg-[#7052FF]/12";

  const pinPxW = (width / 100) * mapWidth;
  const pinPxH = (height / 100) * mapHeight;
  const borderRadius = computePinRadius(pinPxW, pinPxH);

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`부스 ${booth.location} ${booth.name}`}
      style={{
        left: `${mapX}%`,
        top: `${mapY}%`,
        width: `${width}%`,
        height: `${height}%`,
        minWidth: 7,
        minHeight: 7,
        borderRadius,
        borderWidth: strokeWidth,
      }}
      className={`pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 transition-all duration-200 ${stateClass}`}
    />
  );
}
