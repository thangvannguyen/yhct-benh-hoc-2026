import { CHAPTERS, LESSONS } from '../lib/data.js'
import { Container, SectionTitle } from '../components/ui.jsx'
import LessonIcon, { ICON_NAMES } from '../components/LessonIcon.jsx'

function Tile({ icon, label, missing }) {
  return (
    <div className="flex flex-col items-center gap-1.5 rounded-[14px] border border-border bg-surface p-3 text-center shadow-soft-sm">
      <LessonIcon icon={icon} className="text-[2.2rem]" />
      <span className="text-[0.72rem] leading-tight text-text-muted">{label}</span>
      {missing && <span className="text-[0.68rem] font-bold text-danger">chưa vẽ</span>}
    </div>
  )
}

/** Trang ẩn (#/icons) để soát toàn bộ icon tự vẽ, cả giao diện sáng lẫn tối. */
export default function IconGallery() {
  const names = new Set(ICON_NAMES)
  const used = new Set([...CHAPTERS.map((c) => c.icon), ...LESSONS.map((l) => l.icon)].map((i) => i.slice(4)))
  const ui = ICON_NAMES.filter((n) => !used.has(n))
  const grid = 'grid grid-cols-3 gap-2.5 min-[480px]:grid-cols-4 min-[720px]:grid-cols-6'
  return (
    <Container wide>
      <h1 className="m-0 mb-1 text-[1.5rem] font-extrabold">Bộ icon</h1>
      <p className="m-0 mb-2 text-[0.9rem] text-text-muted">{ICON_NAMES.length} icon tự vẽ (SVG 64×64).</p>
      <SectionTitle>Chương</SectionTitle>
      <div className={grid}>
        {CHAPTERS.map((c) => (
          <Tile key={c.id} icon={c.icon} label={`${c.num}. ${c.title}`} missing={!names.has(c.icon.slice(4))} />
        ))}
      </div>
      <SectionTitle>Bài học</SectionTitle>
      <div className={grid}>
        {LESSONS.map((l) => (
          <Tile key={l.id} icon={l.icon} label={`${l.code} ${l.short}`} missing={!names.has(l.icon.slice(4))} />
        ))}
      </div>
      <SectionTitle>Giao diện</SectionTitle>
      <div className={grid}>
        {ui.map((n) => (
          <Tile key={n} icon={`svg:${n}`} label={n} />
        ))}
      </div>
    </Container>
  )
}
