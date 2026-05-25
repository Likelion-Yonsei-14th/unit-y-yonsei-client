import type { PerformanceResponse, CurrentPerformanceResponse, PerformanceDetailResponse, PerformanceSetlistResponse, PerformanceImageResponse, CheerMessageRequest, CheerMessageResponse, PerformanceTimetableResponse} from './types/performance'; 
import { axiosInstance } from './axiosInstance'; 

// 공연 목록 조회 API

export const getPerformances = async () => {
  const response = await axiosInstance.get<PerformanceResponse>('/api/performances');
  return response.data.data;
};

// 현재 공연 조회 API

export const getCurrentPerformance = async () => {
  const response = await axiosInstance.get<CurrentPerformanceResponse>('/api/performances/live-stages');
  return response.data.data;
};

// 공연 상세 정보 조회 API

export const getPerformanceDetail = async (id: number) => {
  const response = await axiosInstance.get<PerformanceDetailResponse>(`/api/performances/${id}`);
  return response.data.data;
};

// 공연 셋리스트 목록 조회 API

export const getPerformanceSetlist = async (id: number) => {
  const response = await axiosInstance.get<PerformanceSetlistResponse>(`/api/performances/${id}/setlists`);
  return response.data.data;
};

// 공연 이미지 목록 조회 API

export const getPerformanceImages = async (id: number) => {
  const response = await axiosInstance.get<PerformanceImageResponse>(`/api/performances/${id}/images`);
  return response.data.data;
};

// 응원 메시지 등록 API

export const postCheerMessage = async (id: number, body: CheerMessageRequest) => {
  const response = await axiosInstance.post<CheerMessageResponse>(`/api/performances/${id}/cheer-messages`, body);
  return response.data.data;
};

// 공연 타임테이블 조회 API

export const getPerformanceTimetable = async () => {
  const response = await axiosInstance.get<PerformanceTimetableResponse>('/api/performances/timetable');
  return response.data.data;
};