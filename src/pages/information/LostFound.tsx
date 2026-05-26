import { useEffect, useMemo, useState } from "react";
import BottomNav from "../../components/common/BottomNav";
import SearchBar from "../../components/common/SearchBar";
import TopBar from "../../components/common/TopBar";

import { getLostItems } from "../../apis/more";
import type { LostItem } from "../../apis/types/more";





function LostFoundCard({ item }: { item: LostItem }) {

  // 실제 이미지가 있는지 판단
  const hasRealImage = item.has_image && item.image_url;

  return (
    <article className="w-full rounded-[14px] border border-[#EDEEF0] bg-white shadow-[0px_1px_4px_0px_rgba(0,0,0,0.08)] overflow-clip">
      <div className="flex items-center">
        
        <div
          className={`relative h-[96px] w-[80px] shrink-0 rounded-l-[14px] overflow-hidden flex items-center justify-center`}
          style={!hasRealImage ? {
            background: 'linear-gradient(129.80557109226518deg, rgb(233, 238, 255) 0%, rgb(241, 238, 255) 100%)',
          } : undefined}
        >
          <img
            src={hasRealImage ? item.image_url! : "/character/question-character.svg"}
            alt={item.name}
            className={hasRealImage ? "w-full h-full object-cover" : "max-w-none"}
            style={!hasRealImage ? {
              width: '136%',
              height: 'auto', 
              objectFit: 'contain',
            } : undefined}
            loading="lazy"
          />
        </div>

        <div className="flex flex-1 flex-col gap-[8px] h-full items-start justify-center p-[12px]">
          
          
          <div className="flex flex-col justify-center w-full h-[46px]">
            <div className="flex items-center justify-between w-full gap-2">
              <p className="text-body-1 text-[#0D0F12] truncate">
                {item.name}
              </p>
              {item.status === 'STORED' && (
                <span className="shrink-0 rounded-full bg-[#E9EEFF] px-[8px] py-px text-label text-[#1E53FF]">
                  보관중
                </span>
              )}
            </div>
            <p className="mt-[0.25rem] text-body-2 text-[#4A5568] truncate">
              {item.location}
            </p>
          </div>
          
          <div className="rounded-full bg-[#EDEEF0] px-[8px] py-px text-label text-[#4A5568]">
            {item.date}
          </div>
        </div>
      </div>
    </article>
  );
}

export default function LostFound() {
  const [searchTerm, setSearchTerm] = useState("");
// 4. 서버 데이터를 담을 State 추가
  const [lostItems, setLostItems] = useState<LostItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // 🟢 5. 화면이 켜질 때 분실물 API 호출
  useEffect(() => {
    getLostItems()
      .then((res) => {
        if (res.success) {
          setLostItems(res.data);
        }
      })
      .catch((error) => console.error("분실물 데이터를 불러오지 못했습니다.", error))
      .finally(() => setIsLoading(false));
  }, []);

    const filteredItems = useMemo(
    () =>
      lostItems.filter(
        (item) =>
          item.name.includes(searchTerm) || item.location.includes(searchTerm),
      ),
    [lostItems, searchTerm],
  );

  if (isLoading) {
      return <div className="min-h-dvh items-center justify-center">분실물 불러오는 중...</div>;
    }

  return (
    <div className="min-h-dvh bg-white">
      <div className="sticky top-0 z-20 bg-white touch-pan-y">
        <TopBar title="분실물 안내" showBackButton />
      </div>

      <div className="pb-[45px] overflow-y-auto no-scrollbar pb-[83px]">
        <div className="px-[16px] pt-[1rem] pb-[1rem] space-y-[1rem]">
          <section className="rounded-[14px] border border-[#FFB020] bg-[#FFF8E0] p-[1.5rem] shadow-[0px_1px_4px_0px_rgba(0,0,0,0.08)]">
            <div className="flex items-center gap-[0.75rem]">
              
              <div className="flex h-[2rem] w-[2rem] items-center justify-center rounded-[0.75rem] bg-[#FFF3D3]">
                <svg 
                  width="16" 
                  height="16" 
                  viewBox="0 0 24 24" 
                  fill="currentColor" 
                  xmlns="http://www.w3.org/2000/svg" 
                  className="text-[#1F242C]"
                >
                  <path 
                    fillRule="evenodd" 
                    clipRule="evenodd" 
                    d="M1.5 4.5a3 3 0 013-3h1.372c.86 0 1.61.586 1.819 1.42l1.105 4.423a1.875 1.875 0 01-.694 1.955l-1.293.97c-.135.101-.164.249-.126.352a11.285 11.285 0 006.697 6.697c.103.038.25.009.352-.126l.97-1.293a1.875 1.875 0 011.955-.694l4.423 1.105c.834.209 1.42.959 1.42 1.82V19.5a3 3 0 01-3 3h-2.25C8.552 22.5 1.5 15.448 1.5 6.75V4.5z" 
                  />
                </svg>
              </div>

              <p className="text-heading-3 text-[#1F242C]">
                총학생회 분실물 센터
              </p>
            </div>

            <div className="mt-[12px] rounded-[8px] bg-[#EDEEF0] px-[20px] py-[14px] text-heading-3">
              student2026@yonsei.ac.kr
            </div>

            <p className="mt-[12px] text-body-2 text-[#4A5568]">
              물건을 잃어버리셨나요? 위 번호로 연락주시면 분실물 등록 여부를 확인해드립니다.
            </p>
          </section>

          <SearchBar
            value={searchTerm}
            onChange={setSearchTerm}
            placeholder="분실물 검색"
          />

          <div>
            <p className="text-caption text-[#4A5568]">
              습득 분실물 목록
            </p>

            {filteredItems.length === 0 ? (
            <div className="flex flex-col items-center pt-20">
              <img
                src="/character/no-result-character.svg"
                alt=""
                className="w-[148px] h-[150px]"
              />

              <p className="mt-4 text-heading-2 text-[#4A5568]">
                검색 결과가 없어요
              </p>

              <p className="mt-1 text-caption text-[#9CA3AF]">
                다른 키워드로 검색해보세요
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-[12px]">
              {filteredItems.map((item) => (
                <LostFoundCard key={item.id} item={item} />
              ))}
            </div>
          )}
          </div>
        </div>
      </div>

      <BottomNav />
    </div>
  );
}