import { useEffect, useState } from "react";

type Banner = {
  id: number;
  imageUrl: string;
  linkUrl: string;
  displayOrder: number;
};

function HomeBanner() {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [startX, setStartX] = useState(0);

  useEffect(() => {
    fetch("/api/home/banners")
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setBanners(data.data);
        }
      });
  }, []);

  const movePrev = () => {
    setCurrentIndex((prev) =>
      prev === 0 ? banners.length - 1 : prev - 1
    );
  };

  const moveNext = () => {
    setCurrentIndex((prev) =>
      prev === banners.length - 1 ? 0 : prev + 1
    );
  };

  const handleClick = () => {
    const url = banners[currentIndex]?.linkUrl;
    if (url) {
      window.location.href = url;
    }
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    setStartX(e.touches[0].clientX);
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    const endX = e.changedTouches[0].clientX;
    const diff = startX - endX;

    if (diff > 50) moveNext();
    if (diff < -50) movePrev();
  };

  if (banners.length === 0) {
    return null;
  }

  return (
    <div
      className="relative h-[17.5rem] overflow-hidden"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div
        className="flex h-full transition-transform duration-300"
        style={{ transform: `translateX(-${currentIndex * 100}%)` }}
      >
        {banners.map((banner) => (
          <button
            key={banner.id}
            type="button"
            onClick={handleClick}
            className="h-full w-full shrink-0"
          >
            <img
              src={banner.imageUrl}
              alt="메인 배너"
              className="h-full w-full object-cover"
            />
          </button>
        ))}
      </div>

      <div className="absolute bottom-6 left-6 flex items-center gap-[0.25rem]">
        {banners.map((banner, index) => (
          <button
            key={banner.id}
            type="button"
            onClick={() => setCurrentIndex(index)}
          >
            <img
              src={
                currentIndex === index
                  ? "/home/banner index-selected.svg"
                  : "/home/banner index-unselected.svg"
              }
              alt=""
            />
          </button>
        ))}
      </div>
    </div>
  );
}

export default HomeBanner;