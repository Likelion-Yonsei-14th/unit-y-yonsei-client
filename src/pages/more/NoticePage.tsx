import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import TopBar from '../../components/common/TopBar';
import BottomNav from '../../components/common/BottomNav';
import TabBar from '../../components/common/TabBar';
import FilterChip from '../../components/common/FilterChip';
import chevronRight from '../../../public/svg/Chevron_Right_MD.svg';

import { getNotices } from '../../apis/more';
import type { Notice } from '../../apis/types/more';


const tabs = [
  { id: '5/26', label: '5/26 블루런' },
  { id: '5/27', label: '5/27 송도' },
  { id: '5/28', label: '5/28 신촌' },
  { id: '5/29', label: '5/29 신촌' },
];

const filterChips = ['전체', '부스', '공연'];


function NoticePage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('5/26');
  const [activeFilter, setActiveFilter] = useState('전체');

  // 서버 데이터를 담을 State
  const [notices, setNotices] = useState<Notice[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // API 데이터 불러오기
  useEffect(() => {
    getNotices()
      .then((res) => {
        if (res.success) setNotices(res.data);
      })
      .catch((err) => console.error(err))
      .finally(() => setIsLoading(false));
  }, []);

  const showFilterChips = activeTab !== '5/26';

  const handleTabChange = (id: string) => {
    setActiveTab(id);
    setActiveFilter('전체');
  };

  // 탭과 필터에 맞게 데이터 걸러내기 및 고정공지(isPinned) 정렬
  const filteredNotices = notices
    .filter((notice) => {
      // API의 date 포맷(예: '2026-05-26')과 탭의 id('5/26')를 매칭합니다.
      // (백엔드에서 날짜가 정확히 어떻게 오는지 확인 후 수정이 필요할 수 있습니다)
      const matchDate = notice.date.includes(activeTab.replace('5/', '05-')) || notice.date.includes(activeTab);

      // 카테고리 매칭 (백엔드 스펙에 따라 'BOOTH', 'PERFORMANCE' 등으로 변경 필요)
      const matchCategory =
        activeFilter === '전체' ? true :
        activeFilter === '부스' ? notice.category === 'BOOTH' :
        activeFilter === '공연' ? notice.category === 'PERFORMANCE' : true;

      // 5/26탭은 필터가 없으므로 날짜만 매칭
      return showFilterChips ? (matchDate && matchCategory) : matchDate;
    })
    // isPinned가 true인 것을 위로 올림
    .sort((a, b) => (b.isPinned ? 1 : 0) - (a.isPinned ? 1 : 0));

  if (isLoading) return <div className="flex min-h-dvh items-center justify-center">로딩 중...</div>;

  return (
    <div className="min-h-dvh bg-white">
      <div className="sticky top-0 z-20 bg-white">
        <TopBar title="공지사항" showBackButton />
      </div>

      <TabBar tabs={tabs} activeTab={activeTab} onTabChange={handleTabChange} />

      <main className="flex-1 overflow-y-auto pb-[83px]">
        {showFilterChips && (
          <div className="flex gap-[10px] px-[16px] py-[16px] bg-white">
            {filterChips.map((chip) => (
              <FilterChip
                key={chip}
                label={chip}
                selected={activeFilter === chip}
                onClick={() => setActiveFilter(chip)}
              />
            ))}
          </div>
        )}

        <div className="bg-white px-[16px]">
          {filteredNotices.length > 0 ? (
            filteredNotices.map((notice) => (
              <button
                key={notice.id}
                type="button"
                onClick={() => navigate(`/more/notice/${notice.id}`, { state: { notice } })}
                className="flex flex-col gap-[8px] py-[16px] border-b border-[#EDEEF0] w-full text-left"
            >
              <div className="flex items-center justify-between w-full">
                <div className="flex items-center gap-[8px]">
                  {notice.isPinned && (
                    <span className="px-[8px] py-[1px] text-label text-[#1E53FF] bg-[#E9EEFF] rounded-full">
                      NEW
                    </span>
                  )}
                  <span className="text-heading-3">{notice.title}</span>
                </div>
                <img src={chevronRight} alt="이동" className="w-[24px] h-[24px]" />
              </div>
              <span className="text-caption text-[#ACB1BA]">{notice.date}</span>
            </button>
          ))
          ) : (
            <div className="py-10 text-center text-gray-500">등록된 공지사항이 없습니다.</div>
          )}
        </div>
      </main>

      <BottomNav />
    </div>
  );
}

export default NoticePage;