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
  `\n${ready}/${meta.lessons.length} bài đã có nội dung · ${external.size} ảnh link ngoài · ${errors.length} lỗi · ${warnings.length} cảnh báo`
)
process.exit(errors.length ? 1 : 0)
