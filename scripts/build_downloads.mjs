// Sinh file tải về cho từng bài học (bản đã chỉnh sửa, từ chính nội dung web):
//
//   npm run downloads
//     → public/downloads/bai/BH-CC-BB_Ten-bai.docx         (Word: tài liệu học tập để in, photo, đóng cuốn)
//     → public/downloads/BH-Benh-hoc-noi-khoa-2026_Word.zip  (mọi bài, xếp theo thư mục chương + mục lục)
//     → public/downloads/manifest.json                      (dung lượng, để giao diện hiển thị)
//
//   npm run downloads -- tang-huyet-ap   → chỉ làm một bài (không tạo zip)
//
// Định dạng Word: Times New Roman 13 pt, chữ đen, không tô màu; A4, lề trái 3 cm (đóng gáy);
// hộp "Đã sửa", "Cập nhật"… là khung viền đen mảnh; "Tóm tắt 1 phút" là khung viền đôi.
//
// GitHub Actions chạy script này trước `vite build`; thư mục public/downloads
// không đưa vào git.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import archiver from 'archiver'
import { unified } from 'unified'
import remarkParse from 'remark-parse'
import remarkGfm from 'remark-gfm'
import {
  AlignmentType,
  BorderStyle,
  Document,
  Footer,
  HeadingLevel,
  LevelFormat,
  LineRuleType,
  Packer,
  PageNumber,
  Paragraph,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from 'docx'
import remarkLesson, { CALLOUT_DEFAULT_TITLE, textOf } from '../src/lib/remarkLesson.js'
import { COURSE_TITLE, SITE_URL, ZIP_NAME, buildCatalog, chapterFolder, lessonFileBase } from '../src/lib/catalog.js'

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const OUT = path.join(ROOT, 'public', 'downloads')
const OUT_LESSON = path.join(OUT, 'bai')
const meta = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'lessons.meta.json'), 'utf8'))
const { chapters, lessons } = buildCatalog(meta)
const chapterOf = (l) => chapters.find((c) => c.id === l.chapter)

const only = process.argv.slice(2).filter((a) => !a.startsWith('--'))
const readMd = (id) => {
  const f = path.join(ROOT, 'content', 'lessons', `${id}.md`)
  return fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : null
}
const READY = lessons.filter((l) => readMd(l.id) && (!only.length || only.includes(l.id)))
const TODAY = new Date().toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' })

/** Markdown → mdast (dùng chung plugin với web). */
function parse(md) {
  const proc = unified().use(remarkParse).use(remarkGfm).use(remarkLesson)
  return proc.runSync(proc.parse(md))
}

// ---------------------------------------------------------------------------
// Bố cục trang, cỡ chữ (DXA: 1 cm = 567; cỡ chữ tính bằng nửa point)
// ---------------------------------------------------------------------------
const FONT = 'Times New Roman'
const pt = (n) => Math.round(n * 2)
const BODY = pt(13)
const SMALL = pt(12)
const LINE = 288 // giãn dòng 1,2
const PAGE = { width: 11906, height: 16838, margin: { top: 1134, bottom: 1134, left: 1701, right: 1134, header: 567, footer: 567 } }
const TEXT_W = PAGE.width - PAGE.margin.left - PAGE.margin.right // 9071 ≈ 16 cm
const BOX_PAD = 142 // lề trong khung ≈ 0,25 cm
const CELL_PAD = { top: 40, bottom: 40, left: 85, right: 85 }

const line = (size = 4, style = BorderStyle.SINGLE) => ({ style, size, color: '000000' })
const NONE = { style: BorderStyle.NONE, size: 0, color: 'auto' }
const boxBorders = (b) => ({ top: b, bottom: b, left: b, right: b })

/** Nhãn hộp ghi chú trong bản in (không dùng biểu tượng, chỉ chữ). */
const CALLOUT_LABEL = { key: 'Ghi nhớ', tip: 'Mẹo nhớ', warn: 'Lưu ý', note: 'Ghi chú', fix: 'Đã sửa', new: 'Cập nhật' }

