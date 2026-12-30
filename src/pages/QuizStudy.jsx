import { useMemo, useState } from 'react'
import { Navigate, useParams } from 'react-router-dom'
import { QUESTIONS, questionSet, shuffle } from '../lib/quiz.js'
import { getQuizProgress, recordAnswer } from '../lib/storage.js'
import { BackLink, Button, Card, Container } from '../components/ui.jsx'
import { QuestionBlock, QuestionSheet } from '../components/Question.jsx'
import QuizNav from '../components/QuizNav.jsx'
import LessonIcon from '../components/LessonIcon.jsx'

/** Ôn một bộ câu (chủ đề, bài học, tất cả, câu đã sai): cả danh sách, chọn là chấm ngay. */
export default function QuizStudy() {
  const { setId } = useParams()
  // Chụp một lần lúc mở: trả lời đúng một câu sai không làm danh sách tự co lại.
  const set = useMemo(() => questionSet(setId, getQuizProgress()), [setId])
  const [ids, setIds] = useState(() => set?.ids || [])
  const [answers, setAnswers] = useState({}) // qid -> chỉ số phương án đã chọn

  if (!set) return <Navigate to="/trac-nghiem" replace />

  const back = set.lesson ? `/learn/${set.lesson.id}` : '/trac-nghiem'
  const backLabel = set.lesson ? '← Về bài học' : '← Ôn trắc nghiệm'

  if (!ids.length) {
    return (
      <Container>
        <BackLink to={back}>{backLabel}</BackLink>
        <Card className="py-9 text-center">
          <LessonIcon icon="svg:chuc-mung" className="text-[2.2rem]" />
          <p className="mt-2 mb-5 text-text-muted">Không có câu nào cần ôn lại. Làm thêm câu mới hoặc thử một bài kiểm tra nhé.</p>
          <Button variant="primary" to="/trac-nghiem/kiem-tra">
            Làm bài kiểm tra
          </Button>
        </Card>
      </Container>
    )
  }

  function pick(qid, i) {
    recordAnswer(qid, i === QUESTIONS[qid].correct)
    setAnswers((a) => ({ ...a, [qid]: i }))
  }

  const states = ids.map((id) => {
    if (answers[id] === undefined) return 'idle'
    return answers[id] === QUESTIONS[id].correct ? 'correct' : 'incorrect'
  })
  const count = (state) => states.filter((s) => s === state).length
  return (
    <Container wide>
      <BackLink to={back}>{backLabel}</BackLink>
      <div className="flex flex-col gap-4 min-[720px]:flex-row min-[720px]:items-start min-[720px]:gap-[22px]">
        <QuizNav
          states={states}
          footer={
            <>
              <button
                type="button"
                onClick={() => {
                  setIds(shuffle(ids))
                  window.scrollTo({ top: 0, behavior: 'smooth' })
                }}
                className="mt-1 flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-[9px] border-[1.5px] border-primary bg-primary-soft px-3 py-2.5 text-[0.85rem] font-bold text-primary-dark transition-colors hover:bg-primary hover:text-white"
              >
                <LessonIcon icon="svg:tron" /> Trộn câu hỏi
              </button>
              <div className="flex justify-center gap-3 text-[0.72rem]">
                <span className="text-success">✔ Đúng {count('correct')}</span>
                <span className="text-danger">✘ Sai {count('incorrect')}</span>
              </div>
            </>
          }
        />
        <div className="min-w-0 flex-1">
          <QuestionSheet icon={set.icon} title={set.title}>
            {ids.map((id, i) => (
              <QuestionBlock
                key={id}
                question={QUESTIONS[id]}
                num={i + 1}
                picked={answers[id]}
                reveal={answers[id] !== undefined}
                onPick={(option) => pick(id, option)}
                showTopic={!set.topic}
              />
            ))}
          </QuestionSheet>
        </div>
      </div>
    </Container>
  )
}
