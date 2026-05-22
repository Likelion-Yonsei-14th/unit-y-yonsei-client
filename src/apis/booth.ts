import { axiosInstance } from "./axiosInstance";
import type { BoothDetailApiResponse, BoothListResponse } from "./types/booth";

type GetBoothsParams = {
  date?: number;
  sector?: string;
  isFoodTruck?: boolean;
  isFood?: boolean;
};

export const getBooths = async (params: GetBoothsParams) => {
  const response = await axiosInstance.get<BoothListResponse>("/api/booths", {
    params,
  });

  return response.data.data;
};

export const getBoothDetail = async (id: number) => {
  const response = await axiosInstance.get<BoothDetailApiResponse>(
    `/api/booths/${id}`
  );

  return response.data.data;
};

export const getReservableBooths = async () => {
  const response = await axiosInstance.get("/api/booths/reservable");

  return response.data.data;
};

export const getMyReservations = async ({
  bookerName,
  phoneNumber,
  pin,
}: {
  bookerName: string;
  phoneNumber: string;
  pin?: string;
}) => {
  const response = await axiosInstance.post("/api/reservations/my", {
    bookerName,
    phoneNumber,
    pin,
  });

  return response.data.data;
};
