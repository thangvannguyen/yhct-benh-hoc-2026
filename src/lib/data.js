import meta from '../../data/lessons.meta.json'
import { buildCatalog } from './catalog.js'

export { ZIP_NAME, asciiSlug, lessonFileBase } from './catalog.js'

// ---- danh mục bài học ---------------------------------------------------------
// data/lessons.meta.json là nguồn duy nhất cho thứ tự chương/bài (xem catalog.js).
const catalog = buildCatalog(meta)
export const CHAPTERS = catalog.chapters
export const LESSONS = catalog.lessons

/** [{ chapter, lessons }] theo đúng thứ tự trong lessons.meta.json. */
export const LESSON_TREE = CHAPTERS.map((chapter) => ({
  chapter,
  lessons: LESSONS.filter((l) => l.chapter === chapter.id),
}))

export function lessonById(id) {
  return LESSONS.find((l) => l.id === id)
}

export function chapterById(id) {
  return CHAPTERS.find((c) => c.id === id)
}

export function lessonShortOf(id) {
  const l = lessonById(id)
  return l ? l.short || l.title : ''
}

export function lessonIcon(id) {
  return (lessonById(id) || {}).icon || 'svg:hoc-tap'
}

/** Link tới file trong public/downloads (sinh lúc deploy bởi scripts/build_downloads.mjs). */
export function downloadUrl(path) {
  return `${import.meta.env.BASE_URL}downloads/${path}`
}
