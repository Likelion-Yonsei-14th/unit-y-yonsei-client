import { Link } from "react-router-dom";
import { useEffect, useState } from "react";

const banners = [
  {
    id: 1,
    image: "/home/banner1.svg",
    link: "/",
  },
  {
    id: 2,
    image: "/home/banner2.png",
    link: "/booth",
  },
  {
    id: 3,
    image: "/home/banner3.png",
    link: "/reservation",
  },
  {
    id: 4,
    image: "/home/banner4.png",
    link: "/performance",
  },
];

function HomeBanner() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [startX, setStartX] = useState(0);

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

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    setStartX(e.touches[0].clientX);
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    const endX = e.changedTouches[0].clientX;
    const diff = startX - endX;

    if (diff > 50) {
      moveNext();
    }

    if (diff < -50) {
      movePrev();
    }
  };

  useEffect(() => {
  const interval = setInterval(() => {
    setCurrentIndex((prev) =>
      prev === banners.length - 1 ? 0 : prev + 1
    );
  }, 2000);

  return () => clearInterval(interval);
}, []);

  return (
    <div
      className="relative h-[280px] overflow-hidden"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div
        className="flex h-full transition-transform duration-300"
        style={{
          transform: `translateX(-${currentIndex * 100}%)`,
        }}
      >
        {banners.map((banner) => (
          <Link
            to={banner.link}
            key={banner.id}
            className="h-full w-full shrink-0"
          >
            <img
              src={banner.image}
              alt="배너"
              className="h-full w-full object-cover"
            />
          </Link>
        ))}
      </div>

    <div className="absolute bottom-[16px] left-[24px] flex items-center gap-[4px]">        {banners.map((banner, index) => (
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