/**
 * 지도 이미지별 정합 메타.
 * admin sections.ts 의 imageAspectRatio + DEFAULT_SCALE_BY_SECTION 에 대응.
 *
 * 좌표(%)가 유효하려면 캔버스 종횡비가 어드민이 핀을 찍은 원본과 같아야 한다.
 * map-b.png / map-h.png 는 admin 원본과 md5 동일(BOOTH_MAP_PORT_GUIDE.md §2).
 */
export type MapImageMeta = {
  /** 이미지 종횡비 W/H. object-contain painted-rect 계산 기준. */
  aspectRatio: number;
  /** 진입 시 기본 줌 배율. 백양로는 세로로 매우 길어 1x 면 핀이 깨알이라 크게 연다. */
  defaultScale: number;
};

export const MAP_IMAGE_META: Record<string, MapImageMeta> = {
  // 백양로 3420×12156 (세로 3.55배).
  "/map/map-b.png": { aspectRatio: 3420 / 12156, defaultScale: 4 },
  // 한글탑 3420×2728 — 가장 축소(1x)에서 "+" 버튼 한 번 누른 상태(1 + 기본 step 0.5 = 1.5x)를 기본으로.
  "/map/map-h.png": { aspectRatio: 3420 / 2728, defaultScale: 1.5 },
  "/map/map-s.svg": {
  aspectRatio: 2266 / 2104,
  defaultScale: 1.5,
},
};

/** 알 수 없는 이미지 fallback — 종횡비는 로드된 이미지의 naturalWidth/Height 로 보정됨. */
export const DEFAULT_MAP_META: MapImageMeta = { aspectRatio: 0, defaultScale: 1 };

export const MAP_MIN_SCALE = 1;
export const MAP_MAX_SCALE = 4;
