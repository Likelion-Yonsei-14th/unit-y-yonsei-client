# 2026 연세대학교 대동제 프론트엔드

멋쟁이사자처럼 14기 대동제 웹사이트 클라이언트 레포지토리입니다.

## Mock 모드 (서버 없이 배포)

축제 종료 후 운영 서버(`https://api.jellyu-yonsei.com`)와 S3가 내려가도 사이트가 동작하도록,
실데이터 스냅샷을 정적 파일로 번들해 두고 mock 모드로 서빙할 수 있습니다.

### 켜는 법

환경변수 `VITE_USE_MOCK=true` 만 주면 됩니다. (빌드 타임에 읽습니다.)

- **Vercel**: Project → Settings → Environment Variables 에서 `VITE_USE_MOCK = true` 추가
  (예: Production 환경에만 지정) 후 재배포. 변수를 빼면 다시 실서버를 호출합니다.
- **로컬 확인**: `VITE_USE_MOCK=true npm run build && npm run preview`
  (또는 `VITE_USE_MOCK=true npm run dev`)

### 동작 방식

- `src/apis/axiosInstance.ts` 가 `VITE_USE_MOCK==='true'` 일 때 커스텀 axios 어댑터
  (`src/apis/mock/`)를 끼웁니다. 모든 기존 API 호출부는 그대로 둡니다.
- GET 요청은 `public/mock/api/**` 의 스냅샷 JSON으로 응답합니다. `/api/booths` 의
  날짜·구역·푸드트럭 필터와 `/api/booths/search` 는 스냅샷을 클라이언트에서 필터링합니다.
- 예약(생성/조회/취소/수정)은 세션 메모리에 상태를 들고 있어 새로고침 전까지
  `생성 → 내 예약 조회 → 취소`가 실제처럼 동작합니다. (새로고침 시 초기화)
- 이미지는 `public/mock/images/` 에 받아 두었고, 스냅샷 JSON의 S3 URL은
  `/mock/images/...` 로 치환되어 있어 외부 의존이 없습니다.

### 데이터 갱신

스냅샷 원본은 서버 레포의 `client-mock/` 이며, 이미지 재다운로드/URL 치환은
`scripts/fetch-mock-images.sh` 로 (운영 S3가 살아있을 때) 다시 받을 수 있습니다.
