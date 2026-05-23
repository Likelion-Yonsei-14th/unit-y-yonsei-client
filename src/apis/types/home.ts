export type CurrentPerformance = {
  id: number;
  performanceName: string;
  startTime: string;
  endTime: string;
  performanceStatus: string;
  performanceCategory: string;
  hashtag1: string;
  hashtag2: string;
  hashtag3: string;
  youtubeUrl: string;
  instagramUrl: string;
  locationId: number;
  locationName: string;
};

export type PopularBooth = {
  rank: number;
  boothId: number;
  clickCount: number;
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
  isReservable: boolean;
  representativeMenus: string[];
  waitingCount: number;
  thumbnailUrl: string;
};