import { useEffect, useState } from 'react';
import { useLocation, useParams } from 'react-router-dom';
import TopBar from '../../components/common/TopBar';
import BottomNav from '../../components/common/BottomNav';

import { getNotices } from '../../apis/more';
import type { Notice } from '../../apis/types/more';

export default function NoticeDetailPage() {
  const { id } = useParams();
  const location = useLocation();

  // 목록에서 넘겨준 state가 있으면 바로 쓰고, 없으면 null
  const [notice, setNotice] = useState<Notice | null>(location.state as Notice || null);
  const [isLoading, setIsLoading] = useState(!notice); // state가 없으면 로딩 켜기

  // 새로고침 등으로 state가 날아갔을 때 전체 목록을 불러와서 내 id 찾기
  useEffect(() => {
    if (!notice && id) {
      getNotices()
        .then(res => {
          if (res.success) {
            const found = res.data.find(n => n.id === Number(id));
            setNotice(found || null);
          }
        })
        .finally(() => setIsLoading(false));
    }
  }, [id, notice]);

  if (isLoading) return <div className="flex min-h-screen items-center justify-center">불러오는 중...</div>;
  if (!notice) return <div className="flex min-h-screen items-center justify-center">공지사항을 찾을 수 없습니다.</div>;

  return (
    <div className="flex flex-col min-h-screen">
      <TopBar title="공지사항" showBackButton />

      <main className="flex-1 overflow-y-auto pb-[83px]">

        {/* 제목 + 날짜 */}
        <section className="px-[24px] py-[8px] bg-white flex flex-col gap-[4px]">
          <h1 className="text-heading-2">{notice.title}</h1>
          <span className="text-caption text-[#ACB1BA]">{notice.date}</span>
        </section>

        {/* 이미지 렌더링 (명세서상 배열이 아니라 1개의 imageUrl이므로 단일 이미지로 변경) */}
        {notice.hasImage && notice.imageUrl && (
          <section className="h-[496px] mt-[24px] bg-white">
            <div className="w-full h-full overflow-hidden bg-[#EDEEF0]">
              <img
                src={notice.imageUrl}
                alt="공지 이미지"
                className="w-full h-full object-cover"
              />
            </div>
          </section>
        )}

        

        {/* 본문 내용 */}
        <section className="px-[24px] pt-[24px] pb-[20px] bg-white">
          <p className="text-body-2 whitespace-pre-line">{notice.content}</p>
        </section>

        {/* 인스타그램 바로가기 버튼 */}
        <div className="px-[16px] pt-[24px] pb-[20px] bg-white">
          <button
            type="button"
            onClick={() => window.open(mockNotice.instagramUrl, '_blank')}
            className="w-full h-[56px] rounded-[15px] flex items-center justify-center gap-[10px] text-white"
            style={{ background: 'linear-gradient(to right, #7052FF, #FF40A5)' }}
          >
            <img src="/svg/iconoir_instagram.svg" alt="" className="w-[24px] h-[24px]" />
            공지 인스타그램 바로가기
          </button>
        </div>

      </main>

      <BottomNav />
    </div>
  );
}
