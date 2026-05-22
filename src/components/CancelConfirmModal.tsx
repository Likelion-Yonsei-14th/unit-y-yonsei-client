type CancelConfirmModalProps = {
  onCancel: () => void;
  onKeep: () => void;
};

function CancelConfirmModal({ onCancel, onKeep }: CancelConfirmModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center px-[16px] pt-[66px] shadow-[0_1px_4px_rgba(0,0,0,0.08)]">
      <div className="w-full rounded-[14px] bg-white px-[24px] py-[20px]">
        <p className="text-body-1">
          💡 예약을 취소할까요? 취소 후에는 다시 예약해야 해요.
          <p className="text-body-1 ml-[24px]">
            현재 대기 순서는 유지되지 않습니다.
          </p>
        </p>

        <div className="mt-[12px] flex gap-[12px] items-center justify-center">
          <button
            type="button"
            onClick={onCancel}
            className="h-[47px] flex-1 px-[24px] py-[12px] rounded-[8px] bg-[#EDEEF0] text-body-1 text-[#4A5568]"
          >
            취소하기
          </button>

          <button
            type="button"
            onClick={onKeep}
            className="h-[47px] flex-1 px-[20px] py-[12px] rounded-[8px] bg-[#1E53FF] text-body-1 text-white"
          >
            예약 유지하기
          </button>
        </div>
      </div>
    </div>
  );
}

export default CancelConfirmModal;