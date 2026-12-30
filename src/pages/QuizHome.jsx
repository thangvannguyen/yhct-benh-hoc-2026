import { Link } from 'react-router-dom'
import { ALL_IDS, ALL_SET, EXAMS, QUESTIONS, TOPICS, WRONG_SET, countResults, topicIds, wrongIds } from '../lib/quiz.js'
import { getQuizProgress } from '../lib/storage.js'
import { BackLink, Button, Container, SectionTitle } from '../components/ui.jsx'
import LessonIcon from '../components/LessonIcon.jsx'
import StudyStats from '../components/StudyStats.jsx'

const RIGHT = 'var(--chart-1)'
const WRONG = 'var(--chart-2)'

function Swatch({ color }) {
  return <span aria-hidden="true" className="mr-1 inline-block h-2.5 w-2.5 rounded-[3px] align-[-1px]" style={{ background: color }} />
}

/** Một chủ đề: thanh chia phần đúng / sai / chưa làm. */
function TopicRow({ topic, progress }) {
  const { total, right, wrong, done } = countResults(topicIds(topic.id), progress)
  return (
    <Link
      to={`/trac-nghiem/on/${topic.id}`}
      className="flex items-center gap-3 rounded-[12px] px-3 py-3 transition-colors hover:bg-primary-soft"
    >
      <LessonIcon icon={topic.icon} className="text-[1.6rem]" />
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-baseline justify-between gap-x-3">
          <span className="text-[0.95rem] font-semibold leading-snug">
            {topic.num}. {topic.title}
          </span>
          <span className="text-[0.8rem] text-text-muted">{done ? `đúng ${right}, sai ${wrong} / ${total} câu` : `${total} câu`}</span>
        </span>
        <span aria-hidden="true" className="mt-1.5 flex h-2 gap-[2px] overflow-hidden rounded-full">
          {right > 0 && <span style={{ flexGrow: right, background: RIGHT }} />}
          {wrong > 0 && <span style={{ flexGrow: wrong, background: WRONG }} />}
          {done < total && <span className="bg-border" style={{ flexGrow: total - done }} />}
        </span>
      </span>
      <span className="text-[1.2rem] text-text-muted">›</span>
    </Link>
  )
}

/** Trang chính của phần trắc nghiệm: phân tích việc học, các cách ôn, danh sách chủ đề. */
export default function QuizHome() {
  const progress = getQuizProgress()
  const wrong = wrongIds(progress).length
  const doubtful = ALL_IDS.filter((id) => QUESTIONS[id].note?.kind === 'doubt').length

  return (
    <Container>
      <BackLink to="/" />
      <h1 className="m-0 mb-1 text-[1.5rem] font-extrabold tracking-[-0.01em]">
        <LessonIcon icon="svg:kiem-tra" className="mr-1.5" />
        Ôn trắc nghiệm
      </h1>
      <p className="m-0 mb-4 text-[0.92rem] text-text-muted">
        {ALL_IDS.length} câu từ {EXAMS.length} đề thi học phần <b>Sinh lý bệnh – Miễn dịch</b>, đã gộp câu trùng và xếp
        theo chủ đề. Mỗi câu có giải thích.
      </p>

      <section className="rounded-card bg-surface p-5 shadow-soft sm:p-6">
        <h2 className="m-0 mb-3 text-[1.1rem] font-extrabold">Phân tích việc học</h2>
        <StudyStats progress={progress} />
        <div className="mt-6 grid grid-cols-1 gap-2 min-[560px]:grid-cols-3">
          <Button variant="primary" to="/trac-nghiem/kiem-tra">
            Làm bài kiểm tra
          </Button>
          <Button to={`/trac-nghiem/on/${ALL_SET}`}>
            <LessonIcon icon="svg:on-tuan-tu" /> Ôn tất cả câu
          </Button>
          <Button to={`/trac-nghiem/on/${WRONG_SET}`}>
            <LessonIcon icon="svg:on-cau-sai" /> Ôn câu sai ({wrong})
          </Button>
        </div>
      </section>

      <div className="mt-7 mb-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <SectionTitle className="!m-0">Ôn theo chủ đề</SectionTitle>
        <span className="flex gap-3 text-[0.8rem] text-text-muted">
          <span>
            <Swatch color={RIGHT} />
            Đúng
          </span>
          <span>
            <Swatch color={WRONG} />
            Sai
          </span>
          <span>
            <Swatch color="var(--border)" />
            Chưa làm
          </span>
        </span>
      </div>
      <div className="rounded-card bg-surface p-2 shadow-soft">
        {TOPICS.map((t) => (
          <TopicRow key={t.id} topic={t} progress={progress} />
        ))}
      </div>

      <p className="mt-6 mb-0 text-[0.85rem] leading-relaxed text-text-muted">
        Chấm điểm theo đúng đáp án của đề. Có {doubtful} câu gắn nhãn <b className="text-warning">đáp án đề cần xem lại</b>{' '}
        vì đáp án đó khác với kiến thức hiện nay hoặc mâu thuẫn giữa các đề; trả lời xong sẽ thấy lý do.
      </p>
    </Container>
  )
}
