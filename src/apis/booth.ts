import { axiosInstance } from "./axiosInstance";
import type { BoothDetailApiResponse, BoothImageListResponse, BoothListResponse, MenuListResponse } from "./types/booth";

type GetBoothsParams = {
  date?: number;
  sector?: string;
  isFoodTruck?: boolean;
  isFood?: boolean;
  page?: number;
  size?: number;
};

export const getBooths = async (params: GetBoothsParams) => {
  const response = await axiosInstance.get<BoothListResponse>("/api/booths", {
    params: {
      page: 0,
      size: 100,
      ...params,
    },
  });

  return response.data.data.content;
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

export const createReservation = async ({
  boothId,
  bookerName,
  phoneNumber,
  partySize,
  pin,
  privacyConsent,
}: {
  boothId: number;
  bookerName: string;
  phoneNumber: string;
  partySize: number;
  pin?: string;
  privacyConsent: boolean;
}) => {
  const response = await axiosInstance.post(
    `/api/reservations/booths/${boothId}`,
    {
      bookerName,
      phoneNumber,
      partySize,
      pin,
      privacyConsent,
    }
  );

  return response.data.data;
};

export const cancelReservation = async ({
  id,
  bookerName,
  phoneNumber,
  pin,
}: {
  id: number;
  bookerName: string;
  phoneNumber: string;
  pin?: string;
}) => {
  const response = await axiosInstance.patch(`/api/reservations/${id}/status`, {
    bookerName,
    phoneNumber,
    pin,
  });

  return response.data.data;
};

export const updateReservation = async ({
  id,
  bookerName,
  phoneNumber,
  pin,
  newBookerName,
  newPhoneNumber,
  newPartySize,
}: {
  id: number;
  bookerName: string;
  phoneNumber: string;
  pin?: string;
  newBookerName?: string;
  newPhoneNumber?: string;
  newPartySize?: number;
}) => {
  const response = await axiosInstance.patch(`/api/reservations/${id}`, {
    bookerName,
    phoneNumber,
    pin,
    newBookerName,
    newPhoneNumber,
    newPartySize,
  });

  return response.data.data;
};

export const searchBooths = async (keyword: string) => {
  const response = await axiosInstance.get<BoothListResponse>(
    "/api/booths/search",
    {
      params: {
        keyword,
        page: 0,
        size: 100,
      },
    }
  );

  return response.data.data.content;
};

export const getBoothMenus = async (boothId: number) => {
  const response = await axiosInstance.get<MenuListResponse>(
    `/api/booths/${boothId}/menus`
  );

  return response.data.data;
};

export const getFestivalDay = async () => {
  const response = await axiosInstance.get("/api/booths/festival-day");

  return response.data.data;
};

export const postBoothClick = async (boothId: number) => {
  const response = await axiosInstance.post(`/api/booths/${boothId}/clicks`);

  return response.data.data;
};

export const getBoothImages = async (boothId: number) => {
  const response = await axiosInstance.get<BoothImageListResponse>(
    `/api/booths/${boothId}/images`
  );

  return response.data.data;
};