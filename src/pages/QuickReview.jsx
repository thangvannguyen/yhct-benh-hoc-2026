import { Link, useParams } from 'react-router-dom'
import { LESSON_TREE } from '../lib/data.js'
import { lessonSummary } from '../lib/lessons.js'
import { SUMMARY_ID } from '../lib/md.js'
import { BackLink, Container, cx } from '../components/ui.jsx'
import LessonContent from '../components/LessonContent.jsx'
import LessonIcon from '../components/LessonIcon.jsx'

/** Trang Ôn nhanh: "Tóm tắt 1 phút" của mọi bài, lọc theo chương. */
export default function QuickReview() {
  const { chapterId } = useParams()
  const tree = LESSON_TREE.filter((t) => !chapterId || t.chapter.id === chapterId)
  const total = LESSON_TREE.flatMap((t) => t.lessons).filter((l) => lessonSummary(l.id)).length

  const chip = (active) =>
    cx(
      'inline-flex shrink-0 items-center gap-1 rounded-full border px-3 py-1.5 text-[0.8rem] font-semibold whitespace-nowrap transition-colors',
      active ? 'border-primary bg-primary-soft text-primary-dark' : 'border-border bg-surface text-text-muted hover:text-text'
    )

  return (
    <Container>
      <BackLink to="/" />
      <h1 className="m-0 mb-1 text-[1.5rem] font-extrabold tracking-[-0.01em]">
        <LessonIcon icon="svg:tom-tat" className="mr-1.5" />
        Ôn nhanh – Tóm tắt 1 phút
      </h1>
      <p className="m-0 mb-4 text-[0.92rem] text-text-muted">
        Ý trọng tâm của {total} bài trên một trang. Mỗi bài đọc khoảng 1 phút; bấm tên bài để mở bài đầy đủ.
      </p>

      <div className="sh-scroll -mx-3 mb-5 flex gap-2 overflow-x-auto px-3 pb-1">
        <Link to="/on-nhanh" className={chip(!chapterId)}>
          Tất cả
        </Link>
        {LESSON_TREE.map(({ chapter }) => (
          <Link key={chapter.id} to={`/on-nhanh/${chapter.id}`} className={chip(chapterId === chapter.id)}>
            <LessonIcon icon={chapter.icon} className="text-[0.95rem]" />
            {chapter.num}. {chapter.title}
          </Link>
        ))}
      </div>

      {tree.map(({ chapter, lessons }) => {
        const items = lessons.map((l) => ({ lesson: l, md: lessonSummary(l.id) })).filter((x) => x.md)
        return (
          <section key={chapter.id} className="mb-8">
            <h2 className="m-0 mb-3 flex items-center gap-2 text-[1.12rem] font-extrabold">
              <LessonIcon icon={chapter.icon} /> Chương {chapter.num} · {chapter.title}
            </h2>
            {items.length === 0 ? (
              <p className="text-[0.88rem] text-text-muted">Các bài của chương này đang được soạn.</p>
            ) : (
              <div className="flex flex-col gap-3">
                {items.map(({ lesson, md }) => (
                  <article key={lesson.id} className="rounded-card border border-border bg-surface px-5 py-4 shadow-soft-sm">
                    <Link
                      to={`/learn/${lesson.id}/${SUMMARY_ID}`}
                      className="mb-1 flex items-center gap-2 text-[1rem] font-bold text-text hover:text-primary"
                    >
                      <LessonIcon icon={lesson.icon} />
                      <span>
                        <span className="text-text-muted">{lesson.code} · </span>
                        {lesson.title}
                      </span>
                      <span className="ml-auto text-text-muted">›</span>
                    </Link>
                    <LessonContent markdown={md} className="text-[0.95rem]" />
                  </article>
                ))}
              </div>
            )}
          </section>
        )
      })}
    </Container>
  )
}
