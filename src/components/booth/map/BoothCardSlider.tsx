import { useCallback, useEffect, useRef, type KeyboardEvent as ReactKeyboardEvent } from "react";
import BoothCard from "../BoothCard";
import type { BoothResponse } from "../../../apis/types/booth";

type BoothCardSliderProps = {
  /** 핀 대상으로 필터·정렬된 부스들 (지도 핀과 동일 목록·순서). */
  booths: BoothResponse[];
  focusedBoothId: number | null;
  /** 중앙 카드 변경/화살표 이동 시. 지도 focus 와 양방향 동기화의 한 축. */
  onFocus: (boothId: number) => void;
  /** 카드 탭 시 = 부스 상세로 이동. */
  onOpen: (booth: BoothResponse) => void;
};

/**
 * 카드 폭(px) — 한 번에 한 장만 보이도록 넓게. 좌우 여백을 폭/2 로 줘서
 * 첫/마지막 카드도 중앙 스냅되고, 양옆 카드가 살짝 보여 "더 있다"는 힌트가 된다.
 */
const CARD_WIDTH = 330;

/**
 * 하단 가로 스냅 슬라이더.
 * (admin: features/booth-layout/components/booth-slider.tsx 의 동기화 상태기계 이식 —
 *  스크롤 종료 중앙 카드 감지·programmatic 스크롤 가드·화살표/키보드. 카드는 BoothCard 재사용.)
 *
 * 동기화: 스와이프/스크롤 → detectCenter → onFocus (지도 핀 하이라이트·auto-pan).
 * 역방향(핀 탭 → focus 변경)은 focusedBoothId effect 의 scrollIntoView 로 카드를 중앙에 맞춘다.
 */
export default function BoothCardSlider({
  booths,
  focusedBoothId,
  onFocus,
  onOpen,
}: BoothCardSliderProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<Map<number, HTMLElement>>(new Map());
  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isProgrammaticScroll = useRef(false);
  const programmaticScrollTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const registerCard = useCallback((boothId: number, el: HTMLElement | null) => {
    if (el) cardRefs.current.set(boothId, el);
    else cardRefs.current.delete(boothId);
  }, []);

  // 외부 focus 변경(핀 탭·화살표) → 해당 카드로 auto-scroll.
  // isProgrammaticScroll 가드로 이 스크롤이 detectCenter 를 재발화시키는 피드백 루프 차단.
  useEffect(() => {
    if (focusedBoothId == null) return;
    const el = cardRefs.current.get(focusedBoothId);
    if (!el) return;
    isProgrammaticScroll.current = true;
    if (programmaticScrollTimer.current) clearTimeout(programmaticScrollTimer.current);
    programmaticScrollTimer.current = setTimeout(() => {
      isProgrammaticScroll.current = false;
    }, 400);
    el.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
  }, [focusedBoothId]);

  useEffect(() => {
    return () => {
      if (debounceTimer.current) clearTimeout(debounceTimer.current);
      if (programmaticScrollTimer.current) clearTimeout(programmaticScrollTimer.current);
    };
  }, []);

  // 스크롤 종료 후 중앙 카드 감지 → onFocus
  const detectCenter = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    let closestId: number | null = null;
    let closestDist = Infinity;
    cardRefs.current.forEach((el, id) => {
      const r = el.getBoundingClientRect();
      const dist = Math.abs(r.left + r.width / 2 - centerX);
      if (dist < closestDist) {
        closestDist = dist;
        closestId = id;
      }
    });
    if (closestId != null && closestId !== focusedBoothId) onFocus(closestId);
  }, [focusedBoothId, onFocus]);

  const handleScroll = () => {
    if (isProgrammaticScroll.current) return;
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    debounceTimer.current = setTimeout(detectCenter, 80);
  };

  const focusByOffset = (delta: -1 | 1) => {
    if (focusedBoothId == null || booths.length === 0) return;
    const idx = booths.findIndex((b) => b.id === focusedBoothId);
    if (idx < 0) return;
    const next = idx + delta;
    if (next >= 0 && next < booths.length) onFocus(booths[next].id);
  };

  const handleKeyDown = (e: ReactKeyboardEvent) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      focusByOffset(-1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      focusByOffset(1);
    }
  };

  if (booths.length === 0) return null;

  return (
    /* eslint-disable jsx-a11y/no-noninteractive-element-interactions, jsx-a11y/no-noninteractive-tabindex */
    <div
      className="relative"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      role="group"
      aria-label="부스 슬라이더"
    >
      {/* eslint-enable jsx-a11y/no-noninteractive-element-interactions, jsx-a11y/no-noninteractive-tabindex */}
      <button
        type="button"
        onClick={() => focusByOffset(-1)}
        aria-label="이전 부스"
        className="absolute left-[8px] top-1/2 z-10 -translate-y-1/2 rounded-full bg-white/90 p-[8px] shadow-md backdrop-blur"
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <path d="M10 4L6 8l4 4" stroke="#4A5568" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <button
        type="button"
        onClick={() => focusByOffset(1)}
        aria-label="다음 부스"
        className="absolute right-[8px] top-1/2 z-10 -translate-y-1/2 rounded-full bg-white/90 p-[8px] shadow-md backdrop-blur"
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <path d="M6 4l4 4-4 4" stroke="#4A5568" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <div
        ref={containerRef}
        onScroll={handleScroll}
        className="flex snap-x snap-mandatory gap-[12px] overflow-x-auto py-[8px] [&::-webkit-scrollbar]:hidden"
        style={{
          paddingLeft: `calc(50% - ${CARD_WIDTH / 2}px)`,
          paddingRight: `calc(50% - ${CARD_WIDTH / 2}px)`,
          scrollbarWidth: "none",
        }}
      >
        {booths.map((b) => (
          <div
            key={b.id}
            ref={(el) => registerCard(b.id, el)}
            className="shrink-0 snap-center"
            style={{ width: CARD_WIDTH }}
          >
            <BoothCard
              title={b.name}
              waiting={b.isReservable ? `대기 ${b.waitingCount}팀` : undefined}
              department={b.organization}
              boothNumber={b.location}
              tags={b.representativeMenus}
              location={b.sector}
              imageUrl={b.thumbnailUrl}
              onClick={() => onOpen(b)}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
