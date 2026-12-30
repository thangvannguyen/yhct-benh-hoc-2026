import { Link } from 'react-router-dom'
import { letterFor, sourceLabel } from '../lib/quiz.js'
import { lessonShortOf } from '../lib/data.js'
import { cx } from './ui.jsx'
import LessonIcon from './LessonIcon.jsx'

/** Chuyển **đoạn in đậm** trong chuỗi thành <strong>. */
function richText(s) {
  return s.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith('**') ? <strong key={i}>{part.slice(2, -2)}</strong> : part
  )
}

const NOTE = {
  doubt: { badge: 'đáp án đề cần xem lại', title: 'Đáp án của đề có thể chưa đúng — nên hỏi lại giảng viên' },
  missing: { badge: 'đáp án bổ sung', title: 'Đề không ghi đáp án cho câu này' },
  info: { title: 'Lưu ý' },
}

/** Nhãn cạnh câu hỏi, báo trước độ tin cậy của đáp án mà không lộ đáp án. */
function AnswerBadge({ question }) {
  const badge = NOTE[question.note?.kind]?.badge
  if (!badge) return null
  return (
    <span className="inline-block rounded-full border border-warning bg-warning-soft px-2 font-sans py-[2px] align-middle text-[0.68rem] font-bold whitespace-nowrap text-warning">
      {badge}
    </span>
  )
}

// Trình bày danh sách theo web Hóa sinh: đúng/sai chỉ đổi màu chữ, không tô nền;
// nền chỉ hiện khi rê chuột hoặc khi đang chọn lúc làm bài kiểm tra.
const OPTION_STATE = {
  idle: 'text-text enabled:hover:bg-primary-soft',
  selected: 'bg-primary-soft font-bold text-primary-dark',
  correct: 'font-bold text-success',
  incorrect: 'text-danger line-through',
}

function Option({ index, text, state, onClick }) {
  return (
    <button
      type="button"
      disabled={!onClick}
      onClick={onClick}
      aria-pressed={state === 'selected'}
      className={cx(
        '-mx-[7px] flex cursor-pointer gap-1.5 rounded-md px-[7px] py-1 text-left font-[inherit] text-[1rem] leading-relaxed disabled:cursor-default',
        OPTION_STATE[state]
      )}
    >
      <span className="flex-shrink-0 font-bold">{letterFor(index)}.</span>
      <span>
        {text}
        {state === 'correct' && <span className="sr-only"> (đáp án đúng)</span>}
        {state === 'incorrect' && <span className="sr-only"> (bạn chọn, sai)</span>}
      </span>
    </button>
  )
}

/** Tờ giấy chứa danh sách câu hỏi. */
export function QuestionSheet({ icon, title, children }) {
  return (
    <div className="rounded-card border border-border bg-surface p-7 font-serif shadow-soft max-[470px]:px-5 max-[470px]:py-6">
      {title && (
        <h1 className="m-0 mb-[22px] text-center text-[1.08rem] font-bold tracking-[0.02em] uppercase">
          {icon && <LessonIcon icon={icon} />} {title}
        </h1>
      )}
      {children}
    </div>
  )
}

const RESULT_TAG = {
  correct: ['✔ Đúng', 'bg-success-soft text-success'],
  incorrect: ['✘ Sai', 'bg-danger-soft text-danger'],
  empty: ['Chưa trả lời', 'bg-warning-soft text-warning'],
}

/**
 * Một câu trong danh sách. `order` là thứ tự hiển thị phương án (chỉ số gốc), `picked`
 * là chỉ số gốc đã chọn. `reveal` = khoá lựa chọn, hiện đúng/sai và giải thích.
 * `result` (trang kết quả): khóa của RESULT_TAG.
 * id `cau-<num>` để bảng số câu (QuizNav) nhảy tới.
 */
export function QuestionBlock({ question, num, order, picked, reveal, onPick, showTopic, result, showBadge = true }) {
  const stateOf = (i) => {
    if (!reveal) return i === picked ? 'selected' : 'idle'
    if (i === question.correct) return 'correct'
    return i === picked ? 'incorrect' : 'idle'
  }
  const [resultText, resultClass] = RESULT_TAG[result] || []
  return (
    <section
      id={`cau-${num}`}
      className="mb-[22px] scroll-mt-[84px] border-b border-dashed border-border pb-5 last:mb-0 last:border-0 last:pb-0"
    >
      {(showTopic || result) && (
        <div className="mb-1.5 flex items-center justify-between gap-2 font-sans text-[0.72rem] font-bold">
          <span className="text-primary uppercase">{question.topicInfo.short}</span>
          {result && <span className={cx('rounded-full px-2.5 py-0.5', resultClass)}>{resultText}</span>}
        </div>
      )}
      <h2 className="m-0 mb-2.5 text-[1.04rem] font-bold leading-relaxed">
        Câu {num}: {question.text} {showBadge && <AnswerBadge question={question} />}
      </h2>
      <div className="flex flex-col gap-[7px]">
        {(order || question.options.map((_, i) => i)).map((orig, pos) => (
          <Option
            key={orig}
            index={pos}
            text={question.options[orig]}
            state={stateOf(orig)}
            onClick={reveal ? undefined : () => onPick(orig)}
          />
        ))}
      </div>
      {reveal && <Explanation question={question} />}
    </section>
  )
}

function Panel({ icon, title, tone, children }) {
  const warn = tone === 'warning'
  return (
    <div className={cx('rounded-[13px] border px-4 py-3.5', warn ? 'border-warning bg-warning-soft' : 'border-border bg-surface-2')}>
      <div
        className={cx(
          'mb-1.5 flex items-center gap-1.5 text-[0.78rem] font-bold tracking-[0.03em] uppercase',
          warn ? 'text-warning' : 'text-primary'
        )}
      >
        <LessonIcon icon={icon} /> {title}
      </div>
      <div className="flex flex-col gap-1.5 text-[0.9rem] leading-relaxed text-text">{children}</div>
    </div>
  )
}

/** Giải thích, ghi chú về đáp án, mẹo ghi nhớ, liên kết bài học và nguồn đề — hiện sau khi trả lời. */
function Explanation({ question }) {
  const { note, explain, tip, refs } = question
  return (
    <div className="animate-fade-up mt-3.5 flex flex-col gap-2.5 font-sans">
      <Panel icon="svg:y-tuong" title="Giải thích">
        <p className="m-0">{explain}</p>
        {note && (
          <p className="m-0">
            <b className={note.kind === 'info' ? 'text-text' : 'text-warning'}>{NOTE[note.kind].title}:</b> {richText(note.body)}
          </p>
        )}
      </Panel>
      <Panel icon="svg:nao" title="Mẹo ghi nhớ" tone="warning">
        <p className="m-0">{tip}</p>
      </Panel>
      <p className="m-0 text-[0.8rem] text-text-muted">
        {refs.map((ref) => (
          <Link key={ref} to={`/learn/${ref}`} className="mr-3 font-semibold text-primary underline-offset-2 hover:underline">
            Xem bài {lessonShortOf(ref.split('/')[0])} ›
          </Link>
        ))}
        Nguồn: {sourceLabel(question)}
      </p>
    </div>
  )
}
