import { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { LESSONS, LESSON_TREE } from '../lib/data.js'
import { hasLessonContent } from '../lib/lessons.js'
import { getLearnProgress } from '../lib/storage.js'
import { BackLink, Container, ProgressBar, cx } from '../components/ui.jsx'
import { ZipDownloadCard } from '../components/Downloads.jsx'
import LessonSearch from '../components/LessonSearch.jsx'
import LessonIcon from '../components/LessonIcon.jsx'

export function LessonRow({ lesson, read }) {
  const ready = hasLessonContent(lesson.id)
  const inner = (
    <>
      <div
        className="flex h-[44px] w-[44px] flex-shrink-0 items-center justify-center rounded-[12px] border border-border text-[1.35rem]"
        style={{ background: 'linear-gradient(135deg, var(--primary-soft), color-mix(in srgb, var(--primary-soft) 55%, var(--surface)))' }}
      >
        <LessonIcon icon={lesson.icon} />
      </div>
      <div className="min-w-0 flex-1">
        <div className="text-[0.95rem] font-semibold leading-snug">
          <span className="text-text-muted">{lesson.code} · </span>
          {lesson.title}
        </div>
        {lesson.en && <div className="mt-0.5 truncate text-[0.78rem] italic text-text-muted">{lesson.en}</div>}
      </div>
      <div className="flex flex-shrink-0 flex-col items-end gap-1 text-[0.72rem] font-semibold">
        {!ready ? (
          <span className="rounded-full bg-surface-2 px-2 py-0.5 text-text-muted">đang soạn</span>
        ) : read ? (
          <span className="rounded-full bg-success-soft px-2 py-0.5 text-success">✔ đã học</span>
        ) : (
          <span className="rounded-full bg-primary-soft px-2 py-0.5 text-primary-dark">chưa học</span>
        )}
      </div>
    </>
  )
  const cls =
    'flex items-center gap-3 rounded-[14px] border border-border bg-surface px-3.5 py-3 shadow-soft-sm transition-[transform,border-color,box-shadow] duration-150'
  if (!ready) return <div className={cx(cls, 'opacity-60')}>{inner}</div>
  return (
    <Link to={`/learn/${lesson.id}`} className={cx(cls, 'hover:translate-x-[3px] hover:border-border-strong hover:shadow-soft')}>
      {inner}
    </Link>
  )
}

/** Mục lục trang Học tập: Chương → Bài. */
export default function Learn() {
  const { hash } = useLocation()
  const learn = getLearnProgress()
  const readCount = LESSONS.filter((l) => learn[l.id]?.read).length
  const pct = LESSONS.length ? Math.round((readCount / LESSONS.length) * 100) : 0

  // Từ thẻ chương ở trang chủ (/learn#chuong-03): cuộn tới đúng chương.
  useEffect(() => {
    if (!hash) return
    const t = setTimeout(() => {
      const el = document.getElementById(hash.slice(1))
      if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 76, behavior: 'smooth' })
    }, 60)
    return () => clearTimeout(t)
  }, [hash])

  return (
    <Container>
      <BackLink to="/" />
      <h1 className="m-0 mb-1 text-[1.5rem] font-extrabold tracking-[-0.01em]">
        <LessonIcon icon="svg:hoc-tap" className="mr-1.5" />
        Học tập
      </h1>
      <p className="m-0 mb-4 text-[0.92rem] text-text-muted">
        Sắp theo trình tự: khám bệnh → hội chứng → bệnh theo từng hệ cơ quan → cấp cứu → ngộ độc. Giữ khung bài của
        thầy; chỗ sai được sửa và đánh dấu <b className="text-fix">✏ Đã sửa</b>, chỗ đã cũ có thêm hộp{' '}
        <b className="text-new">Cập nhật</b>. Cuối mỗi bài có <b>Tóm tắt 1 phút</b>.
      </p>

      <div className="mb-4 flex items-center gap-3 rounded-[14px] border border-border bg-surface px-4 py-3 shadow-soft-sm">
        <div className="text-[0.85rem] font-semibold whitespace-nowrap">
          Đã học {readCount}/{LESSONS.length} bài
        </div>
        <ProgressBar percent={pct} className="flex-1" />
      </div>

      <LessonSearch />

      {LESSON_TREE.map(({ chapter, lessons }) => (
        <section key={chapter.id} id={`chuong-${chapter.code}`} className="mt-7 scroll-mt-20">
          <h2 className="m-0 mb-3 flex items-center gap-2 text-[1.15rem] font-extrabold">
            <LessonIcon icon={chapter.icon} /> Chương {chapter.num} · {chapter.title}
          </h2>
          <div className="flex flex-col gap-2">
            {lessons.map((l) => (
              <LessonRow key={l.id} lesson={l} read={learn[l.id]?.read} />
            ))}
          </div>
        </section>
      ))}

      <ZipDownloadCard className="mt-8" />
    </Container>
  )
}
