interface ArtistCardProps {
  performanceId: number;
  artistNameKor: string;
  artistNameEng: string;
  imageUrl?: string;
  isLive?: boolean;
}

export default function ArtistCard({
  artistNameKor,
  artistNameEng,
  imageUrl,
  isLive = false // 값이 안 들어오면 ARTIST 모드로 동작
}: ArtistCardProps) {

const badgeText = isLive ? "NOW" : "ARTIST";



  return (
    // 1. 전체 카드 컨테이너 (고정 높이, 모서리 둥글게, 넘치는 이미지 자르기)
    <div className="relative w-full h-[226px] rounded-[16px] overflow-hidden shadow-sm">
      
      {/* 2. 배경 이미지 (absolute로 꽉 채우고 비율 유지) */}
      {/* 폴백 자산은 PerformanceCard 와 같은 jellyu 캐릭터(prod 에 이미 배포된 SVG)를
          재활용 — broken icon 방지. 자기 비교로 폴백 자체 404 시의 무한 onError 루프 차단. */}
      <img
        src={imageUrl || "/performance/jellyu-pose-3.svg"}
        alt={`${artistNameKor} 프로필 사진`}
        className="absolute inset-0 w-full h-full object-cover"
        onError={(e) => {
          const img = e.currentTarget;
          if (!img.src.endsWith("/performance/jellyu-pose-3.svg")) {
            img.src = "/performance/jellyu-pose-3.svg";
          }
        }}
      />

      {/* 3. 그라데이션 오버레이 (텍스트 가독성을 위해 아래쪽을 어두운 보라색으로 덮음) */}
      {/* from-[#7052FF] (아래쪽 진함) -> to-transparent (위쪽 투명) */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#7052FF]/90 via-[#7052FF]/30 to-transparent" />

      {/* 4. 내부 콘텐츠 영역 (flex-col과 justify-between으로 위아래 끝으로 밀어냄) */}
      <div className="absolute inset-0 flex flex-col justify-between p-[16px]">
        
        {/* 상단 ARTIST 뱃지 */}
        <div className="self-start rounded-full bg-[#FF40A5] px-[8px] py-[1px]">
          <span className="text-label text-white leading-none tracking-wider">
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