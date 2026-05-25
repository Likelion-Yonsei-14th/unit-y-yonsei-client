// src/apis/more.ts
import { axiosInstance } from './axiosInstance';
import type{ 
  NoticeListResponse, 
  LostItemListResponse, 
  BarrierFreeListResponse, 
  ReviewResponse,
  ReviewRequest,
  NoticeDetailResponse
} from './types/more';

const BASE_URL = 'https://api.jellyu-yonsei.com/api';

/**
 * 공지사항 전체 목록 조회
 */
export const getNotices = async () => {
  const response = await axiosInstance.get<NoticeListResponse>(`${BASE_URL}/notices`);
  return response.data;
};

/**
 * 분실물 전체 목록 조회
 */
export const getLostItems = async () => {
  const response = await axiosInstance.get<LostItemListResponse>(`${BASE_URL}/lost-items`);
  return response.data;
};

/**
 * 배리어프리 정보 목록 조회
 * @param facilityType 선택적 필터 (예: 'TOILET')
 */
export const getBarrierFreeInfos = async (facilityType?: string) => {
  // Query Parameter가 있을 경우 주소 뒤에 붙여서 호출
  const url = facilityType 
    ? `${BASE_URL}/barrier-free-infos?facilityType=${facilityType}`
    : `${BASE_URL}/barrier-free-infos`;
    
  const response = await axiosInstance.get<BarrierFreeListResponse>(url);
  return response.data;
};

export const postReview = async (body: ReviewRequest) => {
  const response = await axiosInstance.post<ReviewResponse>(
    "https://api.jellyu-yonsei.com/api/info/reviews",
    body
  );

  return response.data.data;
};

export const getNoticeDetail = async (noticeId: number) => {
  const response = await axiosInstance.get<NoticeDetailResponse>(
    `${BASE_URL}/notices/${noticeId}`
  );

  return response.data;
};