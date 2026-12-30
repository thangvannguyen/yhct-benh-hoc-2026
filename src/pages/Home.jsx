import { Link } from 'react-router-dom'
import { CHAPTERS, LESSONS, LESSON_TREE, lessonById } from '../lib/data.js'
import { hasLessonContent, lessonCorrections } from '../lib/lessons.js'
import { ALL_IDS } from '../lib/quiz.js'
import { getLastLesson, getLearnProgress, getQuizProgress } from '../lib/storage.js'
import { Container, ProgressBar, SectionTitle, cx } from '../components/ui.jsx'
import { ZipDownloadCard } from '../components/Downloads.jsx'
import LessonIcon from '../components/LessonIcon.jsx'

function ModeCard({ to, icon, title, desc, featured, className }) {
  return (
    <Link
      to={to}
      className={cx(
        'group flex items-center gap-[15px] rounded-card border bg-surface p-5 shadow-soft transition-[transform,box-shadow,border-color] duration-150 hover:-translate-y-0.5 hover:shadow-float',
        featured ? 'border-primary' : 'border-border hover:border-border-strong',
        className
      )}
    >
      <div
        className="flex h-[54px] w-[54px] flex-shrink-0 items-center justify-center rounded-[14px] border border-border text-[1.7rem]"
        style={{ background: 'linear-gradient(135deg, var(--primary-soft), color-mix(in srgb, var(--primary-soft) 60%, var(--surface)))' }}
      >
        <LessonIcon icon={icon} />
      </div>
      <div className="min-w-0">
        <h3 className="m-0 mb-[3px] text-[1.05rem] font-bold">{title}</h3>
        <p className="m-0 text-[0.85rem] leading-snug text-text-muted">{desc}</p>
      </div>
      <div className="ml-auto text-[1.2rem] text-text-muted transition-[transform,color] duration-150 group-hover:translate-x-[3px] group-hover:text-primary">
        ›
      </div>
    </Link>
  )
}

/** Thẻ chương: icon, số bài, tiến độ đã học. */
function ChapterCard({ chapter, lessons, learn }) {
  const read = lessons.filter((l) => learn[l.id]?.read).length
  const pct = lessons.length ? Math.round((read / lessons.length) * 100) : 0
  return (
    <Link
      to={`/learn#chuong-${chapter.code}`}
      className="flex min-w-0 items-center gap-3 rounded-[16px] border border-border bg-surface px-3.5 py-3 shadow-soft-sm transition-[transform,border-color] duration-150 hover:-translate-y-0.5 hover:border-border-strong"
    >
      <div
        className="flex h-[46px] w-[46px] flex-shrink-0 items-center justify-center rounded-[13px] border border-border text-[1.55rem]"
        style={{ background: 'linear-gradient(135deg, var(--primary-soft), color-mix(in srgb, var(--primary-soft) 55%, var(--surface)))' }}
      >
        <LessonIcon icon={chapter.icon} />
      </div>
      <div className="min-w-0 flex-1">
        <div className="text-[0.7rem] font-bold uppercase tracking-[0.04em] text-primary">Chương {chapter.num}</div>
        <div className="mb-1.5 truncate text-[0.93rem] font-semibold leading-snug">{chapter.title}</div>
        <div className="flex items-center gap-2">
          <ProgressBar percent={pct} className="flex-1" />
          <span className="text-[0.72rem] font-semibold text-text-muted">
            {read}/{lessons.length}
          </span>
        </div>
      </div>
    </Link>
  )
}

export default function Home() {
  const learn = getLearnProgress()
  const readCount = LESSONS.filter((l) => learn[l.id]?.read).length
  const ready = LESSONS.filter((l) => hasLessonContent(l.id)).length
  const fixes = LESSONS.reduce((n, l) => n + lessonCorrections(l.id).length, 0)
  const quizProgress = getQuizProgress()
  const quizDone = ALL_IDS.filter((id) => quizProgress[id]).length
  const lastLesson = lessonById(getLastLesson())
  const showResume = lastLesson && hasLessonContent(lastLesson.id) && !learn[lastLesson.id]?.read

  return (
    <Container>
      <div className="pt-3.5 pb-1.5 text-center">
        <div
          className="mx-auto mb-3.5 h-[62px] w-[62px] rounded-[18px] bg-center bg-cover"
          style={{ backgroundImage: 'url(./favicon.svg)', boxShadow: '0 10px 26px -8px rgba(13,148,136,0.55)' }}
        />
        <h1 className="m-0 mb-1.5 text-[1.7rem] font-extrabold tracking-[-0.02em]">Bệnh Học Nội Khoa</h1>
        <p className="m-0 text-[0.95rem] text-text-muted">
          {CHAPTERS.length} chương · {LESSONS.length} bài · tài liệu BS Huân, đã sắp xếp lại và chỉnh sửa
        </p>
        {ready < LESSONS.length && (
          <p className="mx-auto mt-2 mb-0 inline-block rounded-full bg-warning-soft px-3 py-1 text-[0.78rem] font-semibold text-warning">
            Đang soạn: đã có {ready}/{LESSONS.length} bài
          </p>
        )}
      </div>

      {showResume && (
        <Link
          to={`/learn/${lastLesson.id}`}
          className="mt-5 flex items-center gap-3 rounded-[14px] border border-dashed border-primary bg-primary-soft px-4 py-3 text-primary-dark"
        >
          <LessonIcon icon={lastLesson.icon} className="text-[1.3rem]" />
          <span className="min-w-0 flex-1">
            <span className="block text-[0.72rem] font-bold uppercase tracking-[0.03em]">Đọc tiếp</span>
            <span className="block truncate font-semibold">{lastLesson.title}</span>
          </span>
          <span className="text-[1.2rem]">›</span>
        </Link>
      )}

      <div className="mt-5 grid grid-cols-[minmax(0,1fr)] gap-3 min-[640px]:grid-cols-2">
        <ModeCard
          featured
          to="/learn"
          icon="svg:hoc-tap"
          title="Học tập"
          desc={`Bài học có hình minh họa, sắp theo trình tự logic · đã học ${readCount}/${LESSONS.length} bài`}
        />
        <ModeCard
          featured
          to="/on-nhanh"
          icon="svg:tom-tat"
          title="Ôn nhanh – Tóm tắt 1 phút"
          desc="Ý trọng tâm của từng bài trên một trang, ôn trước giờ thi"
        />
        <ModeCard
          to="/da-sua"
          icon="svg:da-sua"
          title="Những chỗ đã sửa"
          desc={
            fixes
              ? `${fixes} chỗ tài liệu gốc sai hoặc đã cũ: thầy ghi gì → đúng là gì`
              : 'Chỗ tài liệu gốc sai hoặc đã cũ: thầy ghi gì → đúng là gì'
          }
        />
        <ZipDownloadCard />
        <ModeCard
          featured
          className="min-[640px]:col-span-2"
          to="/trac-nghiem"
          icon="svg:kiem-tra"
          title="Ôn trắc nghiệm"
          desc={`${ALL_IDS.length} câu từ 5 đề thi, chia theo chủ đề, có giải thích và mẹo ghi nhớ · đã làm ${quizDone}/${ALL_IDS.length} câu`}
        />
      </div>

      <SectionTitle className="!mt-8">Các chương</SectionTitle>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-2.5 min-[640px]:grid-cols-2">
        {LESSON_TREE.map(({ chapter, lessons }) => (
          <ChapterCard key={chapter.id} chapter={chapter} lessons={lessons} learn={learn} />
        ))}
      </div>
    </Container>
  )
}
