import { useParams } from "react-router-dom";
import { useState, useEffect } from "react";
import BottomNav from "../../components/common/BottomNav";
import TopBar from "../../components/common/TopBar";

import { 
  getPerformanceDetail, 
  getPerformanceImages, 
  getPerformanceSetlist,
  postCheerMessage // 🟢 API 함수 로드
} from "../../apis/performance";
import type { 
  Performance, 
  PerformanceImage, 
  PerformanceSetlist 
} from "../../apis/types/performance";



function PerformanceDetailPage() {
  const { id } = useParams<{ id: string }>();
  
  // UI 관련 State
  const [isOpen, setIsOpen] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 응원 관련 입력 데이터 State (곡 정보는 ID와 제목을 함께 관리)
  const [selectedSong, setSelectedSong] = useState<{ id: number; title: string } | null>(null);
  const [cheerMessage, setCheerMessage] = useState("");

  // 서버 데이터 State
  const [detailData, setDetailData] = useState<Performance | null>(null);
  const [images, setImages] = useState<PerformanceImage[]>([]);
  const [setlists, setSetlists] = useState<PerformanceSetlist[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const formatTime = (time: string) => {
    return time.slice(0, 5);
  };

  // 데이터 통합 로드
  useEffect(() => {
    const fetchAllData = async () => {
      if (!id) return;
      setIsLoading(true);

      try {
        const [detailRes, imagesRes, setlistsRes] = await Promise.all([
          getPerformanceDetail(Number(id)),
          getPerformanceImages(Number(id)),
          getPerformanceSetlist(Number(id)),
        ]);

        if (detailRes) setDetailData(detailRes);
        if (imagesRes) setImages(imagesRes);
        if (setlistsRes) setSetlists(setlistsRes);

      } catch (error) {
        console.error("데이터를 불러오는데 실패했습니다.", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchAllData();
  }, [id]);

  // 메시지 전송 로직
  const handleSend = async () => {
    if (!selectedSong) {
      alert("가장 좋았던 곡을 선택해주세요!");
      return;
    }
    if (!cheerMessage.trim()) {
      alert("응원 메시지를 입력해주세요!");
      return;
    }

    setIsSubmitting(true);
    try {
      // 명세서 규격인 { setlistId, message } 형태로 body 구성하여 전송
      await postCheerMessage(Number(id), {
        setlistId: selectedSong.id,
        message: cheerMessage
      });
      
      // 전송 성공 후 인터랙션 처리
      setIsSent(true);
      setIsReviewOpen(false);
      setCheerMessage(""); 
      setSelectedSong(null); 
      setTimeout(() => setIsSent(false), 5000);
    } catch (error) {
      console.error("응원 메시지 전송 실패:", error);
      alert("메시지 전송에 실패했습니다. 다시 시도해주세요.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) return <div className="flex min-h-dvh items-center justify-center">정보를 불러오는 중입니다...</div>;
  if (!detailData) return <div className="flex min-h-dvh items-center justify-center">공연 정보를 찾을 수 없습니다.</div>;

  const tags = [detailData.hashtag1, detailData.hashtag2, detailData.hashtag3].filter(Boolean) as string[];

  return (
    <div className="min-h-dvh bg-white">
      <div className="sticky top-0 z-20 bg-white">
        <TopBar title="공연 상세" showBackButton />
      </div>

      <main className="flex-1 overflow-y-auto scrollbar-hide pb-[100px]">
        <div className="sticky top-4 z-50 px-4">
          <div
            className={`transition-all duration-500 ${
              isSent ? "opacity-100 translate-y-0 h-auto mb-0" : "opacity-0 -translate-y-2 pointer-events-none h-0 overflow-hidden"
            }`}
          >
            <div className="w-full px-6 py-5 bg-indigo-50 rounded-2xl shadow-[0px_1px_4px_0px_rgba(0,0,0,0.08)] outline outline-1 outline-offset-[-1px] outline-indigo-500 flex justify-start items-start gap-3">
              <span className="leading-6">💌</span>
              <p className="text-body-1 text-[#1F242C]">
                보내주신 소중한 응원이 공연팀에게 잘 전달되었습니다!
              </p>
            </div>
          </div>
        </div>
        
        {/* 이미지 출력 */}
        {images.length > 0 ? (
          <img src={images[0].imageUrl} alt={`${detailData.performanceName} 사진`} className="w-full h-[240px] object-cover" />
        ) : (
          <div className="w-full h-[240px] bg-gray-200 flex items-center justify-center text-gray-400">이미지가 없습니다</div>
        )}

        {/* 정보 헤더 */}
        <div className="w-full px-4 py-6 bg-white flex flex-col gap-4 font-suit">
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2">
              <h2 className="text-heading-2">{detailData.performanceName}</h2>
              <div className="flex gap-1">
                {tags.map((tag) => (
                  <span key={tag} className="px-2.5 py-1 bg-[#FFECF6] rounded-full text-[#FF40A5] text-body-2">
                    #{tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <div className="text-heading-3 text-[#4A5568]">{detailData.locationName}</div>
              <div className="flex items-center gap-1 pb-0 text-body-2 text-[#4A5568]">
                <img src="/performance/icon-clock.svg" alt="시계" />
                <span>{formatTime(detailData.startTime)} ~ {formatTime(detailData.endTime)}</span>
              </div>

              <div className="flex flex-col gap-1">
                {detailData.instagramUrl && (
                  <a href={detailData.instagramUrl} target="_blank" rel="noreferrer" className="flex items-center gap-1 w-fit">
                    <img src="/performance/icon-instagram.svg" alt="인스타" />
                    <span className="px-2 py-0.5 bg-gray-100 rounded-full text-caption text-[#4A5568] hover:bg-gray-200">Instagram</span>
                  </a>
                )}
                {detailData.youtubeUrl && (
                  <a href={detailData.youtubeUrl} target="_blank" rel="noreferrer" className="flex items-center gap-1 pt-1.5 w-fit">
                    <img src="/performance/icon-youtube.svg" alt="유튜브" />
                    <span className="px-2 py-0.5 bg-gray-100 rounded-full text-caption text-[#4A5568] hover:bg-gray-200">YouTube</span>
                  </a>
                )}
              </div>
            </div>

            <p className="text-body-2 whitespace-pre-wrap">{detailData.performanceDescription}</p>
          </div>
        </div>
        
        <div className="w-full h-[12px] bg-[var(--secondary,#EDEEF0)]"></div>
        
        {/* 셋리스트 */}
        <div className="w-full px-4 py-5 bg-white inline-flex flex-col justify-start items-start gap-3.5">
          <div className="justify-start text-heading-3">셋리스트</div>

          {setlists.length > 0 ? (
            <div className="flex flex-col justify-start w-full gap-1.5">
              {setlists.map((song, index) => {
                const badgeStyles = [
                  { bg: "bg-[#E9EEFF]", text: "text-[#1E53FF]" },
                  { bg: "bg-[#F1EEFF]", text: "text-[#7052FF]" },
                  { bg: "bg-[#FFECF6]", text: "text-[#FF40A5]" },
                ];
                const { bg, text } = badgeStyles[index % 3];

                return (
                  <div key={song.id} className="w-full px-4 py-3 bg-white rounded-2xl outline outline-1 outline-offset-[-1px] outline-[#EDEEF0] inline-flex justify-start items-center gap-3.5 overflow-hidden">
                    <div className={`size-4 ${bg} rounded-full flex justify-center items-center gap-2.5`}>
                      <div className={`text-center justify-start ${text} text-label leading-4`}>{index + 1}</div>
                    </div>
                    <div className="inline-flex flex-col justify-start items-start">
                      <div className="justify-start text-body-1">{song.songTitle}</div>
                      <div className="justify-start text-caption">{song.singerName}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-body-2 text-gray-500 py-2">등록된 셋리스트가 없습니다.</p>
          )}
        </div>

        {/* 응원 구역 및 드롭다운 */}
        <div className="inline-flex w-full flex-col items-center justify-start gap-4 bg-white px-4 mt-4">
          {isReviewOpen && (
            <div className="flex w-full overflow-hidden flex-col items-start justify-center gap-4 rounded-2xl bg-white p-6 shadow-[0px_1px_4px_0px_rgba(0,0,0,0.08)] outline outline-1 outline-offset-[-1px] outline-gray-100">
              <div className="flex self-stretch flex-col items-start justify-start gap-3">
                <div className="line-clamp-1 text-heading-3">💕 공연팀에게 응원 보내기</div>
              </div>

              <div className="flex self-stretch flex-col items-start justify-start gap-2">
                <div className="self-stretch text-body-1">가장 좋았던 곡</div>
                <div className="relative inline-flex self-stretch items-center justify-start gap-4 rounded-[10px] bg-white">
                  <div className="flex flex-1 flex-col items-start justify-start gap-0.5">
                    <div
                      onClick={() => setIsOpen(!isOpen)}
                      className={`inline-flex self-stretch cursor-pointer items-center justify-between rounded-[10px] bg-white px-3.5 py-3 outline outline-1 outline-offset-[-1px] ${isOpen ? "outline-blue-600" : "outline-gray-100"}`}
                    >
                      {/* 상태 구조 변경에 따라 안전하게 표기 */}
                      <div className="text-body-2 ">{selectedSong ? selectedSong.title : "곡명 선택"}</div>
                      <div className={`size-4 transition-transform ${isOpen ? "rotate-180" : ""}`}>
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M4 6L8 10L12 6" stroke="#A1A1AA" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                      </div>
                    </div>

                    {isOpen && setlists.length > 0 && (
                      <div className="absolute top-[110%] z-10 flex self-stretch w-full flex-col items-center justify-start overflow-hidden rounded-[10px] bg-white outline outline-1 outline-offset-[-1px] outline-blue-600 shadow-lg">
                        {setlists.map((song, index) => (
                          <div
                            key={song.id}
                            onClick={() => {
                              // 보낼 때 필요한 id와 화면용 제목을 통째로 꽂아 넣음
                              setSelectedSong({ id: song.id, title: song.songTitle });
                              setIsOpen(false);
                            }}
                            className={`flex self-stretch cursor-pointer items-start justify-start gap-4 px-3.5 py-3 hover:bg-indigo-50 ${index === 0 ? "rounded-t-[10px]" : ""} ${index === setlists.length - 1 ? "rounded-b-[10px]" : ""}`}
                          >
                            <div className="text-body-2 leading-5">{song.songTitle}</div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex self-stretch flex-col items-start justify-start gap-2">
                <div className="self-stretch text-body-1">응원 메시지</div>
                <div className="inline-flex self-stretch items-start justify-start gap-2 rounded-lg bg-gray-100 px-5 py-3.5">
                  <textarea
                    value={cheerMessage}
                    onChange={(e) => setCheerMessage(e.target.value)} // 양방향 바인딩
                    className="flex-1 bg-transparent text-body-2 placeholder:text-[#ACB1BA] focus:outline-none resize-none"
                    placeholder="공연자에게 따뜻한 응원 메시지를 남겨주세요"
                    rows={3}
                  />
                </div>
              </div>
            </div>
          )}

          <button
            disabled={isSubmitting}
            onClick={() => {
              if (!isReviewOpen) setIsReviewOpen(true);
              else handleSend();
            }}
            className="inline-flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-indigo-500 px-5 py-2 transition-colors hover:bg-indigo-600 disabled:bg-indigo-300"
          >
            <div className="text-center text-heading-3 text-white">
              {isSubmitting ? "전송 중..." : "♥ 응원메세지 보내기"}
            </div>
          </button>
        </div>
      </main>

      <BottomNav />
    </div>
  );
}

export default PerformanceDetailPage;