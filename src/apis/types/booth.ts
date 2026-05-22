export type BoothResponse = {
  id: number;
  adminId: number;
  name: string;
  organization: string;
  description: string;
  date: number;
  openTime: string;
  closeTime: string;
  sector: string;
  location: number;
  status: string;
  isFood: boolean;
  instagram: string;
  isReservable: boolean;
  account: string;
  locationId: number;
  profileComplete: boolean;
  waitingCount: number;
};

export type BoothListResponse = {
  success: boolean;
  data: BoothResponse[];
  error: {
    code: string;
    message: string;
  } | null;
};


export type BoothDetailResponse = BoothResponse & {
  representativeMenus: string[];
  thumbnailUrl: string;
  mapLocation: {
    id: number;
    locationName: string;
    sector: string;
    mapX: number;
    mapY: number;
    width: number;
    height: number;
    locationType: string;
    displayOrder: number;
    displayStatus: string;
    createdAt: string;
    updatedAt: string;
  };
  isFoodTruck: boolean;
  notice: string;
};

export type BoothDetailApiResponse = {
  success: boolean;
  data: BoothDetailResponse;
  error: {
    code: string;
    message: string;
  } | null;
};