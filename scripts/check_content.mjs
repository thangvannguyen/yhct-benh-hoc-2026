// Kiểm tra nội dung bài học trước khi build / deploy.
//
//   npm run check            → kiểm tra cấu trúc (lỗi thì exit 1)
//   npm run check:images     → kiểm tra thêm: mọi link ảnh ngoài còn tải được không (chỉ cảnh báo)
//
// Lỗi (chặn build):
//   - bài trong meta chưa có file .md → chỉ cảnh báo khi còn đang soạn (bỏ qua bằng --strict để thành lỗi)
//   - bài có ít hơn 2 ảnh minh họa
//   - thiếu mục "## Tóm tắt 1 phút {#tom-tat}"
//   - hộp [!FIX] thiếu "Tài liệu gốc", "Đúng là" hoặc "Nguồn"; hộp [!NEW] thiếu "Nguồn"
//   - trùng id mục trong một bài
//   - ảnh nội bộ (không phải http) không có file trong public/images/lessons
//   - ngân hàng câu hỏi data/questions.json: trùng id, đáp án/chủ đề/liên kết lý thuyết không hợp lệ, thiếu câu của đề gốc
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { SUMMARY_ID, extractCallouts, extractImages, parseHeading } from '../src/lib/md.js'

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const meta = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/lessons.meta.json'), 'utf8'))
const args = new Set(process.argv.slice(2))
const STRICT = args.has('--strict')
const CHECK_IMAGES = args.has('--images')
const MIN_IMAGES = 2

const errors = []
const warnings = []
const err = (id, msg) => errors.push(`✗ ${id}: ${msg}`)
const warn = (id, msg) => warnings.push(`! ${id}: ${msg}`)

let ready = 0
const sectionIds = new Set() // "<id bài>/<id mục>" — để kiểm tra liên kết từ câu hỏi
const external = new Map() // url -> [lessonId]
const mdIds = new Set(fs.readdirSync(path.join(ROOT, 'content/lessons')).filter((f) => f.endsWith('.md')).map((f) => f.slice(0, -3)))

for (const id of mdIds) if (!meta.lessons.some((l) => l.id === id)) err(id, 'có file .md nhưng không có trong data/lessons.meta.json')

