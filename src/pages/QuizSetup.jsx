import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { EXAMS, TOPICS, buildQuizItems, examIds, shuffle, topicIds } from '../lib/quiz.js'
import { useApp } from '../lib/store.jsx'
import { BackLink, Button, Card, Container, SectionTitle, cx } from '../components/ui.jsx'
import LessonIcon from '../components/LessonIcon.jsx'

/** Chọn bài kiểm tra: tự chọn chủ đề + số câu, hoặc làm lại nguyên một đề gốc. */
export default function QuizSetup() {
  const navigate = useNavigate()
  const { setQuiz } = useApp()
  const [selected, setSelected] = useState(() => TOPICS.map((t) => t.id))
  const [count, setCount] = useState(30)

  const allOn = selected.length === TOPICS.length
  const pool = selected.flatMap(topicIds)
  const total = Math.min(count, pool.length)

  function start(scope, items) {
    setQuiz({ scope, items, result: null })
    navigate('/trac-nghiem/lam-bai')
  }
  function toggle(id) {
    setSelected((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]))
  }

  const chip = (on) =>
    cx(
      'cursor-pointer rounded-full border-[1.5px] px-3.5 py-2 text-[0.85rem]',
      on ? 'border-primary bg-primary-soft font-bold text-primary-dark' : 'border-border bg-surface text-text'
    )

  return (
    <Container>
      <BackLink to="/trac-nghiem">← Ôn trắc nghiệm</BackLink>
      <h1 className="m-0 mb-1 text-[1.4rem] font-extrabold">Làm bài kiểm tra</h1>
      <p className="m-0 mb-5 text-[0.92rem] text-text-muted">Làm hết rồi mới chấm. Nộp bài xong xem lại từng câu kèm giải thích.</p>

      <SectionTitle>Tự chọn chủ đề</SectionTitle>
      <Card>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            aria-pressed={allOn}
            onClick={() => setSelected(allOn ? [] : TOPICS.map((t) => t.id))}
            className={chip(allOn)}
          >
            Tất cả
          </button>
          {TOPICS.map((t) => (
            <button key={t.id} type="button" aria-pressed={selected.includes(t.id)} onClick={() => toggle(t.id)} className={chip(selected.includes(t.id))}>
              <LessonIcon icon={t.icon} className="mr-1" />
              {t.short}
            </button>
          ))}
        </div>
        <label className="mt-5 block text-[0.9rem] font-bold" htmlFor="quiz-count">
          Số câu: <span className="text-primary">{total}</span>
          <span className="font-normal text-text-muted"> / {pool.length}</span>
        </label>
        <input
          id="quiz-count"
          type="range"
          min="1"
          max={Math.max(pool.length, 1)}
          value={Math.max(total, 1)}
          disabled={!pool.length}
          onChange={(e) => setCount(Number(e.target.value))}
          className="mt-2 mb-4 w-full accent-[var(--primary)]"
        />
        <Button
          variant="primary"
          block
          disabled={!pool.length}
          onClick={() =>
            start(
              allOn ? 'Tất cả chủ đề' : TOPICS.filter((t) => selected.includes(t.id)).map((t) => t.short).join(', '),
              buildQuizItems(shuffle(pool).slice(0, total))
            )
          }
        >
          {pool.length ? `Bắt đầu làm ${total} câu` : 'Chọn ít nhất một chủ đề'}
        </Button>
      </Card>

      <SectionTitle>Hoặc làm lại nguyên đề gốc</SectionTitle>
      <div className="grid grid-cols-2 gap-2 min-[560px]:grid-cols-5">
        {EXAMS.map((e) => (
          <Button
            key={e.id}
            className="flex-col !gap-0"
            onClick={() => start(e.title, buildQuizItems(examIds(e.id), { shuffleOptions: false }))}
          >
            {e.title}
            <span className="text-[0.76rem] font-normal text-text-muted">
              {e.total} câu · {e.minutes} phút
            </span>
          </Button>
        ))}
      </div>
    </Container>
  )
}
