import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import TopBar from '../../components/common/TopBar';
import BottomNav from '../../components/common/BottomNav';

import { getNoticeDetail } from '../../apis/more';
import type { Notice } from '../../apis/types/more';

function NoticeDetailPage() {
  const { id } = useParams();
  const [notice, setNotice] = useState<Notice | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  useEffect(() => {
    if (!id) return;

    getNoticeDetail(Number(id))
      .then(res => {
        if (res.success) {
          setNotice(res.data);
        }
      })
      .finally(() => setIsLoading(false));
  }, [id]);

  const handleImageScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const scrollLeft = e.currentTarget.scrollLeft;
    const width = e.currentTarget.clientWidth;
    const newIndex = Math.round(scrollLeft / width);
    setCurrentImageIndex(newIndex);
  };

  if (isLoading) {
    return <div className="flex min-h-dvh items-center justify-center">불러오는 중...</div>;
  }

  if (!notice) {
    return <div className="flex min-h-dvh items-center justify-center">공지사항을 찾을 수 없습니다.</div>;
  }

  const images = notice.images && notice.images.length > 0
  ? notice.images.map((img) => img.imageUrl)
  : (notice.imageUrl ? [notice.imageUrl] : []);

  return (
    <div className="min-h-dvh bg-white">
      <div className="sticky top-0 z-20 bg-white">
        <TopBar title="공지사항" showBackButton />
      </div>

      <main className="flex-1 overflow-y-auto pb-[83px]">
        <section className="px-[24px] py-[8px] bg-white flex flex-col gap-[4px]">
          <h1 className="text-heading-2">{notice.title}</h1>
          <span className="text-caption text-[#ACB1BA]">
            {notice.createdAt.slice(0, 10)}
          </span>
        </section>

        {/* 다중 이미지 슬라이더 (스와이프) 영역 */}
        {images.length > 0 && (
          <section className="relative h-[496px] mt-[24px] bg-white">
            <div
              className="flex w-full h-full overflow-x-auto snap-x snap-mandatory scrollbar-hide"
              onScroll={handleImageScroll}
            >
              {images.map((url, index) => (
                <img
                  key={index}
                  src={url}
                  alt={`공지 이미지 ${index + 1}`}
                  className="w-full h-full flex-shrink-0 object-cover snap-center bg-[#EDEEF0]"
                />
              ))}
            </div>

            {/* 여러 장일 경우에만 우측 하단에 인디케이터 (1 / 3) 표시 */}
            {images.length > 1 && (
              <div className="absolute bottom-4 right-4 bg-black/60 text-white text-[12px] font-medium px-[10px] py-[4px] rounded-full backdrop-blur-sm">
                {currentImageIndex + 1} / {images.length}
              </div>
            )}
          </section>
        )}

        <section className="px-[24px] pt-[24px] pb-[20px] bg-white">
          <p className="text-body-2 whitespace-pre-line">{notice.content}</p>
        </section>

        {notice.instagramUrl && (
          <div className="px-[16px] pt-[24px] pb-[20px] bg-white">
            <button
              type="button"
              onClick={() => window.open(notice.instagramUrl, '_blank')}
              className="w-full h-[56px] rounded-[15px] flex items-center justify-center gap-[10px] text-white"
              style={{ background: 'linear-gradient(to right, #7052FF, #FF40A5)' }}
            >
              <img src="/svg/iconoir_instagram.svg" alt="" className="w-[24px] h-[24px]" />
              공지 인스타그램 바로가기
            </button>
          </div>
        )}
      </main>

      <BottomNav />
    </div>
  );
}

export default NoticeDetailPage;