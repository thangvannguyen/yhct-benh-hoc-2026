// Sinh file tải về cho từng bài học (bản đã chỉnh sửa, từ chính nội dung web):
//
//   npm run downloads
//     → public/downloads/bai/BH-CC-BB_Ten-bai.docx         (Word: chữ + bảng, để học / ghi chú / in)
//     → public/downloads/BH-Benh-hoc-noi-khoa-2026_Word.zip  (mọi bài, xếp theo thư mục chương + mục lục)
//     → public/downloads/manifest.json                      (dung lượng, để giao diện hiển thị)
//
//   npm run downloads -- tang-huyet-ap   → chỉ làm một bài (không tạo zip)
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
  Packer,
  PageNumber,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from 'docx'
import remarkLesson, { CALLOUT_DEFAULT_TITLE } from '../src/lib/remarkLesson.js'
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

const CALLOUT_LABEL = { key: '★ Ý chính', tip: 'Mẹo nhớ', warn: '⚠ Dễ nhầm', note: 'Ghi chú', fix: '✏ Đã sửa', new: '↻ Cập nhật' }

/** Markdown → mdast (dùng chung plugin với web). */
function parse(md) {
  const proc = unified().use(remarkParse).use(remarkGfm).use(remarkLesson)
  return proc.runSync(proc.parse(md))
}

// ---------------------------------------------------------------------------
// Word (chữ + bảng; hình chỉ ghi chú thích — file nhẹ, dễ ghi chú)
// ---------------------------------------------------------------------------
const FONT = 'Times New Roman'
const COLORS = { key: '0F766E', tip: 'B45309', warn: 'B91C1C', note: '555555', fix: '6D28D9', new: '075985' }
const FILLS = { key: 'EFFCF9', tip: 'FFFBEB', warn: 'FEF2F2', note: 'F5F5F5', fix: 'F6F3FF', new: 'F0F8FF' }

