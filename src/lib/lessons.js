// Nội dung trang Học tập: mỗi bài là content/lessons/<lessonId>.md, được Vite
// gom vào bundle lúc build (không cần fetch) — thêm file .md là web tự nhận.
//
// Quy ước Markdown (xem README):
//   ## Tiêu đề mục {#section-id}   → id cố định để liên kết tới
//   > [!FIX] Tiêu đề              → hộp "Đã sửa so với tài liệu"  ([!NEW] cập nhật hiện nay,
//                                   [!KEY] ý chính, [!TIP] mẹo nhớ, [!WARN] dễ nhầm, [!NOTE] ghi chú)
//   ## Tóm tắt 1 phút {#tom-tat}   → thẻ tóm tắt cuối bài
//   ```cycle                      → sơ đồ các bước (xem components/CycleDiagram.jsx)
import { HEADING_ID, extractCallouts, extractSummary, fold, parseCredit, parseHeading } from './md.js'

export { fold, parseHeading, slugify } from './md.js'

const files = import.meta.glob('../../content/lessons/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
})

/** lessonId -> nội dung Markdown thô */
export const LESSON_MD = {}
for (const [path, raw] of Object.entries(files)) {
  const id = path.split('/').pop().replace(/\.md$/, '')
  LESSON_MD[id] = raw
}

export function hasLessonContent(id) {
  return Boolean(LESSON_MD[id])
}

/** Bỏ cú pháp Markdown để hiển thị/tìm kiếm văn bản thuần. */
export function stripMarkdown(md) {
  return md
    .replace(/```[\s\S]*?```/g, (block) =>
      block
        .split('\n')
        .slice(1, -1)
        .map((l) => l.replace(/^(@|->|~>)\s*/, ''))
        .join(' · ')
    )
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<\/?[a-z][^>]*>/gi, ' ')
    .replace(/^>\s*\[!\w+\]\s*/gm, '')
    .replace(/^>\s?/gm, '')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(HEADING_ID, '')
    .replace(/\{#[a-z0-9-]+\}/g, '')
    .replace(/\|/g, ' ')
    .replace(/^\s*[-:| ]{3,}\s*$/gm, '')
    .replace(/[*_`]/g, '')
    .replace(/^\s*[-+]\s+/gm, '')
    .replace(/\s+/g, ' ')
    .trim()
}

const outlineCache = {}

/**
 * Mục lục của bài: [{ id, text, level, children: [...] }] (cấp 2 chứa cấp 3),
 * kèm `sections` phẳng có văn bản thuần dùng cho tìm kiếm.
 */
export function lessonOutline(lessonId) {
  if (outlineCache[lessonId]) return outlineCache[lessonId]
  const md = LESSON_MD[lessonId] || ''
  const toc = []
  const sections = []
  let current = { id: null, text: '', level: 1, body: [] }
  let inFence = false
  for (const line of md.split('\n')) {
    if (/^```/.test(line)) inFence = !inFence
    const m = !inFence && line.match(/^(#{2,3})\s+(.*)$/)
    if (m) {
      sections.push(current)
      const { text, id } = parseHeading(m[2])
      const level = m[1].length
      current = { id, text, level, body: [] }
      if (level === 2) toc.push({ id, text, level, children: [] })
      else if (toc.length) toc[toc.length - 1].children.push({ id, text, level })
      else toc.push({ id, text, level, children: [] })
    } else {
      current.body.push(line)
    }
  }
  sections.push(current)
  const flat = sections
    .filter((s) => s.id || s.body.join('').trim())
    .map((s) => ({ id: s.id, title: s.text, text: stripMarkdown(s.body.join('\n')) }))
  const result = { toc, sections: flat }
  outlineCache[lessonId] = result
  return result
}

function snippetAround(text, index, len) {
  const start = Math.max(0, index - 60)
  const end = Math.min(text.length, index + len + 90)
  return (start > 0 ? '…' : '') + text.slice(start, end) + (end < text.length ? '…' : '')
}

/**
 * Tìm trong toàn bộ bài học. Khớp không dấu ("tang huyet ap" tìm được "tăng huyết áp").
 * Trả về [{ lessonId, sectionId, sectionTitle, snippet, query }].
 */
export function searchLessons(query, lessonIds, limit = 40) {
  const q = fold(query.trim())
  if (q.length < 2) return []
  const out = []
  for (const lessonId of lessonIds) {
    if (!LESSON_MD[lessonId]) continue
    for (const s of lessonOutline(lessonId).sections) {
      const hay = fold(s.title + ' — ' + s.text)
      const i = hay.indexOf(q)
      if (i === -1) continue
      const full = s.title + ' — ' + s.text
      const snippet = snippetAround(full, i, q.length)
      out.push({ lessonId, sectionId: s.id, sectionTitle: s.title, snippet, query: query.trim() })
      if (out.length >= limit) return out
    }
  }
  return out
}

// ---- hình minh họa ------------------------------------------------------------
// Ảnh minh họa dùng link trực tiếp (https://…), nguồn ghi trong title của ảnh:
//   ![chú thích](https://… "Ảnh: Tác giả · Giấy phép · Nguồn|https://trang-nguon")
// Một số ít hình trích từ chính file gốc nằm ở public/images/lessons/<lessonId>/
// và viết dạng ![chú thích](<lessonId>/<file>).
export function lessonImage(src, title) {
  const credit = parseCredit(title)
  if (/^https?:\/\//i.test(src)) return { url: src, credit }
  return { url: import.meta.env.BASE_URL + 'images/lessons/' + src.replace(/^\.?\/?/, ''), credit }
}

// ---- trang "Đã sửa" và "Ôn nhanh" -----------------------------------------------
const calloutCache = {}
/** Hộp FIX / NEW của một bài: [{ kind, title, body, sectionId, sectionTitle }]. */
export function lessonCorrections(lessonId) {
  if (!calloutCache[lessonId]) calloutCache[lessonId] = extractCallouts(LESSON_MD[lessonId] || '')
  return calloutCache[lessonId]
}

/** Markdown của mục "Tóm tắt 1 phút" của bài, '' nếu chưa có. */
export function lessonSummary(lessonId) {
  return extractSummary(LESSON_MD[lessonId] || '')
}
