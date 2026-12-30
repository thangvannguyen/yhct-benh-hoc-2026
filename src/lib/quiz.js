// Ngân hàng câu hỏi trắc nghiệm — dữ liệu ở data/questions.json (nguồn duy nhất,
// sửa tay trực tiếp; ý nghĩa từng trường ghi ở `_doc` trong file đó).
import raw from '../../data/questions.json'
import { lessonById } from './data.js'
import { dayKey } from './storage.js'

export const TOPICS = raw.topics.map((t, i) => ({ ...t, num: i + 1 }))
export const EXAMS = raw.exams

/** id câu -> câu hỏi, kèm `correct` (vị trí đáp án đúng) và `topicInfo`. */
export const QUESTIONS = Object.fromEntries(
  raw.questions.map((q) => [
    q.id,
    { ...q, correct: letterIndex(q.answer), topicInfo: TOPICS.find((t) => t.id === q.topic) },
  ])
)
export const ALL_IDS = raw.questions.map((q) => q.id)

export const WRONG_SET = 'cau-sai'
export const ALL_SET = 'tat-ca'
const LESSON_PREFIX = 'bai-'

export function letterFor(i) {
  return String.fromCharCode(65 + i)
}
function letterIndex(letter) {
  return letter.charCodeAt(0) - 65
}

export function topicIds(topicId) {
  return ALL_IDS.filter((id) => QUESTIONS[id].topic === topicId)
}

/** Câu hỏi có phần lý thuyết nằm trong một bài học. */
export function lessonQuestionIds(lessonId) {
  return ALL_IDS.filter((id) => QUESTIONS[id].refs.some((r) => r.split('/')[0] === lessonId))
}
export function lessonSetId(lessonId) {
  return LESSON_PREFIX + lessonId
}

/** Câu của một đề gốc, đúng thứ tự trong đề. */
export function examIds(examId) {
  const numIn = (id) => {
    const src = QUESTIONS[id].sources.find((s) => s.split('.')[0] === examId)
    return src ? Number(src.split('.')[1]) : null
  }
  return ALL_IDS.filter((id) => numIn(id) !== null).sort((a, b) => numIn(a) - numIn(b))
}

/** Câu mà lần trả lời gần nhất là sai. */
export function wrongIds(progress) {
  return ALL_IDS.filter((id) => progress[id]?.last === 'wrong')
}

/** Đếm theo lần trả lời gần nhất của từng câu trong `ids`. */
export function countResults(ids, progress) {
  const right = ids.filter((id) => progress[id]?.last === 'correct').length
  const wrong = ids.filter((id) => progress[id]?.last === 'wrong').length
  return { total: ids.length, right, wrong, done: right + wrong }
}

// Dưới số câu này thì tỉ lệ đúng của một chủ đề chưa nói lên điều gì.
const MIN_DONE = 3

/** Chủ đề còn yếu, tỉ lệ đúng thấp nhất đứng đầu. */
export function weakTopics(progress, limit = 3) {
  return TOPICS.map((topic) => ({ topic, ...countResults(topicIds(topic.id), progress) }))
    .filter((t) => t.done >= MIN_DONE && t.wrong > 0)
    .sort((a, b) => a.right / a.done - b.right / b.done || b.wrong - a.wrong)
    .slice(0, limit)
}

/** `n` ngày gần nhất, hôm nay ở cuối. */
export function recentDays(days, n, now = new Date()) {
  return Array.from({ length: n }, (_, i) => {
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (n - 1 - i))
    const { correct = 0, wrong = 0 } = days[dayKey(date)] || {}
    return { label: `${date.getDate()}/${date.getMonth() + 1}`, isToday: i === n - 1, correct, count: correct + wrong }
  })
}

/** Số ngày học liên tiếp. Hôm nay chưa học thì chuỗi tính đến hôm qua vẫn còn. */
export function studyStreak(days, now = new Date()) {
  const has = (back) => Boolean(days[dayKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() - back))])
  const start = has(0) ? 0 : 1
  let n = 0
  while (has(start + n)) n++
  return n
}

/**
 * Bộ câu theo mã trên URL: 'tat-ca' | 'cau-sai' | <id chủ đề> | 'bai-<id bài học>'.
 * Trả về null nếu mã không tồn tại.
 */
export function questionSet(setId, progress) {
  if (setId === ALL_SET) return { title: 'Tất cả câu hỏi', icon: 'svg:on-tuan-tu', ids: ALL_IDS }
  if (setId === WRONG_SET) return { title: 'Ôn lại câu sai', icon: 'svg:on-cau-sai', ids: wrongIds(progress) }
  const topic = TOPICS.find((t) => t.id === setId)
  if (topic) return { title: topic.title, icon: topic.icon, ids: topicIds(topic.id), topic }
  const lesson = setId.startsWith(LESSON_PREFIX) && lessonById(setId.slice(LESSON_PREFIX.length))
  if (lesson) return { title: `Trắc nghiệm: ${lesson.title}`, icon: lesson.icon, ids: lessonQuestionIds(lesson.id), lesson }
  return null
}

/** "đề I câu 47 · đề II câu 13" */
export function sourceLabel(q) {
  return q.sources
    .map((s) => s.split('.'))
    .map(([exam, num]) => `đề ${exam} câu ${num}`)
    .join(' · ')
}

export function shuffle(arr) {
  const a = arr.slice()
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// Phương án nhắc tới phương án khác ("A và C đúng", "Tất cả đều đúng", "Các đặc
// điểm trên…") hoặc câu Đúng/Sai: trộn thứ tự là sai nghĩa, nên phải giữ nguyên.
const POSITIONAL = /\b[A-D] và [A-D]\b|\bA, B, C\b|^Tất cả đều|điểm trên/
export function keepsOptionOrder(q) {
  return q.options.length < 3 || q.options.some((o) => POSITIONAL.test(o))
}

/** Dựng các câu của một bài kiểm tra. `order` = thứ tự hiển thị của phương án. */
export function buildQuizItems(ids, { shuffleOptions = true } = {}) {
  return ids.map((qid) => {
    const q = QUESTIONS[qid]
    const order = q.options.map((_, i) => i)
    return { qid, order: shuffleOptions && !keepsOptionOrder(q) ? shuffle(order) : order, picked: null }
  })
}
