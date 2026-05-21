import { PerformanceResponse } from './types/performance'; 
import { axiosInstance } from './axiosInstance'; 

// 공연 목록 조회 API

export const getPerformances = async () => {
  const response = await axiosInstance.get<PerformanceResponse>('https://api.jellyu-yonsei.com/api/performances');
  return response.data.data;
};