for (const les of meta.lessons) {
  const file = path.join(ROOT, 'content/lessons', `${les.id}.md`)
  if (!fs.existsSync(file)) {
    ;(STRICT ? err : warn)(les.id, 'chưa có nội dung (content/lessons/' + les.id + '.md)')
    continue
  }
  ready++
  const md = fs.readFileSync(file, 'utf8')

  // id mục trùng
  const seen = new Set()
  let inFence = false
  let hasSummary = false
  for (const line of md.split('\n')) {
    if (/^```/.test(line)) inFence = !inFence
    const h = !inFence && line.match(/^(#{2,3})\s+(.*)$/)
    if (!h) continue
    const { id } = parseHeading(h[2])
    if (seen.has(id)) err(les.id, `trùng id mục "#${id}"`)
    seen.add(id)
    sectionIds.add(`${les.id}/${id}`)
    if (h[1] === '##' && id === SUMMARY_ID) hasSummary = true
  }
  if (!hasSummary) err(les.id, 'thiếu mục "## Tóm tắt 1 phút {#tom-tat}"')
  if (/^#\s/m.test(md)) warn(les.id, 'có tiêu đề cấp 1 (#) — tiêu đề bài lấy từ meta, trong bài chỉ dùng ## và ###')

  // ảnh
  const imgs = extractImages(md)
  if (imgs.length < MIN_IMAGES) err(les.id, `chỉ có ${imgs.length} ảnh minh họa (cần ≥ ${MIN_IMAGES})`)
  for (const im of imgs) {
    if (/^https?:\/\//.test(im.url)) {
      if (!im.title) warn(les.id, `ảnh chưa ghi nguồn: ${im.url}`)
      if (!external.has(im.url)) external.set(im.url, [])
      external.get(im.url).push(les.id)
    } else if (!fs.existsSync(path.join(ROOT, 'public/images/lessons', im.url))) {
      err(les.id, `không thấy file ảnh public/images/lessons/${im.url}`)
    }
    if (!im.alt.trim()) warn(les.id, `ảnh thiếu chú thích: ${im.url}`)
  }

  // hộp FIX / NEW
  for (const c of extractCallouts(md)) {
    const where = `[!${c.kind}] "${c.title}"`
    if (!/Nguồn/i.test(c.body)) err(les.id, `${where} thiếu dòng "Nguồn"`)
    if (c.kind === 'FIX') {
      if (!/Tài liệu gốc/i.test(c.body)) err(les.id, `${where} thiếu "**Tài liệu gốc:**"`)
      if (!/Đúng là/i.test(c.body)) err(les.id, `${where} thiếu "**Đúng là:**"`)
    }
  }
}

// ngân hàng câu hỏi trắc nghiệm
const bank = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/questions.json'), 'utf8'))
const topicIds = new Set(bank.topics.map((t) => t.id))
const questionIds = new Set()
const examNums = new Map(bank.exams.map((e) => [e.id, new Set()]))
for (const q of bank.questions) {
  const where = `questions.json ${q.id}`
  if (questionIds.has(q.id)) err(where, 'trùng id câu hỏi')
  questionIds.add(q.id)
  if (!topicIds.has(q.topic)) err(where, `không có chủ đề "${q.topic}"`)
  if (!q.text?.trim() || !q.explain?.trim() || !q.tip?.trim()) err(where, 'thiếu nội dung câu hỏi, giải thích hoặc mẹo ghi nhớ')
  if (q.options.length < 2 || new Set(q.options).size !== q.options.length) err(where, 'phương án thiếu hoặc trùng nhau')
  if (!/^[A-Z]$/.test(q.answer) || !q.options[q.answer.charCodeAt(0) - 65]) err(where, `đáp án "${q.answer}" không khớp phương án nào`)
  if (q.note && !['doubt', 'info', 'missing'].includes(q.note.kind)) err(where, `loại ghi chú "${q.note.kind}" không hợp lệ`)
  for (const ref of q.refs) if (!sectionIds.has(ref)) err(where, `liên kết lý thuyết "${ref}" không tồn tại`)
  for (const s of q.sources) {
    const [exam, num] = s.split('.')
    if (!examNums.has(exam)) err(where, `nguồn "${s}" không thuộc đề nào`)
    else examNums.get(exam).add(Number(num))
  }
}
for (const e of bank.exams) {
  for (let n = 1; n <= e.total; n++) if (!examNums.get(e.id).has(n)) err('questions.json', `thiếu ${e.title} câu ${n}`)
}

if (CHECK_IMAGES && external.size) {
  console.log(`Đang kiểm tra ${external.size} link ảnh…`)
  const UA = { 'User-Agent': 'Mozilla/5.0 (link check; yhct-benh-hoc-2026)' }
  const urls = [...external.keys()]
  for (let i = 0; i < urls.length; i += 6) {
    await Promise.all(
      urls.slice(i, i + 6).map(async (url) => {
        try {
          let r = await fetch(url, { method: 'HEAD', headers: UA, redirect: 'follow' })
          if (r.status === 405 || r.status === 403) r = await fetch(url, { headers: UA, redirect: 'follow' })
          const type = r.headers.get('content-type') || ''
          if (!r.ok) warn(external.get(url).join(','), `ảnh lỗi HTTP ${r.status}: ${url}`)
          else if (!type.startsWith('image/')) warn(external.get(url).join(','), `link không phải ảnh (${type}): ${url}`)
        } catch (e) {
          warn(external.get(url).join(','), `không tải được ảnh (${e.message}): ${url}`)
        }
      })
    )
  }
}

for (const w of warnings) console.log(w)
for (const e of errors) console.log(e)
console.log(
  `\n${ready}/${meta.lessons.length} bài đã có nội dung · ${bank.questions.length} câu trắc nghiệm · ${external.size} ảnh link ngoài · ${errors.length} lỗi · ${warnings.length} cảnh báo`
)
process.exit(errors.length ? 1 : 0)