// ---------------------------------------------------------------------------
// Chữ: chuyển chữ số trên/dưới dòng (SpO₂, 10¹²…) thành định dạng chỉ số của Word
// để phông Times New Roman hiển thị đúng; bỏ biểu tượng trang trí.
// ---------------------------------------------------------------------------
const SUB = '₀₁₂₃₄₅₆₇₈₉₊₋'
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻'
const PLAIN = '0123456789+-'

function textRuns(text, style = {}) {
  const clean = text.replace(/\s*\{#[a-z0-9-]+\}\s*$/, '').replace(/[✏★⚠↻⏱]️?\s?/g, '')
  const out = []
  let buf = ''
  let mode = null
  const flush = () => {
    if (!buf) return
    out.push(new TextRun({ text: buf, font: FONT, ...style, ...(mode === 'sub' ? { subScript: true } : mode === 'sup' ? { superScript: true } : {}) }))
    buf = ''
  }
  for (const ch of clean) {
    let m = null
    let c = ch
    let i = SUB.indexOf(ch)
    if (i >= 0) [m, c] = ['sub', PLAIN[i]]
    else if ((i = SUP.indexOf(ch)) >= 0) [m, c] = ['sup', PLAIN[i]]
    if (m !== mode) {
      flush()
      mode = m
    }
    buf += c
  }
  flush()
  return out
}

function inlineRuns(nodes, style = {}) {
  const out = []
  for (const n of nodes || []) {
    if (n.type === 'text') out.push(...textRuns(n.value, style))
    else if (n.type === 'strong') out.push(...inlineRuns(n.children, { ...style, bold: true }))
    else if (n.type === 'emphasis') out.push(...inlineRuns(n.children, { ...style, italics: true }))
    else if (n.type === 'delete') out.push(...inlineRuns(n.children, { ...style, strike: true }))
    else if (n.type === 'inlineCode') out.push(...textRuns(n.value, style))
    else if (n.type === 'break') out.push(new TextRun({ break: 1, font: FONT }))
    else if (n.type === 'link') out.push(...inlineRuns(n.children, style))
    else if (n.type === 'image') out.push(...textRuns(`(Hình: ${n.alt})`, { ...style, italics: true }))
    else if (n.children) out.push(...inlineRuns(n.children, style))
  }
  return out
}

// ---------------------------------------------------------------------------
// Khối: đoạn văn, danh sách, bảng, khung ghi chú
// ---------------------------------------------------------------------------
const body = (opts) => new Paragraph({ alignment: AlignmentType.JUSTIFIED, spacing: { after: 80, line: LINE }, ...opts })
// Đoạn trống ngăn cách (dòng cao đúng 6 pt — không tạo khoảng trắng lớn giữa các khung).
const spacer = (after = 80) => new Paragraph({ spacing: { before: 0, after, line: 120, lineRule: LineRuleType.EXACT }, children: [] })
const LIST_INDENT = (lvl) => ({ left: 567 + lvl * 397, hanging: 284 })

/** Độ rộng cột theo lượng chữ trong cột (cột ngắn hẹp, cột dài rộng), tổng = width. */
function columnWidths(rows, width) {
  const n = Math.max(...rows.map((r) => r.children.length))
  const lens = Array.from({ length: n }, () => [])
  rows.forEach((r) => r.children.forEach((c, i) => lens[i].push(textOf(c).length)))
  const weight = lens.map((l) => {
    const max = Math.max(1, ...l)
    const avg = l.reduce((a, b) => a + b, 0) / Math.max(1, l.length)
    return Math.min(Math.max(0.6 * avg + 0.4 * Math.min(max, 90), 7), 70)
  })
  const sum = weight.reduce((a, b) => a + b, 0)
  const min = Math.min(1000, Math.floor(width / n))
  let w = weight.map((x) => Math.max(min, Math.round((width * x) / sum)))
  const over = w.reduce((a, b) => a + b, 0) - width
  const widest = w.indexOf(Math.max(...w))
  w[widest] -= over
  return w
}

function dataTable(n, width) {
  const widths = columnWidths(n.children, width)
  const b = line(4)
  const rows = n.children.map(
    (row, ri) =>
      new TableRow({
        tableHeader: ri === 0,
        cantSplit: true,
        children: widths.map((cw, ci) => {
          const cell = row.children[ci]
          return new TableCell({
            width: { size: cw, type: WidthType.DXA },
            margins: CELL_PAD,
            borders: boxBorders(b),
            children: [
              new Paragraph({
                spacing: { after: 0, line: 252 },
                children: cell ? inlineRuns(cell.children, { size: SMALL, ...(ri === 0 ? { bold: true } : {}) }) : [],
              }),
            ],
          })
        }),
      })
  )
  return new Table({
    width: { size: width, type: WidthType.DXA },
    columnWidths: widths,
    borders: { ...boxBorders(b), insideHorizontal: b, insideVertical: b },
    rows,
  })
}

/** Khung một ô (hộp ghi chú, tóm tắt, sơ đồ). Ô bảng Word phải kết thúc bằng một đoạn văn. */
function frame(children, width, border = line(4)) {
  const kids = children.length ? [...children] : [spacer(0)]
  if (kids[kids.length - 1] instanceof Table) kids.push(spacer(0))
  return new Table({
    width: { size: width, type: WidthType.DXA },
    columnWidths: [width],
    borders: { ...boxBorders(border), insideHorizontal: NONE, insideVertical: NONE },
    rows: [
      new TableRow({
        children: [
          new TableCell({
            width: { size: width, type: WidthType.DXA },
            margins: { top: 100, bottom: 60, left: BOX_PAD, right: BOX_PAD },
            borders: boxBorders(border),
            children: kids,
          }),
        ],
      }),
    ],
  })
}

function flowBlocks(code) {
  const out = []
  let step = 0
  for (const raw of code.split('\n')) {
    const s = raw.trim()
    if (!s) continue
    if (s.startsWith('@')) {
      out.push(new Paragraph({ keepNext: true, spacing: { after: 80, line: LINE }, children: textRuns(s.slice(1).trim(), { bold: true }) }))
    } else if (s.startsWith('->')) {
      const t = s.slice(2).trim()
      out.push(new Paragraph({ keepNext: true, alignment: AlignmentType.CENTER, spacing: { after: 40, line: 240 }, children: textRuns(t ? `↓ ${t}` : '↓', { italics: true }) }))
    } else if (s.startsWith('~>')) {
      out.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 40, line: 240 }, children: textRuns(`(quay lại bước 1) ${s.slice(2).trim()}`, { italics: true }) }))
    } else {
      const m = s.match(/^\[([^\]]+)\]\s*(.*)$/)
      out.push(
        new Paragraph({
          keepNext: true,
          spacing: { after: 40, line: LINE },
          indent: { left: 397, hanging: 397 },
          children: [
            ...textRuns(`${++step}. `, { bold: true }),
            ...(m ? [...textRuns(m[1], { bold: true }), ...(m[2] ? textRuns(`: ${m[2]}`) : [])] : textRuns(s)),
          ],
        })
      )
    }
  }
  return out
}

