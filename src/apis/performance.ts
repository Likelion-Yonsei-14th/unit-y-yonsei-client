import type { PerformanceResponse, CurrentPerformanceResponse } from './types/performance'; 
import { axiosInstance } from './axiosInstance'; 

// 공연 목록 조회 API

export const getPerformances = async () => {
  const response = await axiosInstance.get<PerformanceResponse>('https://api.jellyu-yonsei.com/api/performances');
  return response.data.data;
};

// 현재 공연 조회 API

export const getCurrentPerformance = async () => {
  const response = await axiosInstance.get<CurrentPerformanceResponse>('https://api.jellyu-yonsei.com/api/performances/current');
  return response.data.data;
}