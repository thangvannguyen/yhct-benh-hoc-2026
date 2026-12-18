import { memo, useEffect, useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { lessonImage } from '../lib/lessons.js'
import remarkLesson, { textOf } from '../lib/remarkLesson.js'
import { cx } from './ui.jsx'
import CycleDiagram from './CycleDiagram.jsx'
import LessonIcon from './LessonIcon.jsx'

const CALLOUT = {
  key: { icon: 'svg:ghim', box: 'border-primary bg-primary-soft', head: 'text-primary-dark' },
  tip: { icon: 'svg:nao', box: 'border-warning bg-warning-soft', head: 'text-warning' },
  warn: { icon: 'svg:canh-bao', box: 'border-danger bg-danger-soft', head: 'text-danger' },
  note: { icon: 'svg:thong-tin', box: 'border-border-strong bg-surface-2', head: 'text-text-muted' },
  // Chỗ tài liệu gốc sai → đã sửa (ghi rõ bản gốc nói gì, đúng là gì, nguồn).
  fix: { icon: 'svg:da-sua', box: 'callout-fix', head: 'text-fix', label: 'Đã sửa' },
  // Chỗ tài liệu lỗi thời → giữ ý của thầy để thi, bổ sung kiến thức hiện nay.
  new: { icon: 'svg:cap-nhat', box: 'callout-new', head: 'text-new', label: 'Cập nhật' },
}

function Blockquote({ node, children, ...props }) {
  const kind = props['data-callout']
  if (!kind) {
    return <blockquote className="my-4 border-l-4 border-border-strong pl-4 text-text-muted">{children}</blockquote>
  }
  const c = CALLOUT[kind]
  return (
    <aside data-callout={kind} className={cx('callout my-5 rounded-[14px] border-[1.5px] px-4 py-3 [&>p]:my-1.5 [&>ul]:my-1.5', c.box)}>
      <div className={cx('mb-1 flex flex-wrap items-center gap-1.5 text-[0.78em] font-bold uppercase tracking-[0.03em]', c.head)}>
        <LessonIcon icon={c.icon} className="text-[1.05em]" />
        {c.label && <span className="callout-badge">{c.label}</span>}
        <span>{props['data-title']}</span>
      </div>
      {children}
    </aside>
  )
}

/** Mục "Tóm tắt 1 phút": thẻ nổi bật cuối bài. */
function Section({ node, children, ...props }) {
  if (!props['data-summary']) return <section {...props}>{children}</section>
  return (
    <section className="summary-card">
      <div className="summary-card__badge" aria-hidden>
        <LessonIcon icon="svg:tom-tat" className="text-[1.5em]" />
      </div>
      {children}
    </section>
  )
}

function Pre({ node, children }) {
  const code = node?.children?.[0]
  const cls = code?.properties?.className || []
  if (cls.includes('language-cycle') || cls.includes('language-flow')) {
    return <CycleDiagram source={textOf(code).replace(/\n$/, '')} />
  }
  return <pre className="my-4 overflow-x-auto rounded-[12px] bg-surface-2 p-4 text-[0.88em]">{children}</pre>
}

function Table({ node, ...props }) {
  return (
    <div className="table-wrap sh-scroll">
      <table {...props} />
    </div>
  )
}

/** Ảnh phóng to toàn màn hình — bấm nền hoặc Esc để đóng. */
function Lightbox({ url, alt, onClose }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])
  return (
    <div
      role="dialog"
      aria-label={alt}
      onClick={onClose}
      className="fixed inset-0 z-50 flex cursor-zoom-out items-center justify-center bg-black/85 p-3 sm:p-8"
    >
      <img src={url} alt={alt} referrerPolicy="no-referrer" className="max-h-full max-w-full rounded-[10px] bg-white object-contain" />
      <button
        type="button"
        aria-label="Đóng"
        className="absolute right-3 top-[max(12px,env(safe-area-inset-top))] flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-0 bg-white/15 text-[1.2rem] text-white"
      >
        ✕
      </button>
    </div>
  )
}

/**
 * Hình minh họa: ![chú thích](https://… "Ảnh: Tác giả · Giấy phép · Nguồn|https://trang-nguon").
 * Ảnh là link ngoài nên có thể hỏng theo thời gian: khi không tải được thì hiện
 * thẻ thay thế kèm link tới trang nguồn, bài học vẫn đọc bình thường.
 */