function inlineRuns(nodes, style = {}) {
  const out = []
  for (const n of nodes || []) {
    if (n.type === 'text') out.push(new TextRun({ text: n.value.replace(/\s*\{#[a-z0-9-]+\}\s*$/, ''), font: FONT, ...style }))
    else if (n.type === 'strong') out.push(...inlineRuns(n.children, { ...style, bold: true }))
    else if (n.type === 'emphasis') out.push(...inlineRuns(n.children, { ...style, italics: true }))
    else if (n.type === 'delete') out.push(...inlineRuns(n.children, { ...style, strike: true }))
    else if (n.type === 'inlineCode') out.push(new TextRun({ text: n.value, font: 'Consolas', ...style }))
    else if (n.type === 'break') out.push(new TextRun({ break: 1, font: FONT }))
    else if (n.type === 'link') out.push(...inlineRuns(n.children, style))
    else if (n.type === 'image') out.push(new TextRun({ text: `[Hình: ${n.alt}]`, font: FONT, italics: true, color: '777777', ...style }))
    else if (n.children) out.push(...inlineRuns(n.children, style))
  }
  return out
}

function docxBlocks(nodes, ctx) {
  const out = []
  const box = ctx.box
  // Đoạn văn; trong hộp ghi chú thì có nền + vạch màu bên trái (gạch đầu dòng giữ thụt lề riêng).
  const para = (opts) =>
    new Paragraph({
      ...(box
        ? {
            shading: { type: ShadingType.CLEAR, fill: box.fill },
            border: { left: { style: BorderStyle.SINGLE, size: 18, color: box.color, space: 6 } },
            ...(opts.bullet || opts.numbering ? {} : { indent: { left: 200, right: 200 } }),
          }
        : {}),
      ...opts,
    })
  for (const n of nodes) {
    switch (n.type) {
      case 'heading': {
        const level = n.depth <= 2 ? HeadingLevel.HEADING_1 : n.depth === 3 ? HeadingLevel.HEADING_2 : HeadingLevel.HEADING_3
        out.push(new Paragraph({ heading: level, keepNext: true, children: inlineRuns(n.children) }))
        break
      }
      case 'paragraph': {
        const kids = n.children.filter((k) => !(k.type === 'text' && !k.value.trim()))
        if (kids.length && kids.every((k) => k.type === 'image')) {
          kids.forEach((k) =>
            out.push(para({ spacing: { after: 80 }, children: [new TextRun({ text: `[Hình minh họa: ${k.alt} — xem trên web]`, font: FONT, italics: true, color: '777777', size: 20 })] }))
          )
        } else out.push(para({ spacing: { after: 80 }, children: inlineRuns(n.children) }))
        break
      }
      case 'list': {
        const instance = ++ctx.listCount
        const level = ctx.level || 0
        n.children.forEach((item) => {
          item.children.forEach((c, j) => {
            if (c.type === 'paragraph') {
              out.push(
                para({
                  spacing: { after: 40 },
                  ...(j === 0
                    ? n.ordered
                      ? { numbering: { reference: 'ol', level, instance } }
                      : { bullet: { level } }
                    : { indent: { left: 720 * (level + 1) } }),
                  children: inlineRuns(c.children),
                })
              )
            } else out.push(...docxBlocks([c], { ...ctx, level: level + 1 }))
          })
        })
        break
      }
      case 'table': {
        const rows = n.children.map(
          (row, ri) =>
            new TableRow({
              tableHeader: ri === 0,
              children: row.children.map(
                (cell) =>
                  new TableCell({
                    shading: ri === 0 ? { type: ShadingType.CLEAR, fill: 'E6F7F4' } : undefined,
                    children: [new Paragraph({ children: inlineRuns(cell.children, { bold: ri === 0 || undefined, size: 22 }) })],
                  })
              ),
            })
        )
        out.push(new Table({ rows, width: { size: 100, type: WidthType.PERCENTAGE } }))
        out.push(new Paragraph({ spacing: { after: 60 }, children: [] }))
        break
      }
      case 'blockquote': {
        const kind = n.data?.hProperties?.['data-callout']
        if (kind) {
          const b = { fill: FILLS[kind], color: COLORS[kind] }
          const title = n.data.hProperties['data-title'] || CALLOUT_DEFAULT_TITLE[kind]
          out.push(
            new Paragraph({
              keepNext: true,
              spacing: { before: 120, after: 40 },
              shading: { type: ShadingType.CLEAR, fill: b.fill },
              indent: { left: 200, right: 200 },
              border: { left: { style: BorderStyle.SINGLE, size: 18, color: b.color, space: 6 } },
              children: [new TextRun({ text: `${CALLOUT_LABEL[kind]} · ${title}`.toUpperCase(), bold: true, color: b.color, font: FONT, size: 20 })],
            })
          )
          out.push(...docxBlocks(n.children, { ...ctx, box: b }))
          out.push(new Paragraph({ spacing: { after: 60 }, children: [] }))
        } else out.push(...docxBlocks(n.children, { ...ctx, box: { fill: 'F5F5F5', color: '999999' } }))
        break
      }
      case 'code': {
        if (n.lang === 'flow' || n.lang === 'cycle') {
          let step = 0
          for (const raw of n.value.split('\n')) {
            const line = raw.trim()
            if (!line) continue
            if (line.startsWith('@')) out.push(para({ keepNext: true, children: [new TextRun({ text: line.slice(1).trim(), bold: true, color: '0F766E', font: FONT })] }))
            else if (line.startsWith('->')) out.push(para({ keepNext: true, indent: { left: 360 }, children: [new TextRun({ text: `↓ ${line.slice(2).trim()}`, italics: true, color: '555555', font: FONT, size: 22 })] }))
            else if (line.startsWith('~>')) out.push(para({ children: [new TextRun({ text: `↺ ${line.slice(2).trim()}`, bold: true, color: '0F766E', font: FONT })] }))
            else out.push(para({ keepNext: true, children: [new TextRun({ text: `Bước ${++step}. `, bold: true, font: FONT }), new TextRun({ text: line, font: FONT })] }))
          }
        } else out.push(para({ children: [new TextRun({ text: n.value, font: 'Consolas', size: 20 })] }))
        break
      }
      case 'summaryBox':
        out.push(...docxBlocks(n.children, { ...ctx, box: { fill: 'FFF8EB', color: 'C0954B' } }))
        break
      case 'thematicBreak':
        out.push(new Paragraph({ border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: 'CCCCCC', space: 1 } }, children: [] }))
        break
      default:
        if (n.children) out.push(...docxBlocks(n.children, ctx))
    }
  }
  return out
}

function lessonDocx(lesson, md) {
  const ch = chapterOf(lesson)
  const ctx = { listCount: 0 }
  const body = docxBlocks(parse(md).children, ctx)
  const ordered = [
    { level: 0, format: LevelFormat.DECIMAL, text: '%1.', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 720, hanging: 360 } } } },
    { level: 1, format: LevelFormat.LOWER_LETTER, text: '%2)', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 1440, hanging: 360 } } } },
    { level: 2, format: LevelFormat.LOWER_ROMAN, text: '%3.', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 2160, hanging: 360 } } } },
  ]
  return new Document({
    creator: SITE_URL,
    title: `${lesson.code} ${lesson.title}`,
    numbering: { config: [{ reference: 'ol', levels: ordered }] },
    styles: {
      default: { document: { run: { font: FONT, size: 24 } } },
      paragraphStyles: [
        { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', run: { font: FONT, size: 28, bold: true, color: '0F766E' }, paragraph: { spacing: { before: 300, after: 100 } } },
        { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', run: { font: FONT, size: 25, bold: true, color: '111111' }, paragraph: { spacing: { before: 220, after: 80 } } },
        { id: 'Heading3', name: 'Heading 3', basedOn: 'Normal', next: 'Normal', run: { font: FONT, size: 24, bold: true, italics: true, color: '333333' }, paragraph: { spacing: { before: 160, after: 60 } } },
      ],
    },
    sections: [
      {
        properties: { page: { margin: { top: 1000, bottom: 1000, left: 1100, right: 1100 } } },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                children: [
                  new TextRun({ text: `${COURSE_TITLE} · Bài ${lesson.code} · Trang `, font: FONT, size: 18, color: '777777' }),
                  new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 18, color: '777777' }),
                ],
              }),
            ],
          }),
        },
        children: [
          new Paragraph({ children: [new TextRun({ text: `BÀI ${lesson.code} · CHƯƠNG ${ch.num} · ${ch.title.toUpperCase()}`, font: FONT, size: 18, bold: true, color: '0F766E' })] }),
          new Paragraph({ heading: HeadingLevel.TITLE, children: [new TextRun({ text: lesson.title, font: FONT, size: 40, bold: true })] }),
          ...(lesson.en ? [new Paragraph({ children: [new TextRun({ text: lesson.en, font: FONT, italics: true, color: '555555' })] })] : []),
          new Paragraph({
            spacing: { after: 240 },
            border: { bottom: { style: BorderStyle.SINGLE, size: 12, color: '0D9488', space: 4 } },
            children: [
              new TextRun({
                text: `Bản đã chỉnh sửa từ tài liệu BS Huân, cập nhật ${TODAY}. "✏ Đã sửa" = tài liệu gốc sai đã sửa; "↻ Cập nhật" = kiến thức hiện nay bổ sung. Hình minh họa xem trên web ${SITE_URL}`,
                font: FONT,
                size: 18,
                color: '666666',
              }),
            ],
          }),
          ...body,
        ],
      },
    ],
  })
}

