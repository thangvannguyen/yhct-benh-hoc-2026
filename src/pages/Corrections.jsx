import { useState } from 'react'
import { Link } from 'react-router-dom'
import { LESSON_TREE } from '../lib/data.js'
import { lessonCorrections } from '../lib/lessons.js'
import { BackLink, Container, cx } from '../components/ui.jsx'
import LessonContent from '../components/LessonContent.jsx'
import LessonIcon from '../components/LessonIcon.jsx'

const FILTERS = [
  { id: 'all', label: 'Tất cả' },
  { id: 'FIX', label: '✏ Đã sửa (tài liệu sai)' },
  { id: 'NEW', label: 'Cập nhật (tài liệu đã cũ)' },
]

/**
 * Trang "Đã sửa": gom mọi hộp [!FIX] / [!NEW] trong các bài, theo chương → bài.
 * Ôn thi nhanh: thầy ghi gì → đúng/hiện nay là gì, bấm để mở đúng mục trong bài.
 */
export default function Corrections() {
  const [filter, setFilter] = useState('all')
  const all = LESSON_TREE.flatMap(({ lessons }) => lessons.flatMap((l) => lessonCorrections(l.id)))
  const nFix = all.filter((c) => c.kind === 'FIX').length
  const nNew = all.filter((c) => c.kind === 'NEW').length

  return (
    <Container>
      <BackLink to="/" />
      <h1 className="m-0 mb-1 text-[1.5rem] font-extrabold tracking-[-0.01em]">
        <LessonIcon icon="svg:da-sua" className="mr-1.5" />
        Những chỗ đã sửa so với tài liệu
      </h1>
      <p className="m-0 mb-4 text-[0.92rem] text-text-muted">
        Tài liệu gốc soạn từ giáo trình 1992–2005 nên có chỗ sai và chỗ đã cũ. Bài học giữ khung của thầy; chỗ{' '}
        <b className="text-fix">sai</b> được sửa thẳng ({nFix} chỗ), chỗ <b className="text-new">đã cũ</b> giữ ý thầy và
        ghi thêm kiến thức hiện nay ({nNew} chỗ). Khi thi, nên nắm cả hai.
      </p>

      <div className="mb-5 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFilter(f.id)}
            className={cx(
              'cursor-pointer rounded-full border px-3 py-1.5 text-[0.8rem] font-semibold transition-colors',
              filter === f.id ? 'border-primary bg-primary-soft text-primary-dark' : 'border-border bg-surface text-text-muted hover:text-text'
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      {LESSON_TREE.map(({ chapter, lessons }) => {
        const rows = lessons
          .map((l) => ({ lesson: l, items: lessonCorrections(l.id).filter((c) => filter === 'all' || c.kind === filter) }))
          .filter((r) => r.items.length)
        if (!rows.length) return null
        return (
          <section key={chapter.id} className="mb-8">
            <h2 className="m-0 mb-3 flex items-center gap-2 text-[1.12rem] font-extrabold">
              <LessonIcon icon={chapter.icon} /> Chương {chapter.num} · {chapter.title}
            </h2>
            <div className="flex flex-col gap-4">
              {rows.map(({ lesson, items }) => (
                <article key={lesson.id} className="rounded-card border border-border bg-surface px-5 py-4 shadow-soft-sm">
                  <Link to={`/learn/${lesson.id}`} className="mb-2 flex items-center gap-2 text-[1rem] font-bold text-text hover:text-primary">
                    <LessonIcon icon={lesson.icon} />
                    <span>
                      <span className="text-text-muted">{lesson.code} · </span>
                      {lesson.title}
                    </span>
                    <span className="ml-auto text-[0.78rem] font-semibold text-text-muted">{items.length} chỗ</span>
                  </Link>
                  {items.map((c, i) => (
                    <div key={i}>
                      {c.sectionId && (
                        <Link
                          to={`/learn/${lesson.id}/${c.sectionId}`}
                          className="mt-3 inline-block text-[0.78rem] font-semibold text-text-muted hover:text-primary"
                        >
                          Mục: {c.sectionTitle} ›
                        </Link>
                      )}
                      <LessonContent
                        markdown={`> [!${c.kind}] ${c.title}\n${c.body
                          .split('\n')
                          .map((l) => '> ' + l)
                          .join('\n')}`}
                        className="text-[0.95rem] [&_aside]:!mt-1"
                      />
                    </div>
                  ))}
                </article>
              ))}
            </div>
          </section>
        )
      })}

      {all.length === 0 && (
        <p className="rounded-card border border-dashed border-border bg-surface p-6 text-center text-text-muted">
          Chưa có bài nào được soạn.
        </p>
      )}
    </Container>
  )
}