function docxBlocks(nodes, ctx) {
  const out = []
  const width = ctx.width
  for (const n of nodes) {
    switch (n.type) {
      case 'heading': {
        const level = n.depth <= 2 ? HeadingLevel.HEADING_1 : n.depth === 3 ? HeadingLevel.HEADING_2 : HeadingLevel.HEADING_3
        out.push(new Paragraph({ heading: level, children: inlineRuns(n.children) }))
        break
      }
      case 'paragraph': {
        const kids = n.children.filter((k) => !(k.type === 'text' && !k.value.trim()))
        if (kids.length && kids.every((k) => k.type === 'image')) {
          kids.forEach((k) =>
            out.push(new Paragraph({ spacing: { after: 80, line: 252 }, children: textRuns(`(Hình minh họa: ${k.alt} — xem trên web)`, { italics: true, size: pt(11) }) }))
          )
        } else out.push(body({ children: inlineRuns(n.children) }))
        break
      }
      case 'list': {
        const level = ctx.level || 0
        const instance = ++ctx.listCount
        n.children.forEach((item) => {
          item.children.forEach((c, j) => {
            if (c.type === 'paragraph') {
              out.push(
                body({
                  spacing: { after: 40, line: LINE },
                  ...(j === 0
                    ? { numbering: n.ordered ? { reference: 'ol', level, instance } : { reference: 'ul', level } }
                    : { indent: { left: LIST_INDENT(level).left } }),
                  children: inlineRuns(c.children),
                })
              )
            } else out.push(...docxBlocks([c], { ...ctx, level: Math.min(level + 1, 3) }))
          })
        })
        break
      }
      case 'table':
        out.push(dataTable(n, width), spacer(60))
        break
      case 'blockquote': {
        const kind = n.data?.hProperties?.['data-callout']
        if (kind) {
          const title = n.data.hProperties['data-title'] || ''
          const head = new Paragraph({
            keepNext: true,
            spacing: { after: 60, line: LINE },
            children: [
              ...textRuns(CALLOUT_LABEL[kind].toUpperCase(), { bold: true }),
              ...(title && title !== CALLOUT_DEFAULT_TITLE[kind] ? textRuns(` – ${title}`, { bold: true }) : []),
            ],
          })
          const inner = docxBlocks(n.children, { ...ctx, width: width - 2 * BOX_PAD, level: 0 })
          out.push(frame([head, ...inner], width), spacer(100))
        } else {
          // Trích dẫn thường (không phải hộp ghi chú): in như đoạn văn bình thường.
          for (const b of docxBlocks(n.children, { ...ctx, level: 0 })) out.push(b)
        }
        break
      }
      case 'code':
        if (n.lang === 'flow' || n.lang === 'cycle') out.push(frame(flowBlocks(n.value), width), spacer(100))
        else out.push(body({ children: textRuns(n.value) }))
        break
      case 'summaryBox':
        out.push(frame(docxBlocks(n.children, { ...ctx, width: width - 2 * BOX_PAD, level: 0 }), width, line(6, BorderStyle.DOUBLE)))
        break
      case 'thematicBreak':
        out.push(new Paragraph({ border: { bottom: line(4) }, spacing: { after: 120 }, children: [] }))
        break
      default:
        if (n.children) out.push(...docxBlocks(n.children, ctx))
    }
  }
  return out
}

