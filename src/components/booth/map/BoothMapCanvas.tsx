import { useEffect, useRef } from "react";
import {
  TransformComponent,
  TransformWrapper,
  type ReactZoomPanPinchRef,
} from "react-zoom-pan-pinch";
import { useImagePaintedRect } from "../../../hooks/useImagePaintedRect";
import BoothPin from "./BoothPin";
import { MAP_MAX_SCALE, MAP_MIN_SCALE } from "./sections";
import type { BoothResponse } from "../../../apis/types/booth";

type BoothMapCanvasProps = {
  imageSrc: string;
  /** W/H. 0 이면 hook 이 이미지 naturalWidth/Height 로 보정. */
  aspectRatio: number;
  defaultScale: number;
  /** 이미 핀 대상으로 필터·정렬된 부스들. */
  booths: BoothResponse[];
  focusedBoothId: number | null;
  onPinClick: (boothId: number) => void;
};

/**
 * 지도 이미지 + 좌표 정합 핀 + 핀치줌 캔버스.
 * (admin: features/booth-layout/components/booth-map-canvas.tsx 이식 —
 *  섹션 크로스페이드/권한(canEnter·myBooth) 제거, 단일 이미지)
 *
 * useImagePaintedRect 는 transform 영향을 받지 않는 외곽 컨테이너를 측정한다.
 * TransformComponent 안의 좌표는 모두 이 외곽 박스 기준이라 zoom/pan 시에도
 * 이미지·핀이 함께 변환돼 정합이 유지된다.
 */
export default function BoothMapCanvas({
  imageSrc,
  aspectRatio,
  defaultScale,
  booths,
  focusedBoothId,
  onPinClick,
}: BoothMapCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const wrapperRef = useRef<ReactZoomPanPinchRef>(null);

  const { rect: imageRect, measure } = useImagePaintedRect(containerRef, {
    aspectRatio,
    imgRef,
    reMeasureKey: imageSrc,
  });

  // 외부에서 focus 가 바뀌면(핀 탭/슬라이더) 그 핀을 화면 중앙으로 pan.
  // scale<=1 이면 limitToBounds 로 팬 여유가 없어 no-op.
  useEffect(() => {
    if (focusedBoothId == null || !imageRect || !containerRef.current) return;
    const ts = wrapperRef.current?.state;
    if (!ts || ts.scale <= 1) return;
    const focused = booths.find((b) => b.id === focusedBoothId);
    if (!focused) return;
    const containerBox = containerRef.current.getBoundingClientRect();
    const contentX = imageRect.left + (focused.mapLocation.mapX / 100) * imageRect.width;
    const contentY = imageRect.top + (focused.mapLocation.mapY / 100) * imageRect.height;
    const positionX = containerBox.width / 2 - contentX * ts.scale;
    const positionY = containerBox.height / 2 - contentY * ts.scale;
    wrapperRef.current?.setTransform(positionX, positionY, ts.scale, 300, "easeOut");
  }, [focusedBoothId, imageRect, booths]);

  return (
    <div ref={containerRef} className="relative h-full w-full overflow-hidden bg-[#F4F5F6]">
      <TransformWrapper
        ref={wrapperRef}
        minScale={MAP_MIN_SCALE}
        maxScale={MAP_MAX_SCALE}
        initialScale={defaultScale}
        wheel={{ step: 0.1 }}
        doubleClick={{ disabled: true }}
        limitToBounds
      >
        {({ zoomIn, zoomOut, resetTransform }) => (
          <>
            <TransformComponent wrapperClass="!h-full !w-full" contentClass="!h-full !w-full">
              <img
                ref={imgRef}
                src={imageSrc}
                alt="부스 배치도"
                onLoad={measure}
                draggable={false}
                className="absolute inset-0 h-full w-full select-none object-contain"
              />

              {/* 핀 오버레이 — 이미지 painted rect 에 정합. 내부 0~100% = 이미지 0~100%.
                  TransformComponent 안에 있어 이미지와 함께 zoom/pan 된다. */}
              {imageRect && (
                <div
                  className="pointer-events-none absolute"
                  style={{
                    left: imageRect.left,
                    top: imageRect.top,
                    width: imageRect.width,
                    height: imageRect.height,
                  }}
                >
                  {/* 지도 이미지에 부스 배치가 이미 그려져 있으므로, 핀은 현재 보고 있는
                      (포커스된) 부스 하나만 띄워 깔끔하게. 슬라이더를 넘기면 이 핀이 이동한다. */}
                  {booths
                    .filter((b) => b.id === focusedBoothId)
                    .map((b) => (
                      <BoothPin
                        key={b.id}
                        booth={b}
                        isFocused
                        onClick={() => onPinClick(b.id)}
                        mapWidth={imageRect.width}
                        mapHeight={imageRect.height}
                        // 보더는 줌과 함께 확대되므로 기본 줌으로 나눠 화면상 두께를 일정하게(≈1.5px).
                        strokeWidth={1.5 / defaultScale}
                      />
                    ))}
                </div>
              )}
            </TransformComponent>

            {/* 줌 컨트롤 — TransformWrapper 안, TransformComponent 밖이라 화면 고정 */}
            <div className="absolute right-[12px] top-[12px] z-10 flex flex-col gap-[4px] rounded-[10px] border border-[#EDEEF0] bg-white/90 p-[4px] shadow-sm backdrop-blur">
              <button
                type="button"
                onClick={() => zoomIn()}
                aria-label="확대"
                className="flex h-[28px] w-[28px] items-center justify-center rounded-[8px] hover:bg-[#F4F5F6]"
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M8 3.5v9M3.5 8h9" stroke="#4A5568" strokeWidth="1.4" strokeLinecap="round" />
                </svg>
              </button>
              <button
                type="button"
                onClick={() => zoomOut()}
                aria-label="축소"
                className="flex h-[28px] w-[28px] items-center justify-center rounded-[8px] hover:bg-[#F4F5F6]"
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M3.5 8h9" stroke="#4A5568" strokeWidth="1.4" strokeLinecap="round" />
                </svg>
              </button>
              <button
                type="button"
                onClick={() => resetTransform()}
                aria-label="원래 크기로"
                className="flex h-[28px] w-[28px] items-center justify-center rounded-[8px] hover:bg-[#F4F5F6]"
              >
                <svg width="15" height="15" viewBox="0 0 16 16" fill="none">
                  <path
                    d="M3 8a5 5 0 1 1 1.7 3.8M3 12.2V8.4h3.8"
                    stroke="#868D9A"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </div>
          </>
        )}
      </TransformWrapper>
    </div>
  );
}
