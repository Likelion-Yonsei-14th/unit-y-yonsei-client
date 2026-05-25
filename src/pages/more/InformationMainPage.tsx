import { useNavigate } from 'react-router-dom';
import { ServiceCard } from '../../components/service/ServiceCard';
import TopBar from '../../components/common/TopBar';
import BottomNav from '../../components/common/BottomNav';
import chevronRight from '../../../public/svg/Chevron_Right_MD.svg'; // 공지사항 꺾쇠 아이콘
import { useEffect, useState } from 'react';
import { getNotices } from '../../apis/more';
import type { Notice } from '../../apis/types/more';

const mockData = {
  supportServiceList: [
    { id: 1, title: "분실물 안내", description: "습득 분실물 확인", thumbnail: "/character/lostfound-character.svg" },
    { id: 2, title: "배리어프리 이동 동선", description: "휠체어 이동 약자 안내 지도", thumbnail: "/character/barrier-free-character.svg" },
    { id: 3, title: "만족도 평가 및 리뷰", description: "대동제 웹서비스가 만족스러우셨나요?", thumbnail: "/character/review-1-character.svg" },
    { id: 4, title: "만든이들", description: "IT창업동아리 멋쟁이사자처럼 연세 14기 🦁", thumbnail: "/character/maker-character.svg" }
  ]
};

export const InformationMainPage = () => {
  const navigate = useNavigate();
  const [notices, setNotices] = useState<Notice[]>([]);

  useEffect(() => {
  getNotices()
    .then((res) => {
      setNotices(res.data.slice(0, 3));
    })
    .catch((error) => {
      console.error("공지사항을 불러오지 못했습니다.", error);
    });
}, []);

  const serviceRoutes: Record<number, string> = {
    1: '/more/lost-found',
    2: '/more/barrier-free',
    3: '/more/review',
    4: '/more/makers',
  };

  return (
     <div className="min-h-dvh bg-white">
      <div className="sticky top-0 z-20 bg-white">
        <TopBar title="정보" showBackButton />
      </div>
      
      {/* 메인 스크롤 영역 (상/하단바 제외 남은 영역 꽉 채우기) */}
      <main className="flex-1 overflow-y-auto pb-[80px] pb-[100px]"> {/* 하단바 높이만큼 하단 여백(pb) 확보 */}
        
        {/* 2. 공지사항 섹션 (흰색 배경) */}
        <section className="bg-white px-[16px] pt-[12px] pb-[12px]">
          <div className="flex items-center justify-between mb-[16px]">
            <h2 className="text-heading-2">공지사항</h2>
            <button
              onClick={() => navigate("/more/notices")}
              className="flex items-center text-body-1 text-[#1E53FF]"
            >
              전체보기
              <svg className="w-[16px] h-[16px] ml-[2px]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>

          <div className="flex flex-col">
            {notices.map((notice) => (
          <div
            key={notice.noticeId}
            onClick={() =>
              navigate(`/more/notice/${notice.noticeId}`, {
                state: notice,
              })
            }
            className="flex flex-col py-[16px] border-b border-[#EDEEF0] cursor-pointer"
          >
            <div className="flex items-center justify-between w-full mb-[2px]">
              <div className="flex items-center gap-[8px]">
                {notice.isPinned && (
                  <span className="px-[6px] py-[2px] text-label text-[#1E53FF] bg-[#E9EEFF] rounded-full">
                    PIN
                  </span>
                )}
                <span className="text-heading-3">{notice.title}</span>
              </div>

              <img src={chevronRight} alt="이동" className="w-[24px] h-[24px]" />
            </div>

            <span className="text-caption text-[#4A5568]">{notice.date}</span>
          </div>
        ))}
          </div>
        </section>

        {/* 3. 지원 서비스 섹션 (흰색 배경) */}
        <section className="bg-white px-[16px] ">
          <h2 className="text-caption text-[#4A5568] py-[10px] ">지원 서비스</h2>
          
          <div className="flex flex-col gap-[12px]">
            {mockData.supportServiceList.map((service) => (
              <ServiceCard
                key={service.id}
                title={service.title}
                description={service.description}
                thumbnail={service.thumbnail}
                onClick={() => serviceRoutes[service.id] ? navigate(serviceRoutes[service.id]) : undefined}
              />
            ))}
          </div>
        </section>

      </main>

      {/* 4. 하단 네비게이션 바 */}
      <BottomNav />
      
    </div>
  );
};