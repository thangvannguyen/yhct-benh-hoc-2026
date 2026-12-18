// Hàm thuần xử lý Markdown bài học — KHÔNG dùng API riêng của Vite để
// scripts/*.mjs (chạy bằng Node) import chung được với web.

export const HEADING_ID = /\s*\{#([a-z0-9-]+)\}\s*$/

/** "Chu trình phát triển" -> "chu-trinh-phat-trien" (bỏ dấu tiếng Việt). */
export function slugify(text) {
  return String(text)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

/** Tách "Tiêu đề {#id}" -> { text, id }; id tự sinh nếu không ghi. */
export function parseHeading(raw) {
  const m = raw.match(HEADING_ID)
  const text = raw.replace(HEADING_ID, '').trim()
  return { text, id: m ? m[1] : slugify(text) }
}

/** Chuẩn hoá để so khớp không phân biệt dấu/hoa thường. */
export function fold(s) {
  return String(s)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
}

/** Id của mục "Tóm tắt 1 phút" — mục cuối mỗi bài, hiển thị thành thẻ riêng. */
export const SUMMARY_ID = 'tom-tat'

/**
 * Nguồn ảnh ghi trong title của ảnh Markdown:
 *   ![chú thích](https://… "Ảnh: Tác giả · CC BY-SA 4.0 · Wikimedia Commons|https://trang-nguon")
 * -> { text: "Ảnh: Tác giả · CC BY-SA 4.0 · Wikimedia Commons", link: "https://trang-nguon" }
 */
export function parseCredit(title) {
  if (!title) return null
  const i = title.lastIndexOf('|')
  if (i === -1) return { text: title.trim(), link: null }
  return { text: title.slice(0, i).trim(), link: title.slice(i + 1).trim() || null }
}

/**
 * Các hộp FIX ("✏ Đã sửa") và NEW ("Cập nhật hiện nay") trong một bài:
 * [{ kind, title, body, sectionId, sectionTitle }] — dùng cho trang "Đã sửa".
 */
export function extractCallouts(md, kinds = ['FIX', 'NEW']) {
  const out = []
  let section = { id: null, text: '' }
  let inFence = false
  let cur = null
  const flush = () => {
    if (cur) out.push({ ...cur, body: cur.body.join('\n').trim() })
    cur = null
  }
  for (const line of md.split('\n')) {
    if (/^```/.test(line)) inFence = !inFence
    if (inFence) continue
    const h = line.match(/^(#{2,3})\s+(.*)$/)
    if (h) {
      flush()
      section = parseHeading(h[2])
      continue
    }
    const start = line.match(/^>\s*\[!(\w+)\][ \t]*(.*)$/)
    if (start) {
      flush()
      if (kinds.includes(start[1])) {
        cur = { kind: start[1], title: start[2].trim(), body: [], sectionId: section.id, sectionTitle: section.text }
      }
      continue
    }
    if (cur) {
      if (/^>/.test(line)) cur.body.push(line.replace(/^>\s?/, ''))
      else flush()
    }
  }
  flush()
  return out
}

/** Nội dung Markdown của mục "Tóm tắt 1 phút" (không gồm dòng tiêu đề), hoặc ''. */
export function extractSummary(md) {
  const lines = md.split('\n')
  const start = lines.findIndex((l) => /^##\s+/.test(l) && parseHeading(l.replace(/^##\s+/, '')).id === SUMMARY_ID)
  if (start === -1) return ''
  const rest = lines.slice(start + 1)
  const end = rest.findIndex((l) => /^##?\s+/.test(l))
  return (end === -1 ? rest : rest.slice(0, end)).join('\n').trim()
}

/** Ảnh trong Markdown: [{ alt, url, title }]. */
export function extractImages(md) {
  const out = []
  const re = /!\[([^\]]*)\]\((\S+?)(?:\s+"([^"]*)")?\)/g
  let m
  while ((m = re.exec(md))) out.push({ alt: m[1], url: m[2], title: m[3] || null })
  return out
}