// ---------------------------------------------------------------------------
// Tài liệu Word
// ---------------------------------------------------------------------------
const NUMBERING = {
  config: [
    {
      reference: 'ul',
      levels: ['•', '–', '+', '·'].map((text, level) => ({
        level,
        format: LevelFormat.BULLET,
        text,
        alignment: AlignmentType.LEFT,
        style: { paragraph: { indent: LIST_INDENT(level) }, run: { font: FONT } },
      })),
    },
    {
      reference: 'ol',
      levels: [LevelFormat.DECIMAL, LevelFormat.LOWER_LETTER, LevelFormat.LOWER_ROMAN, LevelFormat.DECIMAL].map((format, level) => ({
        level,
        format,
        text: `%${level + 1}${level === 1 ? ')' : '.'}`,
        alignment: AlignmentType.LEFT,
        style: { paragraph: { indent: LIST_INDENT(level) }, run: { font: FONT } },
      })),
    },
  ],
}

const STYLES = {
  default: {
    document: { run: { font: FONT, size: BODY, color: '000000' }, paragraph: { spacing: { line: LINE } } },
    title: { run: { font: FONT, size: pt(16), bold: true, allCaps: true, color: '000000' }, paragraph: { alignment: AlignmentType.CENTER, spacing: { before: 60, after: 60 } } },
    heading1: { run: { font: FONT, size: pt(13.5), bold: true, allCaps: true, color: '000000' }, paragraph: { spacing: { before: 240, after: 100 }, keepNext: true } },
    heading2: { run: { font: FONT, size: BODY, bold: true, color: '000000' }, paragraph: { spacing: { before: 180, after: 80 }, keepNext: true } },
    heading3: { run: { font: FONT, size: BODY, bold: true, italics: true, color: '000000' }, paragraph: { spacing: { before: 120, after: 60 }, keepNext: true } },
    // Không dùng trong bài, nhưng đặt chữ đen để người học tự sửa file trong Word cũng không ra chữ màu.
    heading4: { run: { font: FONT, size: BODY, italics: true, color: '000000' }, paragraph: { spacing: { before: 120, after: 60 }, keepNext: true } },
    heading5: { run: { font: FONT, size: BODY, color: '000000' }, paragraph: { spacing: { before: 120, after: 60 }, keepNext: true } },
    heading6: { run: { font: FONT, size: BODY, color: '000000' }, paragraph: { spacing: { before: 120, after: 60 }, keepNext: true } },
  },
}

