/**
 * 부스 핀의 borderRadius 를 짧은 변에 비례해 결정.
 *
 * 백양로(1:3.55) 같이 캔버스 종횡비가 길쭉한 섹션에서는 핀의 css 폭이 한 자리수
 * 픽셀까지 줄어 고정 6px 곡률이 변보다 커져 타원처럼 렌더되던 문제가 있다.
 * 짧은 변의 20% 까지만 곡률을 허용해 사각형 형태를 유지한다.
 * (admin: features/booth-layout/utils/pin-radius.ts 이식)
 */
export function computePinRadius(pxW: number, pxH: number): number {
  const shorter = Math.min(pxW, pxH);
  // 사각형에 가깝게: 곡률 상한을 2px 로 낮춰 거의 직각 모서리를 유지.
  return Math.max(0, Math.min(2, shorter * 0.15));
}
