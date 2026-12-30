import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { QUESTIONS } from '../lib/quiz.js'
import { useApp } from '../lib/store.jsx'
import { Button, Card, Container, cx } from '../components/ui.jsx'
import LessonIcon from '../components/LessonIcon.jsx'
import { QuestionBlock, QuestionSheet } from '../components/Question.jsx'

/** Điểm và xem lại từng câu của bài vừa nộp. */
export default function QuizResult() {
  const { quiz } = useApp()
  const [onlyWrong, setOnlyWrong] = useState(false)
  if (!quiz?.result) return <Navigate to="/trac-nghiem" replace />

  const { correct, total } = quiz.result
  const percent = Math.round((correct / total) * 100)
  const rows = quiz.items.map((it, i) => ({ ...it, num: i + 1, q: QUESTIONS[it.qid] }))
  const shown = onlyWrong ? rows.filter((r) => r.picked !== r.q.correct) : rows

  return (
    <Container>
      <Card className="py-6 text-center">
        <LessonIcon icon={percent >= 80 ? 'svg:chuc-mung' : 'svg:kiem-tra'} className="text-[2rem]" />
        <h1 className={cx('m-0 mt-1 text-[2.8rem] font-extrabold leading-none', percent >= 50 ? 'text-success' : 'text-danger')}>
          {correct}/{total}
        </h1>
        <p className="m-0 mt-2 text-[0.95rem] text-text-muted">
          Đúng {percent}% · {quiz.scope}
        </p>
        <div className="mt-5 flex justify-center gap-2.5">
          <Button to="/trac-nghiem">Về trang ôn</Button>
          <Button variant="primary" to="/trac-nghiem/kiem-tra">
            Làm bài khác
          </Button>
        </div>
      </Card>

      {correct < total && (
        <label className="mt-5 flex cursor-pointer items-center gap-2 text-[0.92rem] font-semibold">
          <input type="checkbox" checked={onlyWrong} onChange={(e) => setOnlyWrong(e.target.checked)} className="h-4 w-4 accent-[var(--primary)]" />
          Chỉ xem câu sai và chưa trả lời ({total - correct})
        </label>
      )}

      <div className="mt-4">
        <QuestionSheet>
          {shown.map(({ q, num, order, picked }) => (
            <QuestionBlock key={q.id} question={q} num={num} order={order} picked={picked} reveal result={picked === null ? 'empty' : picked === q.correct ? 'correct' : 'incorrect'} />
          ))}
        </QuestionSheet>
      </div>
    </Container>
  )
}
