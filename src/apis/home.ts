import { axiosInstance } from "./axiosInstance";

export const getCurrentPerformance = async () => {
  const res = await axiosInstance.get(
    "/api/home/current-performance"
  );

  return res.data;
};

export const getPopularBooths = async () => {
  const res = await axiosInstance.get("/api/home/popular-booths");
  return res.data;
};