import { useEffect, useState } from 'react'
import { ZIP_NAME, downloadUrl, lessonFileBase } from '../lib/data.js'
import { cx } from './ui.jsx'
import LessonIcon from './LessonIcon.jsx'

// File tải về (Word từng bài + zip toàn bộ) được scripts/build_downloads.mjs
// sinh lúc deploy vào public/downloads/, kèm manifest.json ghi dung lượng. Khi
// chạy dev mà chưa chạy `npm run downloads` thì không có manifest → nút tải hiện
// ghi chú thay vì link hỏng.
let manifestPromise = null
function loadManifest() {
  if (!manifestPromise) {
    manifestPromise = fetch(downloadUrl('manifest.json'), { cache: 'no-cache' })
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null)
  }
  return manifestPromise
}

export function useManifest() {
  const [manifest, setManifest] = useState(undefined) // undefined = đang tải, null = không có
  useEffect(() => {
    let alive = true
    loadManifest().then((m) => alive && setManifest(m))
    return () => {
      alive = false
    }
  }, [])
  return manifest
}

export function formatSize(bytes) {
  if (!bytes && bytes !== 0) return ''
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`
  return `${(bytes / 1024 / 1024).toFixed(1).replace('.', ',')} MB`
}

/** Nút "Tải toàn bộ (ZIP)" — trang chủ và trang Học tập. */
export function ZipDownloadCard({ className }) {
  const manifest = useManifest()
  const zip = manifest?.zip
  const ready = Boolean(zip)
  const inner = (
    <>
      <div
        className="flex h-[54px] w-[54px] flex-shrink-0 items-center justify-center rounded-[14px] border border-border text-[1.7rem]"
        style={{ background: 'linear-gradient(135deg, var(--warning-soft), color-mix(in srgb, var(--primary-soft) 60%, var(--surface)))' }}
      >
        <LessonIcon icon="svg:tai-zip" />
      </div>
      <div className="min-w-0">
        <h3 className="m-0 mb-[3px] text-[1.05rem] font-bold">Tải toàn bộ tài liệu</h3>
        <p className="m-0 text-[0.85rem] leading-snug text-text-muted">
          {ready
            ? `${zip.count} bài dạng Word (A4, Times New Roman, để in đóng cuốn), xếp theo chương · ZIP ${formatSize(zip.size)}`
            : manifest === undefined
              ? 'Đang kiểm tra file tải về…'
              : 'File ZIP được tạo tự động khi đăng web (chưa có ở bản chạy thử).'}
        </p>
      </div>
      <div className="ml-auto text-[1.2rem] text-text-muted">⬇</div>
    </>
  )
  const cls = cx(
    'flex items-center gap-[15px] rounded-card border bg-surface p-5 shadow-soft transition-[transform,box-shadow,border-color] duration-150',
    ready ? 'border-border hover:-translate-y-0.5 hover:border-border-strong hover:shadow-float' : 'border-dashed border-border opacity-80',
    className
  )
  if (!ready) return <div className={cls}>{inner}</div>
  return (
    <a href={downloadUrl(ZIP_NAME)} download className={cls}>
      {inner}
    </a>
  )
}

/** Nút "Tải bài (Word)" trên đầu trang bài học. */
export function LessonDownloadButton({ lesson }) {
  const manifest = useManifest()
  const files = manifest?.lessons?.[lesson.id]
  const cls =
    'inline-flex h-[34px] items-center gap-1.5 rounded-[10px] border border-border bg-surface px-3 text-[0.82rem] font-bold text-primary transition-colors hover:bg-primary-soft'
  if (!files) {
    return (
      <span
        className={cx(cls, 'cursor-help opacity-60')}
        title={manifest === undefined ? 'Đang kiểm tra…' : 'File Word được tạo tự động khi đăng web (chưa có ở bản chạy thử).'}
      >
        <LessonIcon icon="svg:tai-word" /> Tải bài (Word)
      </span>
    )
  }
  return (
    <a href={downloadUrl(`bai/${lessonFileBase(lesson)}.docx`)} download className={cls} title="Tải bài này dạng Word (đã chỉnh sửa)">
      <LessonIcon icon="svg:tai-word" /> Tải bài (Word) <span className="font-normal text-text-muted">· {formatSize(files.docx)}</span>
    </a>
  )
}