/** 00_Muc-luc.docx: danh sách mọi chương, bài, tên file. */
function tocDocx() {
  const children = [
    new Paragraph({ heading: HeadingLevel.TITLE, children: [new TextRun({ text: `${COURSE_TITLE} – Mục lục`, font: FONT, size: 40, bold: true })] }),
    new Paragraph({
      spacing: { after: 200 },
      children: [
        new TextRun({
          text: `${chapters.length} chương · ${lessons.length} bài · khám bệnh → hội chứng → bệnh theo hệ cơ quan → cấp cứu → ngộ độc. Bản đã chỉnh sửa từ tài liệu BS Huân, cập nhật ${TODAY}. Học trực tuyến: ${SITE_URL}`,
          font: FONT,
          size: 20,
          color: '555555',
        }),
      ],
    }),
  ]
  for (const ch of chapters) {
    children.push(new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun({ text: `Chương ${ch.num} · ${ch.title}`, font: FONT })] }))
    const cell = (text, opts = {}) => new TableCell({ ...(opts.fill ? { shading: { type: ShadingType.CLEAR, fill: opts.fill } } : {}), children: [new Paragraph({ children: [new TextRun({ text, font: FONT, size: 21, bold: opts.bold })] })] })
    const rows = [new TableRow({ tableHeader: true, children: [cell('Mã', { bold: true, fill: 'E6F7F4' }), cell('Tên bài', { bold: true, fill: 'E6F7F4' }), cell('File', { bold: true, fill: 'E6F7F4' })] })]
    for (const l of lessons.filter((x) => x.chapter === ch.id)) {
      rows.push(new TableRow({ children: [cell(l.code, { bold: true }), cell(l.title + (l.en ? ` (${l.en})` : '')), cell(`${chapterFolder(ch)}/${lessonFileBase(l)}.docx`)] }))
    }
    children.push(new Table({ rows, width: { size: 100, type: WidthType.PERCENTAGE } }))
  }
  return new Document({
    creator: SITE_URL,
    title: `${COURSE_TITLE} – Mục lục`,
    styles: {
      default: { document: { run: { font: FONT, size: 24 } } },
      paragraphStyles: [{ id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', run: { font: FONT, size: 28, bold: true, color: '0F766E' }, paragraph: { spacing: { before: 300, after: 100 } } }],
    },
    sections: [{ properties: { page: { margin: { top: 1000, bottom: 1000, left: 1100, right: 1100 } } }, children }],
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
- Nội dung giữ khung bài của thầy (BS Huân). Hộp "✏ Đã sửa" ghi chỗ tài liệu gốc sai và nội dung đúng;
  hộp "↻ Cập nhật" ghi kiến thức hiện nay ở chỗ tài liệu đã cũ. Cuối mỗi bài có "Tóm tắt 1 phút".
- Hình minh họa, tìm kiếm, ôn nhanh: học trực tuyến tại https://${SITE_URL}
`

fs.mkdirSync(OUT_LESSON, { recursive: true })
const manifestFile = path.join(OUT, 'manifest.json')
const manifest = fs.existsSync(manifestFile) && only.length ? JSON.parse(fs.readFileSync(manifestFile, 'utf8')) : { lessons: {} }
const kb = (f) => Math.round(fs.statSync(f).size / 1024)

// Xoá file cũ (bản PDF trước đây, bài đã đổi tên) khi tạo lại toàn bộ.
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
