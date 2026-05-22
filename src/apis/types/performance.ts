// 공연 정보 1개에 대한 타입
export type Performance = {
  id: number;
  performanceName: string;
  performanceDate: number;
  startTime: string; // 예: "18:00"
  endTime: string;
  performanceCategory: string;
  lineupName: string;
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

export type CurrentPerformanceResponse = {
  success: boolean;
  data: Performance | null; 
  error: { code: string; message: string } | null;
}