import { cx } from './ui.jsx'

const ITEM_STATE = {
  idle: 'bg-bg border-border text-text-muted hover:border-primary',
  answered: 'bg-primary border-primary text-white',
  correct: 'bg-success border-success text-white',
  incorrect: 'bg-danger border-danger text-white',
}
const STATE_LABEL = { idle: 'chưa làm', answered: 'đã chọn', correct: 'đúng', incorrect: 'sai' }

/**
 * Bảng số câu, bấm để nhảy tới câu đó trong danh sách: dải cuộn ngang trên điện thoại,
 * cột dính bên trái từ 720px. `states`: mảng khóa của ITEM_STATE.
 */
export default function QuizNav({ states, footer }) {
  return (
    <div className="flex min-w-0 flex-col gap-2 rounded-[13px] border border-border bg-surface p-2.5 min-[720px]:sticky min-[720px]:top-[78px] min-[720px]:max-h-[calc(100vh-96px)] min-[720px]:w-[210px] min-[720px]:flex-shrink-0 min-[720px]:self-start min-[720px]:overflow-y-auto min-[720px]:p-3.5">
      <div className="text-[0.68rem] font-bold tracking-[0.03em] text-text-muted uppercase min-[720px]:mb-1">Danh sách câu hỏi</div>
      <div className="sh-scroll flex gap-1.5 overflow-x-auto p-0.5 min-[720px]:grid min-[720px]:grid-cols-5 min-[720px]:overflow-x-visible">
        {states.map((state, i) => (
          <button
            key={i}
            type="button"
            onClick={() => document.getElementById(`cau-${i + 1}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
            aria-label={`Câu ${i + 1}, ${STATE_LABEL[state]}`}
            className={cx(
              'h-[32px] w-[34px] flex-shrink-0 cursor-pointer rounded-lg border text-[0.78rem] font-bold min-[720px]:w-auto',
              ITEM_STATE[state]
            )}
          >
            {i + 1}
          </button>
        ))}
      </div>
      {footer}
    </div>
  )
}
