// 공연 정보 1개에 대한 타입
export type Performance = {
  id: number;
  performanceName: string;
  performanceDescription?: string;
  performanceDate?: number; // live-stages 응답에 없을 수 있음
  startTime: string; // 예: "18:00"
  endTime: string;
  performanceCategory: string;
  lineupName?: string; // live-stages 응답에 없을 수 있음
  hashtag1: string | null;
  hashtag2: string | null;
  hashtag3: string | null;
  youtubeUrl: string | null;
  instagramUrl: string | null;
  performanceStatus: string;
  locationId: number;
  locationName: string;
}

// 서버에서 보내주는 전체 응답(Response)에 대한 타입
export type PerformanceResponse = {
  success: boolean;
  data: Performance[]; // data 안에 Performance 배열이 들어있음
  error: { code: string; message: string } | null;
}

export type LivePerformance = {
  source: string;
  performance: Performance;
};


export type CurrentPerformanceResponse = {
  success: boolean;
  data: LivePerformance[];
  error: { code: string; message: string } | null;
}

export type PerformanceDetailResponse = {
  success: boolean;
  data: Performance; // 단건 조회이므로 배열([])아님
  error: { code: string; message: string } | null;
}

// 셋리스트 단일 항목 타입 정의
export type PerformanceSetlist = {
  id: number;
  performanceId: number;
  songTitle: string; // 곡명
  singerName: string; // 가수/아티스트명
  songOrder: number; // 곡 순서
  note: string; // 비고
}

// 셋리스트 목록 조회 API 응답 타입 
export type PerformanceSetlistResponse = {
  success: boolean;
  data: PerformanceSetlist[];
  error: { code: string; message: string } | null;
}

// 공연 이미지 단일 항목 타입 정의 
export type PerformanceImage = {
  id: number;
  performanceId: number;
  imageUrl: string;    // S3 등 서버에 저장된 이미지 주소
  imageOrder: number;  // 이미지 정렬 순서
  imageType: "PROFILE" | "BACKGROUND" | string; // 이미지 타입 (예시 참고)
}

// 공연 이미지 목록 조회 API 응답 타입 (data가 배열([])로 옴)
export type PerformanceImageResponse = {
  success: boolean;
  data: PerformanceImage[];
  error: { code: string; message: string } | null;
}

// 응원 메시지 등록 API 요청 시 서버에 보내는 데이터 구조
export type CheerMessageRequest = {
  setlistId: number; // 셋리스트 아이템의 id 번호
  message: string;   // 응원 메시지 내용
}

// 응원 메시지 등록 성공 시 서버가 돌려주는 데이터 구조
export type CheerMessageResponse = {
  success: boolean;
  data: {
    id: number;
    performanceId: number;
    performanceName: string;
    setlistId: number;
    singerName: string;
    songTitle: string;
    message: string;
    displayStatus: "VISIBLE" | string;
    createdAt: string;
  };
  error: { code: string; message: string } | null;
}


// 공연 타임테이블 조회 API 응답 타입 
export type PerformanceTimetableResponse = {
  success: boolean;
  data: Performance[]; // 공연 배열
  error: { code: string; message: string } | null;
}