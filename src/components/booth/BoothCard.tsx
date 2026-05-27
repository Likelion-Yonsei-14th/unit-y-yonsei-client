export type WaitingStatus =  "대기중" | "예약 취소" | "입장 완료";

type BoothCardProps = {
  title: string;
  location?: string;
  waiting?: string;
  waitingStatus?: WaitingStatus;
  department: string;
  boothNumber?: string | number | null;
  tags: string[];
  rank?: number;
  showArrow?: boolean;
  imageUrl?: string;
  onClick?: () => void;
};

function BoothCard({
  title,
  location,
  waiting,
  waitingStatus,
  department,
  boothNumber,
  tags,
  rank,
  imageUrl,
  onClick,
}: BoothCardProps) {
  const isTopRank = rank === 1;

  const waitingStatusStyle = {
    "대기중": "bg-[#FFF8E0] text-[#FFB020]",
    "예약 취소": "bg-[#EDEEF0] text-[#4A5568]",
    "입장 완료": "bg-[#E0FFF3] text-[#00C070]",
  };

  const getWaitingStyle = (waiting?: string) => {
  if (!waiting) {
    return "bg-[#FFF8E0] text-[#FFB020]";
  }

  const count = Number(waiting.replace(/[^0-9]/g, ""));

  if (count <= 5) {
    return "bg-[#E0FFF3] text-[#00C070]";
  }

  if (count <= 8) {
    return "bg-[#FFF8E0] text-[#FFB020]";
  }

  return "bg-[#FFF0EC] text-[#FF5A36]";
};

  return (
    <div
      onClick={onClick}
      className={`relative rounded-[0.88rem] shadow-[0_1px_4px_rgba(0,0,0,0.08)] ${
        isTopRank
          ? "bg-linear-to-r from-[#1E53FF] to-[#7052FF] p-px"
          : "bg-white border border-[#EDEEF0]"
      }`}
    >
      {rank && (
        <img
          src={`/booth/rank${rank}.svg`}
          alt=""
          className="absolute top-2 left-2 z-10 w-4.5 h-4.5"
        />
      )}

      <div className="flex min-h-[115px] overflow-hidden bg-white rounded-[0.88rem]">
        <div className="w-[92px] h-[115px] shrink-0 items-center justify-center bg-linear-to-r from-[#E9EEFF] to-[#F1EEFF] flex overflow-hidden">
            <img
              src={imageUrl || "/character/booth-character.svg"}
              alt=""
              className={imageUrl ? "h-full w-full object-cover" : "h-[87px] w-[80px] object-contain"}
            />
        </div>

        <div className="flex flex-1 flex-col justify-center px-3 py-3">          
          <div className="flex items-center gap-1">
            <p
              className={`line-clamp-2 text-body-1 ${
                tags.length > 0 ? "max-w-[160px]" : "max-w-[193px]"
              }`}
            >
              {title}
            </p>          
            <div className="absolute right-[12px] shrink-0">
            {waiting && (
              <span
                className={`
                  rounded-full
                  px-[0.5rem]
                  py-[0.06rem]
                  text-label
                  shrink-0
                  ${getWaitingStyle(waiting)}
                `}
              >
                {waiting}
              </span>
            )}

            {waitingStatus && (
              <span className={` rounded-full px-[0.5rem] py-[0.06rem] shrink-0 text-label ${waitingStatusStyle[waitingStatus]}`}>
                {waitingStatus}
              </span>
            )}
          </div>
          </div>

          <p className="mt-1 text-caption text-[#4A5568]">
            {department}
            {location ? ` · ${location}` : ""}
            {boothNumber ? ` 부스 #${boothNumber}` : ""}
          </p>

          <div className="mt-1.5 flex gap-1">
            {tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-[#EDEEF0] px-2 py-0.5 text-label text-[#4A5568]"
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

export default BoothCard;
