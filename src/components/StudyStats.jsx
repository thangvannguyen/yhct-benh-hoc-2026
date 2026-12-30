import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ALL_IDS, countResults, recentDays, studyStreak, weakTopics } from '../lib/quiz.js'
import { getQuizDays, getQuizHistory } from '../lib/storage.js'
import LessonIcon from './LessonIcon.jsx'
import { cx } from './ui.jsx'

const DAYS = 14

function Figure({ label, value, unit }) {
  return (
    <div>
      <div className="text-[0.8rem] text-text-muted">{label}</div>
      <div className="text-[1.55rem] leading-tight font-extrabold">
        {value}
        <span className="ml-0.5 text-[0.9rem] font-semibold text-text-muted">{unit}</span>
      </div>
    </div>
  )
}

/** Cột số câu đã trả lời mỗi ngày. Rê chuột hoặc chạm vào cột để đọc số của ngày đó. */
function DailyChart({ days }) {
  const [active, setActive] = useState(null)
  const max = Math.max(...days.map((d) => d.count), 1)
  const d = days[active ?? days.length - 1]
  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
        <h3 className="m-0 text-[0.92rem] font-bold">Số câu mỗi ngày</h3>
        <span className="text-[0.8rem] text-text-muted">
          {d.isToday ? 'Hôm nay' : d.label}: <b className="text-text">{d.count} câu</b>
          {d.count > 0 && `, đúng ${d.correct}`}
        </span>
      </div>
      <ul className="m-0 mt-2 flex h-[92px] list-none items-stretch border-b border-border p-0" onPointerLeave={() => setActive(null)}>
        {days.map((day, i) => (
          <li
            key={day.label}
            onPointerEnter={() => setActive(i)}
            onPointerDown={() => setActive(i)}
            className="flex flex-1 cursor-default flex-col items-center justify-end"
          >
            <span className="sr-only">
              {day.label}: {day.count} câu, đúng {day.correct}
            </span>
            {day.count > 0 && (
              <span
                aria-hidden="true"
                className={cx('w-[62%] max-w-[22px] rounded-t-[4px] transition-opacity', active !== null && active !== i && 'opacity-45')}
                style={{ height: `${Math.max((day.count / max) * 100, 4)}%`, background: 'var(--chart-1)' }}
              />
            )}
          </li>
        ))}
      </ul>
      <div aria-hidden="true" className="mt-1 flex justify-between text-[0.74rem] text-text-muted">
        <span>{days[0].label}</span>
        <span>Hôm nay</span>
      </div>
    </div>
  )
}

function WeakTopics({ progress }) {
  const weak = weakTopics(progress)
  return (
    <div>
      <h3 className="m-0 mb-1.5 text-[0.92rem] font-bold">Chủ đề nên ôn thêm</h3>
      {weak.length === 0 && (
        <p className="m-0 text-[0.88rem] leading-relaxed text-text-muted">
          Chưa thấy chủ đề nào yếu. Làm từ 3 câu trở lên trong một chủ đề thì chủ đề đó mới được xét.
        </p>
      )}
      {weak.map(({ topic, right, done }) => (
        <Link
          key={topic.id}
          to={`/trac-nghiem/on/${topic.id}`}
          className="-mx-2 flex items-center gap-2 rounded-lg px-2 py-1.5 text-[0.9rem] transition-colors hover:bg-primary-soft"
        >
          <LessonIcon icon={topic.icon} className="text-[1.15rem]" />
          <span className="min-w-0 flex-1 font-semibold">{topic.short}</span>
          <span className="text-[0.82rem] text-text-muted">
            đúng {right}/{done}
          </span>
          <span className="text-text-muted">›</span>
        </Link>
      ))}
    </div>
  )
}

/** Phân tích việc học, đặt đầu trang trắc nghiệm. */
export default function StudyStats({ progress }) {
  const { total, done, right, wrong } = countResults(ALL_IDS, progress)
  const days = getQuizDays()
  const quizzes = getQuizHistory().slice(0, 3)

  if (!done) {
    return (
      <p className="m-0 text-[0.92rem] leading-relaxed text-text-muted">
        Bạn chưa làm câu nào. Làm vài câu là ở đây có tỉ lệ đúng, chủ đề còn yếu và số câu học mỗi ngày.
      </p>
    )
  }

  return (
    <>
      <div className="grid grid-cols-2 gap-x-4 gap-y-3 min-[560px]:grid-cols-4">
        <Figure label="Đã làm" value={done} unit={`/${total} câu`} />
        <Figure label="Tỉ lệ đúng" value={Math.round((right / done) * 100)} unit="%" />
        <Figure label="Cần ôn lại" value={wrong} unit=" câu" />
        <Figure label="Học liên tiếp" value={studyStreak(days)} unit=" ngày" />
      </div>
      <div className="mt-6 grid grid-cols-1 gap-x-10 gap-y-6 min-[640px]:grid-cols-2">
        <DailyChart days={recentDays(days, DAYS)} />
        <WeakTopics progress={progress} />
      </div>
      {quizzes.length > 0 && (
        <div className="mt-6">
          <h3 className="m-0 mb-1 text-[0.92rem] font-bold">Bài kiểm tra gần đây</h3>
          {quizzes.map((quiz) => (
            <div key={quiz.date} className="flex items-baseline gap-3 py-0.5 text-[0.88rem]">
              <span className="w-[86px] flex-shrink-0 text-text-muted">{new Date(quiz.date).toLocaleDateString('vi-VN')}</span>
              <span className="min-w-0 flex-1 truncate">{quiz.scope}</span>
              <span className="font-semibold">
                {quiz.correct}/{quiz.total}
              </span>
              <span className="w-[42px] text-right text-text-muted">{Math.round((quiz.correct / quiz.total) * 100)}%</span>
            </div>
          ))}
        </div>
      )}
    </>
  )
}