function LessonFigure({ src, alt, title, tile }) {
  const [open, setOpen] = useState(false)
  const [broken, setBroken] = useState(false)
  const { url, credit } = lessonImage(src, title)
  return (
    <figure className="m-0 flex flex-col overflow-hidden rounded-[14px] border border-border bg-surface-2">
      {broken ? (
        <div className={cx('flex flex-col items-center justify-center gap-2 bg-surface px-4 py-8 text-center text-[0.86em] text-text-muted', tile && 'aspect-[4/3]')}>
          <LessonIcon icon="svg:anh-loi" className="text-[2em]" />
          <span>Không tải được ảnh minh họa.</span>
          {(credit?.link || url) && (
            <a href={credit?.link || url} target="_blank" rel="noreferrer" className="font-semibold text-primary underline-offset-2 hover:underline">
              Xem ảnh tại trang nguồn ↗
            </a>
          )}
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex cursor-zoom-in items-center justify-center border-0 bg-white p-0"
          title="Bấm để phóng to"
        >
          <img
            src={url}
            alt={alt}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setBroken(true)}
            className={tile ? 'aspect-[4/3] w-full object-contain' : 'max-h-[520px] w-full object-contain'}
          />
        </button>
      )}
      <figcaption className="flex flex-1 flex-col gap-1 px-3.5 py-2.5 text-[0.84em] leading-snug">
        {alt && <span className="text-text">{alt}</span>}
        {credit && (
          <span className="text-[0.86em] text-text-muted">
            {credit.link ? (
              <a href={credit.link} target="_blank" rel="noreferrer" className="text-text-muted underline-offset-2 hover:text-primary hover:underline">
                {credit.text}
              </a>
            ) : (
              credit.text
            )}
          </span>
        )}
      </figcaption>
      {open && <Lightbox url={url} alt={alt} onClose={() => setOpen(false)} />}
    </figure>
  )
}

/**
 * Đoạn văn chỉ chứa ảnh → khối hình (1 ảnh) hoặc lưới hình (nhiều ảnh đặt liền
 * nhau trên cùng một dòng Markdown).
 */
function Paragraph({ node, children, ...props }) {
  const kids = (node?.children || []).filter((c) => !(c.type === 'text' && !c.value.trim()))
  if (kids.length && kids.every((c) => c.tagName === 'img')) {
    const tile = kids.length > 1
    const figs = kids.map((c, i) => (
      <LessonFigure key={i} src={c.properties.src} alt={c.properties.alt} title={c.properties.title} tile={tile} />
    ))
    if (!tile) return <div className="my-5 mx-auto max-w-[680px]">{figs}</div>
    const cols = kids.length === 2 ? 'min-[900px]:grid-cols-2' : 'min-[900px]:grid-cols-3'
    return (
      <div className="my-5">
        <p className="mb-1.5 mt-0 text-[0.8em] text-text-muted min-[900px]:hidden">Vuốt ngang để xem {figs.length} ảnh →</p>
        <div className={cx('sh-scroll -mx-1 flex snap-x snap-mandatory gap-3 overflow-x-auto px-1 pb-2 min-[900px]:mx-0 min-[900px]:grid min-[900px]:overflow-x-visible min-[900px]:px-0 min-[900px]:pb-0', cols)}>
          {figs.map((f, i) => (
            <div key={i} className="flex w-[82%] shrink-0 snap-start min-[560px]:w-[46%] min-[900px]:w-auto [&>figure]:w-full">
              {f}
            </div>
          ))}
        </div>
      </div>
    )
  }
  return <p {...props}>{children}</p>
}

/** Link ngoài mở tab mới; link nội bộ (#/…) giữ nguyên. */
function Anchor({ node, href = '', children, ...props }) {
  const external = /^https?:\/\//i.test(href)
  return (
    <a href={href} {...props} {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}>
      {children}
    </a>
  )
}

const COMPONENTS = { blockquote: Blockquote, pre: Pre, table: Table, p: Paragraph, section: Section, a: Anchor }

/** Nội dung Markdown của một bài học. */
function LessonContent({ markdown, className, style }) {
  return (
    <div className={cx('lesson', className)} style={style}>
      <ReactMarkdown remarkPlugins={[remarkGfm, remarkLesson]} components={COMPONENTS}>
        {markdown}
      </ReactMarkdown>
    </div>
  )
}

export default memo(LessonContent)
