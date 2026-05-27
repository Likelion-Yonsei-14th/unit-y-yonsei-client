export const JellyU3 = () => (
  <img
    src="/performance/jellyu-pose-3.svg"
    alt="젤리유 포즈 3"
    className="w-[58px] h-[53px] shrink-0 aspect-[58/53]"
  />
);
type PerformanceCardProps = {
  title: string;
  time: string;
  location: string;
  tags: string[];
  isLive?: boolean;
  imageUrl?: string | null;
};

function PerformanceCard({
  title,
  time,
  location,
  tags,
  isLive = false,
  imageUrl,
}: PerformanceCardProps) {
  return (
    <div
      className={` h-[97px] rounded-[0.88rem] shadow-[0_1px_4px_rgba(0,0,0,0.08)] ${
        isLive
          ? "bg-gradient-to-r from-[#7052FF] to-[#FF40A5] p-[0.0625rem]"
          : "bg-[#EDEEF0]"
      }`}
    >
      <div
        className={`flex h-full overflow-hidden rounded-[0.82rem] ${
          isLive ? "bg-gradient-to-r from-[#F1EEFF] to-[#FFECF6]" : "bg-white"
        }`}
      >
        <div
          className={`flex w-[5rem] shrink-0 items-center justify-center ${
            isLive
              ? "bg-white"
              : "bg-gradient-to-r from-[#F1EEFF] to-[#FFECF6] p-[0.0625rem]"
          }`}
        >
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={title}
              className="h-full w-full object-cover"
            />
          ) : (
            <JellyU3 />
          )}
        </div>

          <div className="flex flex-1 flex-col justify-center px-[0.75rem] py-[0.75rem]">          <div className="flex items-center gap-[0.5rem]">
            {isLive && (
              <span className="rounded-full bg-[#FF40A5] px-[0.5rem] py-[0.06rem] text-label text-white">
                LIVE
              </span>
            )}

            <p className="text-body-1">{title}</p>
          </div>

          <p className="mt-[0.25rem] text-caption text-[#4A5568]">
            {time} · {location}
          </p>

          <div className="mt-[0.38rem] flex gap-[0.25rem]">
            {tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full px-[0.5rem] py-[0.125rem] text-label bg-[#FFECF6] text-[#FF40A5]"
              >
                #{tag}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default PerformanceCard;
