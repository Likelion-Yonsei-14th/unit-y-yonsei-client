import React, { useEffect, useState } from 'react';
import { getPerformanceImages } from '../../apis/performance';

// 외부에서 카드를 부를 때 넣어줘야 할 데이터 타입
interface ArtistCardProps {
  performanceId: number; // API 호출을 위해 ID를 받습니다.  
  artistNameKor: string; // 한글 이름 (예: 터치드)
  artistNameEng: string; // 영문 이름 (예: Touched)
  isLive?: boolean;
}

export default function ArtistCard({
  performanceId,
  artistNameKor,
  artistNameEng,
  isLive = false // 값이 안 들어오면 ARTIST 모드로 동작
}: ArtistCardProps) {

const [imageUrl, setImageUrl] = useState<string>("/dummy-artist.jpg");
const badgeText = isLive ? "NOW" : "ARTIST";

// ✨ 카드가 화면에 나타날 때 딱 한 번, 자기 이미지를 서버에 요청합니다.
  useEffect(() => {
    const fetchImage = async () => {
      try {
        const images = await getPerformanceImages(performanceId);
        
        // 서버에서 이미지가 정상적으로 왔고, 배열이 비어있지 않다면
        if (images && images.length > 0) {
          // 첫 번째 이미지(또는 'BACKGROUND' 타입 등 필요한 조건)를 배경으로 설정합니다.
          setImageUrl(images[0].imageUrl); 
        }
      } catch (error) {
        console.error(`${artistNameKor}의 이미지를 불러오지 못했습니다.`, error);
      }
    };

    fetchImage();
    }, [performanceId, artistNameKor]); // performanceId가 바뀌면 새로운 이미지를 불러옵니다.


  return (
    // 1. 전체 카드 컨테이너 (고정 높이, 모서리 둥글게, 넘치는 이미지 자르기)
    <div className="relative w-full h-[200px] rounded-[16px] overflow-hidden shadow-sm">
      
      {/* 2. 배경 이미지 (absolute로 꽉 채우고 비율 유지) */}
      <img
        src={imageUrl}
        alt={`${artistNameKor} 프로필 사진`}
        className="absolute inset-0 w-full h-full object-cover"
      />

      {/* 3. 그라데이션 오버레이 (텍스트 가독성을 위해 아래쪽을 어두운 보라색으로 덮음) */}
      {/* from-[#7052FF] (아래쪽 진함) -> to-transparent (위쪽 투명) */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#7052FF]/90 via-[#7052FF]/30 to-transparent" />

      {/* 4. 내부 콘텐츠 영역 (flex-col과 justify-between으로 위아래 끝으로 밀어냄) */}
      <div className="absolute inset-0 flex flex-col justify-between p-[16px]">
        
        {/* 상단 ARTIST 뱃지 */}
        <div className="self-start rounded-full bg-[#FF40A5] px-[12px] py-[4px]">
          <span className="text-[10px] font-bold text-white leading-none tracking-wider">
            {badgeText}
          </span>
        </div>

        {/* 하단 아티스트 이름 정보 */}
        <div className="flex flex-col gap-[2px]">
          <span className="text-[24px] font-bold text-white leading-tight drop-shadow-md">
            {artistNameKor}
          </span>
          <span className="text-[14px] font-medium text-white/90 leading-tight drop-shadow-md">
            {artistNameEng}
          </span>
        </div>
      </div>
    </div>
  );
}