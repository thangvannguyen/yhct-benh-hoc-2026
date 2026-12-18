import { SUMMARY_ID, parseHeading } from './md.js'

// Plugin remark dùng chung cho web (LessonContent.jsx) và file tải về
// (scripts/build_downloads.mjs), để file Word hiển thị đúng như trên web.

export const CALLOUT_KINDS = ['KEY', 'TIP', 'WARN', 'NOTE', 'FIX', 'NEW']

/** Tiêu đề mặc định của từng loại hộp khi tác giả không tự đặt. */
export const CALLOUT_DEFAULT_TITLE = {
  key: 'Ý chính cần nhớ',
  tip: 'Mẹo ghi nhớ',
  warn: 'Dễ nhầm',
  note: 'Ghi chú',
  fix: 'Đã sửa so với tài liệu',
  new: 'Cập nhật hiện nay',
}

const CALLOUT_RE = new RegExp(`^\\[!(${CALLOUT_KINDS.join('|')})\\][ \\t]*([^\\n]*)\\n?`)

export function textOf(node) {
  if (!node) return ''
  if (node.type === 'text' || node.type === 'inlineCode') return node.value
  return (node.children || []).map(textOf).join('')
}

/**
 * Trong hộp ghi chú, mỗi dòng Markdown là một ý ("Tài liệu gốc: …" / "Đúng là: …")
 * → giữ xuống dòng thay vì nối thành một đoạn.
 */
function keepLineBreaks(box) {
  const visit = (n) => {
    if (n.type === 'paragraph') {
      const out = []
      for (const c of n.children) {
        if (c.type === 'text' && c.value.includes('\n')) {
          c.value.split('\n').forEach((part, i) => {
            if (i > 0) out.push({ type: 'break' })
            if (part) out.push({ type: 'text', value: part })
          })
        } else out.push(c)
      }
      n.children = out
    }
    ;(n.children || []).forEach(visit)
  }
  visit(box)
}

/**
 * - heading "Tiêu đề {#id}" → <h2 id="id">Tiêu đề</h2> (id tự sinh nếu thiếu),
 *   cùng quy tắc với lessonOutline() nên mục lục và liên kết luôn khớp.
 * - blockquote mở đầu bằng [!KEY] / [!TIP] / [!WARN] / [!NOTE] / [!FIX] / [!NEW]
 *   → hộp ghi chú (data-callout, data-title).
 * - mục "## Tóm tắt 1 phút {#tom-tat}" cùng nội dung phía sau (tới tiêu đề cấp 2
 *   kế tiếp) → <section data-summary> để hiển thị thành thẻ tóm tắt.
 */
export default function remarkLesson() {
  return (tree) => {
    const walk = (node) => {
      if (node.type === 'heading' && node.depth <= 3) {
        const last = node.children[node.children.length - 1]
        const { id } = parseHeading(textOf(node))
        if (last && last.type === 'text') last.value = last.value.replace(/\s*\{#[a-z0-9-]+\}\s*$/, '')
        node.data = { ...(node.data || {}), hProperties: { id } }
      }
      if (node.type === 'blockquote') {
        const para = node.children[0]
        const first = para && para.type === 'paragraph' ? para.children[0] : null
        const m = first && first.type === 'text' && first.value.match(CALLOUT_RE)
        if (m) {
          first.value = first.value.slice(m[0].length)
          if (!first.value) para.children.shift()
          if (!para.children.length) node.children.shift()
          const kind = m[1].toLowerCase()
          keepLineBreaks(node)
          node.data = {
            ...(node.data || {}),
            hProperties: { 'data-callout': kind, 'data-title': m[2].trim() || CALLOUT_DEFAULT_TITLE[kind] },
          }
        }
      }
      ;(node.children || []).forEach(walk)
    }
    walk(tree)

    // Gói mục Tóm tắt 1 phút thành một khối riêng.
    const kids = tree.children
    const i = kids.findIndex((n) => n.type === 'heading' && n.depth === 2 && n.data?.hProperties?.id === SUMMARY_ID)
    if (i !== -1) {
      let j = i + 1
      while (j < kids.length && !(kids[j].type === 'heading' && kids[j].depth <= 2)) j++
      const box = {
        type: 'summaryBox',
        data: { hName: 'section', hProperties: { 'data-summary': 'true', className: ['summary-card'] } },
        children: kids.slice(i, j),
      }
      kids.splice(i, j - i, box)
    }
  }
}
