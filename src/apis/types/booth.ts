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
  profileComplete: boolean;

  representativeMenus: string[];
  waitingCount: number;
  thumbnailUrl: string;
  isFoodTruck: boolean;
  notice: string;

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
};

export type PageResponse<T> = {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  hasNext: boolean;
};

export type BoothListResponse = {
  success: boolean;
  data: PageResponse<BoothResponse>;
  error: {
    code: string;
    message: string;
  } | null;
};

export type BoothDetailResponse = BoothResponse;

export type BoothDetailApiResponse = {
  success: boolean;
  data: BoothDetailResponse;
  error: {
    code: string;
    message: string;
  } | null;
};

export interface ReservableBoothResponse {
  id: number;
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
  waitingCount: number;
  representativeMenus: string[];
  thumbnailUrl: string;
  isFoodTruck: boolean;
  notice: string;
}

export type MenuResponse = {
  id: number;
  boothId: number;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  isSoldOut: boolean;
  displayOrder: number;
};

export type MenuListResponse = {
  success: boolean;
  data: MenuResponse[];
  error: {
    code: string;
    message: string;
  } | null;
};

export type BoothImageResponse = {
  id: number;
  boothId: number;
  imageUrl: string;
  displayOrder: number;
};

export type BoothImageListResponse = {
  success: boolean;
  data: BoothImageResponse[];
  error: { code: string; message: string } | null;
};