
export type Notice = {
  noticeId: number;
  title: string;
  content: string;
  instagramUrl: string;
  hasImage: boolean;
  imageUrl: string | null;
  isPinned: boolean;
  category: "BLUERUN" | "BOOTH" | "PERFORMANCE" | "OTHERS";
  viewCount: number;
  performanceId: number | null;
  boothId: number | null;
  date: string;
  createdAt: string;
  updatedAt: string;
  images: {
    id: number;
    imageUrl: string;
    displayOrder: number;
    createdAt: string;
  }[];
};

export type NoticeDetailResponse = {
  success: boolean;
  data: Notice;
  error: { code: string; message: string } | null;
};

export type NoticeListResponse = {
  success: boolean;
  data: Notice[];
  error: { code: string; message: string } | null;
}

// ====== 2. 분실물 (Lost Item) ======
export type LostItem = {
  id: number;
  name: string;
  location: string;
  date: string;
  has_image: boolean; // 명세서 스네이크 케이스 주의
  description: string;
  image_url: string | null; // 명세서 스네이크 케이스 주의
  status: "STORED" | "RETRIEVED" | string; // 보관중 등 상태
  found_location_id: number | null;
  storage_location_id: number | null;
}

export type LostItemListResponse = {
  success: boolean;
  data: LostItem[];
  error: { code: string; message: string } | null;
}

// ====== 3. 배리어프리 (Barrier Free) ======
export type BarrierFreeInfo = {
  id: number;
  title: string;
  content: string;
  guideMapImageUrl: string | null;
  facilityType: "TOILET" | "RAMP" | string; // 화장실, 경사로 등 구분
  displayOrder: number;
  mapLocationId: number;
}

export type BarrierFreeListResponse = {
  success: boolean;
  data: BarrierFreeInfo[];
  error: { code: string; message: string } | null;
}

export type ReviewRequest = {
  rating: number;
  content: string;
};

export type ReviewResponse = {
  success: boolean;
  data: {
    id: number;
    rating: number;
    content: string;
    instagramUrl: string;
    createdAt: string;
  };
  error: { code: string; message: string } | null;
};