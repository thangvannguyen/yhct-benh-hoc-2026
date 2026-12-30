import { Navigate, useNavigate } from 'react-router-dom'
import { QUESTIONS } from '../lib/quiz.js'
import { pushQuizHistory, recordAnswer } from '../lib/storage.js'
import { useApp } from '../lib/store.jsx'
import { BackLink, Button, Container, ProgressBar } from '../components/ui.jsx'
import { QuestionBlock, QuestionSheet } from '../components/Question.jsx'
import QuizNav from '../components/QuizNav.jsx'

/** Làm bài kiểm tra: cả đề trên một trang, chọn được sửa lại, chỉ chấm khi nộp. */
export default function QuizPlay() {
  const { quiz, setQuiz } = useApp()
  const navigate = useNavigate()

  if (!quiz) return <Navigate to="/trac-nghiem/kiem-tra" replace />
  if (quiz.result) return <Navigate to="/trac-nghiem/ket-qua" replace />

  const { items } = quiz
  const answered = items.filter((it) => it.picked !== null).length
  const missing = items.length - answered

  function pick(at, option) {
    setQuiz({ ...quiz, items: items.map((it, i) => (i === at ? { ...it, picked: option } : it)) })
  }
  function submit() {
    if (missing && !confirm(`Còn ${missing} câu chưa trả lời. Vẫn nộp bài?`)) return
    const done = items.filter((it) => it.picked !== null)
    const isRight = (it) => it.picked === QUESTIONS[it.qid].correct
    done.forEach((it) => recordAnswer(it.qid, isRight(it)))
    const result = { correct: done.filter(isRight).length, total: items.length }
    pushQuizHistory({ date: new Date().toISOString(), scope: quiz.scope, ...result })
    setQuiz({ ...quiz, result })
    navigate('/trac-nghiem/ket-qua', { replace: true })
  }
  function exit() {
    if (answered && !confirm('Thoát bài kiểm tra? Các câu đã chọn sẽ không được chấm.')) return
    setQuiz(null)
    navigate('/trac-nghiem')
  }

  return (
    <Container wide>
      <BackLink onClick={exit}>← Thoát, không nộp</BackLink>
      <div className="mb-4 flex items-center gap-3">
        <ProgressBar percent={(answered / items.length) * 100} className="flex-1" />
        <div className="text-[0.85rem] font-bold whitespace-nowrap text-text-muted">
          {answered}/{items.length}
        </div>
      </div>
      <div className="flex flex-col gap-4 min-[720px]:flex-row min-[720px]:items-start min-[720px]:gap-[22px]">
        <QuizNav states={items.map((it) => (it.picked !== null ? 'answered' : 'idle'))} />
        <div className="min-w-0 flex-1">
          <QuestionSheet icon="svg:kiem-tra" title={quiz.scope}>
            {items.map((it, i) => (
              <QuestionBlock
                key={it.qid}
                question={QUESTIONS[it.qid]}
                num={i + 1}
                order={it.order}
                picked={it.picked}
                onPick={(option) => pick(i, option)}
                showTopic
                showBadge={false}
              />
            ))}
          </QuestionSheet>
          <Button variant="primary" block className="mt-[18px]" onClick={submit}>
            Nộp bài ({answered}/{items.length} câu đã trả lời)
          </Button>
        </div>
      </div>
    </Container>
  )
}
