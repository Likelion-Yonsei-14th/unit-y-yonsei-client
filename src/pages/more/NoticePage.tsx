import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import TopBar from '../../components/common/TopBar';
import BottomNav from '../../components/common/BottomNav';
import TabBar from '../../components/common/TabBar';
import chevronRight from '../../../public/svg/Chevron_Right_MD.svg';

import { getNotices } from '../../apis/more';
import type { Notice } from '../../apis/types/more';


const tabs = [
  { id: 'BLUERUN', label: '블루런' },
  { id: 'BOOTH', label: '부스' },
  { id: 'PERFORMANCE', label: '공연' },
  { id: 'OTHERS', label: '기타' },
];



function NoticePage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('BLUERUN');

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


  const handleTabChange = (id: string) => {
    setActiveTab(id);
  };

  const filteredNotices = notices
  .filter((notice) => notice.category === activeTab)
  .sort((a, b) => (b.isPinned ? 1 : 0) - (a.isPinned ? 1 : 0));

  if (isLoading) return <div className="flex min-h-dvh items-center justify-center">로딩 중...</div>;

  return (
    <div className="min-h-dvh bg-white">
      <div className="sticky top-0 z-20 bg-white">
        <TopBar title="공지사항" showBackButton />
      </div>

      <TabBar tabs={tabs} activeTab={activeTab} onTabChange={handleTabChange} />

      <main className="flex-1 overflow-y-auto pb-[83px]">
        <div className="bg-white px-[16px]">
          {filteredNotices.length > 0 ? (
            filteredNotices.map((notice) => (
              <button
                key={notice.noticeId}
                type="button"
                onClick={() => navigate(`/more/notice/${notice.noticeId}`, { state: { notice } })}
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