// Danh mục chương/bài dựng từ data/lessons.meta.json — hàm thuần, dùng chung cho
// web (data.js) và script Node (build_downloads.mjs) để mã bài và tên file tải
// về luôn khớp nhau.
//
// Mã bài "CC-BB" tự đánh theo vị trí (chương thứ CC, bài thứ BB trong chương) nên
// đổi thứ tự chỉ cần sửa meta; `id` (slug) giữ nguyên để link và file .md không đổi.
const pad = (n) => String(n).padStart(2, '0')

export function buildCatalog(meta) {
  const chapters = meta.chapters.map((c, i) => ({ ...c, num: i + 1, code: pad(i + 1) }))
  const lessons = []
  chapters.forEach((ch) => {
    meta.lessons
      .filter((l) => l.chapter === ch.id)
      .forEach((l, j) => {
        lessons.push({ ...l, chapterNum: ch.num, numInChapter: j + 1, code: `${ch.code}-${pad(j + 1)}` })
      })
  })
  return { chapters, lessons }
}

// ---- tên file tải về ------------------------------------------------------------
// Không dấu, chỉ ASCII: giải nén zip trên Windows hay lỗi với tên có dấu. Tiền tố
// số giúp mở thư mục ra là thấy đúng thứ tự học.
export function asciiSlug(text) {
  return String(text)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .replace(/[^A-Za-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

const capitalize = (s) => s.charAt(0).toUpperCase() + s.slice(1)

/** "BH-03-05_Tang-huyet-ap" (không đuôi). */
export function lessonFileBase(lesson) {
  return `BH-${lesson.code}_${capitalize(asciiSlug(lesson.title))}`
}

/** Thư mục chương trong file zip: "03_Tim-mach". */
export function chapterFolder(chapter) {
  return `${chapter.code}_${capitalize(asciiSlug(chapter.title))}`
}

export const ZIP_NAME = 'BH-Benh-hoc-noi-khoa-2026_Word.zip'
export const SITE_URL = 'thangvannguyen.github.io/yhct-benh-hoc-2026'
export const COURSE_TITLE = 'Bệnh Học Nội Khoa'
