import { useEffect, useState } from "react";

import TopBar from "../../components/common/TopBar";
import BottomNav from "../../components/common/BottomNav";
import defaultMapImage from "../../assets/map2.png";

import { getBarrierFreeInfos } from "../../apis/more";
import type { BarrierFreeInfo } from "../../apis/types/more";

export default function BarrierFree() {
  const [isOpen, setIsOpen] = useState(false);

// 서버 데이터를 담을 State 추가
  const [infos, setInfos] = useState<BarrierFreeInfo[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // 화면이 켜질 때 API 호출
  useEffect(() => {
    getBarrierFreeInfos()
      .then((res) => {
        if (res.success) {
          // displayOrder(정렬 순서)에 맞게 정렬해서 세팅
          const sortedData = res.data.sort((a, b) => a.displayOrder - b.displayOrder);
          setInfos(sortedData);
        }
      })
      .catch((err) => console.error("배리어프리 정보를 불러오지 못했습니다.", err))
      .finally(() => setIsLoading(false));
  }, []);

  // FacilityType에 맞는 이모지 반환 함수
  const getFacilityIcon = (type: string) => {
    switch (type) {
      case "TOILET": return "🚻";
      case "PARKING": return "🚗";
      case "VIEWING_AREA": return "🎪";
      case "RAMP": return "♿";
      default: return "✅";
    }
  };

  if (isLoading) {
    return <div className="min-h-dvh items-center justify-center">정보를 불러오는 중...</div>;
  }

  // 서버 데이터 중 guideMapImageUrl이 있는 첫 번째 이미지를 지도로 사용 (없으면 기본 이미지)
  const currentMapImage = infos.find((info) => info.guideMapImageUrl)?.guideMapImageUrl || defaultMapImage;  

  return (
    <div className="min-h-dvh bg-white">
      <div className="sticky top-0 z-20 bg-white">
        <TopBar title="배리어프리 안내" showBackButton={true} />
      </div>
      
      {/* Main Content */}
      <div className="flex-1 overflow-y-auto px-[16px] pb-[83px]">
        <div className="py-[1rem]">
          {/* Info Card */}
          <div className="bg-[#E0FFF3] border border-[#00C070] rounded-[14px] px-[24px] py-[20px] shadow-[0px_1px_4px_0px_rgba(0,0,0,0.08)]">
            <div className="flex flex-col">
                <p className="text-body-1 break-words">
                  ♿ 모든 분들이 편안하게 대동제를 즐길 수 있도록 </p>
                  <p className="text-body-1 ml-[24px]">배리어프리 구역과 이동 동선을 안내드립니다.
                </p>
            </div>
          </div>

          {/* Map Section */}
          <div className="mt-[8px]">
            <p className="text-caption text-[#4A5568] py-[10px]">
              안내 지도
            </p>
            {/* relative 속성을 추가하여 내부 absolute 요소들의 기준점이 되도록 설정 */}
            <div className="bg-white border border-[#EDEEF0] rounded-[0.875rem] overflow-hidden relative">
              <div className="bg-[#E8E8E8] aspect-video flex items-center justify-center w-full h-full">
                <img
                  src={currentMapImage}
                  alt="배리어프리 안내 지도"
                  className="w-full h-full object-cover cursor-zoom-in"
                  onClick={() => setIsOpen(true)}
                />
              </div>

              {/* 1. 경사로 범례를 지도 안쪽(왼쪽 아래)으로 absolute 배치 */}
              <div className="absolute bottom-[1rem] left-[1rem] flex items-center gap-[0.375rem] z-10">
                <div className="bg-[#FF5A36] w-[1.5rem] h-[0.5rem] rounded-full" />
                <p className="text-caption text-[#0D0F12] font-regular">경사로</p>
              </div>

              {/* 확대 버튼 */}
              <button
                aria-label="지도 확대"
                onClick={() => setIsOpen(true)}
                className="absolute bottom-[1rem] right-[1rem] bg-black/40 p-[0.375rem] rounded-[0.375rem] cursor-pointer hover:bg-black/50 transition-colors z-10"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M15 3h6v6" />
                  <path d="M9 21H3v-6" />
                  <path d="M21 3l-7 7" />
                  <path d="M3 21l7-7" />
                </svg>
              </button>
            </div>
          </div>

          {/* Facilities Section */}
          <div className="pt-[8px]">
            <p className="text-caption text-[#4A5568] py-[10px]">
              배리어프리 시설
            </p>
            <div className="bg-white space-y-0">
              {infos.length > 0 ? (
                infos.map((info) => (
                  <div
                    key={info.id}
                    className="px-[6px] py-[10px] flex flex-col gap-[0.25rem] border-b border-[#EDEEF0]"
                  >
                
                  <div className="flex items-center gap-[0.25rem]">
                    <span>{getFacilityIcon(info.facilityType)}</span>
                    <p className="text-heading-3 text-[#0D0F12]">
                      {info.title}
                    </p>
                  </div>
                  <p className="text-body-2 text-[#4A5568] font-regular">
                    {info.content}
                  </p>
                </div>
              ))
              ) : (
                <div className="py-10 text-center text-body-2 text-gray-500">
                  현재 배리어프리 시설 정보를 준비 중이에요.
                  <br/> 추후 업데이트 될 예정입니다.
                </div>
                )}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Navigation */}
      <BottomNav />
      
      {/* Image lightbox modal */}
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80"
          role="dialog"
          aria-modal="true"
          onClick={() => setIsOpen(false)}
        >
          {/* 모달 닫기 버튼 */}
          <button
            className="absolute top-[1.5rem] right-[1.5rem] bg-white/20 p-[0.375rem] rounded-full z-10 hover:bg-white/30 transition-colors"
            onClick={(e) => {
              e.stopPropagation();
              setIsOpen(false);
            }}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
          
          <div className="w-full h-full p-4 flex items-center justify-center">
            <img
              src={currentMapImage}
              alt="배리어프리 안내 지도 확대"
              className="max-w-full max-h-full object-contain rounded-[0.5rem]"
              onClick={(e) => e.stopPropagation()}
            />
          </div>
        </div>
      )}
    </div>
  );
}