const SECTION_PROPS = {
  page: { size: { width: PAGE.width, height: PAGE.height }, margin: PAGE.margin },
}

const pageFooter = (label) =>
  new Footer({
    children: [
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [new TextRun({ text: `${label} – Trang `, font: FONT, size: pt(10) }), new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: pt(10) })],
      }),
    ],
  })

function lessonDocx(lesson, md) {
  const ch = chapterOf(lesson)
  const blocks = docxBlocks(parse(md).children, { listCount: 0, width: TEXT_W, level: 0 })
  return new Document({
    creator: SITE_URL,
    title: `${lesson.code} ${lesson.title}`,
    numbering: NUMBERING,
    styles: STYLES,
    sections: [
      {
        properties: SECTION_PROPS,
        footers: { default: pageFooter(`${COURSE_TITLE} – Bài ${lesson.code}`) },
        children: [
          new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 60 }, children: textRuns(`CHƯƠNG ${ch.num}. ${ch.title.toUpperCase()}`, { bold: true, size: pt(11) }) }),
          new Paragraph({ heading: HeadingLevel.TITLE, children: textRuns(`Bài ${lesson.code}. ${lesson.title}`) }),
          ...(lesson.en ? [new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 60 }, children: textRuns(lesson.en, { italics: true, size: SMALL }) })] : []),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 60, after: 240, line: 252 },
            border: { bottom: line(6) },
            children: textRuns(
              `Bản đã chỉnh sửa từ tài liệu của BS Huân, cập nhật ${TODAY}. Mục "Đã sửa": chỗ tài liệu gốc sai và nội dung đúng; mục "Cập nhật": kiến thức hiện nay bổ sung. Hình minh họa xem tại ${SITE_URL}`,
              { italics: true, size: pt(10.5) }
            ),
          }),
          ...blocks,
        ],
      },
    ],
  })
}

/** 00_Muc-luc.docx: danh sách mọi chương, bài, tên file. */
function tocDocx() {
  const widths = [1134, 4536, TEXT_W - 1134 - 4536]
  const b = line(4)
  const cell = (text, w, bold) =>
    new TableCell({
      width: { size: w, type: WidthType.DXA },
      margins: CELL_PAD,
      borders: boxBorders(b),
      children: [new Paragraph({ spacing: { after: 0, line: 252 }, children: textRuns(text, { size: pt(11.5), ...(bold ? { bold: true } : {}) }) })],
    })
  const children = [
    new Paragraph({ heading: HeadingLevel.TITLE, children: textRuns(`${COURSE_TITLE} – Mục lục`) }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 240, line: 252 },
      border: { bottom: line(6) },
      children: textRuns(
        `${chapters.length} chương, ${lessons.length} bài: khám bệnh → hội chứng → bệnh theo hệ cơ quan → cấp cứu → ngộ độc. Bản đã chỉnh sửa từ tài liệu của BS Huân, cập nhật ${TODAY}. Học trực tuyến: ${SITE_URL}`,
        { italics: true, size: pt(10.5) }
      ),
    }),
  ]
  for (const ch of chapters) {
    children.push(new Paragraph({ heading: HeadingLevel.HEADING_1, children: textRuns(`Chương ${ch.num}. ${ch.title}`) }))
    const rows = [
      new TableRow({ tableHeader: true, children: [cell('Mã', widths[0], true), cell('Tên bài', widths[1], true), cell('Tên file', widths[2], true)] }),
      ...lessons
        .filter((x) => x.chapter === ch.id)
        .map(
          (l) =>
            new TableRow({
              cantSplit: true,
              children: [cell(l.code, widths[0], true), cell(l.title + (l.en ? ` (${l.en})` : ''), widths[1]), cell(`${chapterFolder(ch)}/${lessonFileBase(l)}.docx`, widths[2])],
            })
        ),
    ]
    children.push(new Table({ width: { size: TEXT_W, type: WidthType.DXA }, columnWidths: widths, borders: { ...boxBorders(b), insideHorizontal: b, insideVertical: b }, rows }), spacer(60))
  }
  return new Document({
    creator: SITE_URL,
    title: `${COURSE_TITLE} – Mục lục`,
    styles: STYLES,
    sections: [{ properties: SECTION_PROPS, footers: { default: pageFooter(`${COURSE_TITLE} – Mục lục`) }, children }],
  })
}

