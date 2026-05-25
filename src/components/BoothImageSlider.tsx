import { useState } from "react";

type BoothImageSliderProps = {
  images: string[];
};

function BoothImageSlider({ images }: BoothImageSliderProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [startX, setStartX] = useState(0);

  const movePrev = () => {
    setCurrentIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const moveNext = () => {
    setCurrentIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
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

  return (
    <div
      className="relative h-[260px] overflow-hidden bg-[#EDEEF0]"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div
        className="flex h-full transition-transform duration-300"
        style={{
          transform: `translateX(-${currentIndex * 100}%)`,
        }}
      >
        {images.map((imageUrl, index) => (
          <div key={index} className="h-full w-full shrink-0">
            <img
              src={imageUrl}
              alt={`부스 이미지 ${index + 1}`}
              className="h-full w-full object-contain"
            />
          </div>
        ))}
      </div>

      {images.length > 1 && (
        <div className="absolute bottom-[16px] left-[24px] flex items-center gap-[4px]">
          {images.map((_, index) => (
            <button
              key={index}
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
      )}
    </div>
  );
}

export default BoothImageSlider;