// ---------------------------------------------------------------------------
// ZIP + manifest
// ---------------------------------------------------------------------------
function makeZip(entries, file) {
  return new Promise((resolve, reject) => {
    const output = fs.createWriteStream(file)
    const zip = archiver('zip', { zlib: { level: 9 } })
    output.on('close', resolve)
    zip.on('error', reject)
    zip.pipe(output)
    for (const e of entries) e.file ? zip.file(e.file, { name: e.name }) : zip.append(e.content, { name: e.name })
    zip.finalize()
  })
}

const README = () => `${COURSE_TITLE.toUpperCase()} – YHCT 2026
Tài liệu học tập (bản đã chỉnh sửa), cập nhật ${TODAY}

- ${chapters.length} chương, ${lessons.length} bài; mỗi thư mục là một chương, tên file bắt đầu bằng mã bài
  BH-CC-BB (CC = chương, BB = bài) nên mở ra là đúng thứ tự học.
- 00_Muc-luc.docx: danh sách toàn bộ bài.
- Định dạng để in, photo, đóng cuốn: khổ A4, Times New Roman 13, lề trái 3 cm, chữ đen.
- Nội dung giữ khung bài của thầy (BS Huân). Khung "ĐÃ SỬA" ghi chỗ tài liệu gốc sai và nội dung đúng;
  khung "CẬP NHẬT" ghi kiến thức hiện nay ở chỗ tài liệu đã cũ. Cuối mỗi bài có "Tóm tắt 1 phút".
- Hình minh họa, tìm kiếm, ôn nhanh: học trực tuyến tại https://${SITE_URL}
`

fs.mkdirSync(OUT_LESSON, { recursive: true })
const manifestFile = path.join(OUT, 'manifest.json')
const manifest = fs.existsSync(manifestFile) && only.length ? JSON.parse(fs.readFileSync(manifestFile, 'utf8')) : { lessons: {} }
const kb = (f) => Math.round(fs.statSync(f).size / 1024)

// Xoá file cũ (bài đã đổi tên) khi tạo lại toàn bộ.
if (!only.length) for (const f of fs.readdirSync(OUT_LESSON)) fs.rmSync(path.join(OUT_LESSON, f))
for (const f of fs.readdirSync(OUT)) if (/\.zip$/.test(f) && f !== ZIP_NAME && !only.length) fs.rmSync(path.join(OUT, f))

const zipEntries = []
for (const lesson of READY) {
  const base = lessonFileBase(lesson)
  const docx = path.join(OUT_LESSON, `${base}.docx`)
  fs.writeFileSync(docx, await Packer.toBuffer(lessonDocx(lesson, readMd(lesson.id))))
  manifest.lessons[lesson.id] = { docx: fs.statSync(docx).size }
  zipEntries.push({ file: docx, name: `${chapterFolder(chapterOf(lesson))}/${base}.docx` })
  console.log(`${lesson.code} ${lesson.id.padEnd(30)} Word ${String(kb(docx)).padStart(4)} KB`)
}

if (!only.length) {
  zipEntries.unshift({ content: await Packer.toBuffer(tocDocx()), name: '00_Muc-luc.docx' }, { content: README(), name: 'README.txt' })
  const zipFile = path.join(OUT, ZIP_NAME)
  await makeZip(zipEntries, zipFile)
  manifest.zip = { size: fs.statSync(zipFile).size, count: READY.length }
  console.log(`\n${ZIP_NAME}: ${READY.length} bài · ${kb(zipFile)} KB`)
}
manifest.generated = new Date().toISOString()
fs.writeFileSync(manifestFile, JSON.stringify(manifest, null, 1))
