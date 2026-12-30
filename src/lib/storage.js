// Persistence layer.
//
// Tiền tố khoá phải là `bh_` (KHÔNG dùng `vskst_`/`shdt_`/`hs_` của các web môn
// khác): các site cùng chạy trên origin thangvannguyen.github.io nên dùng chung
// localStorage — trùng khoá là tiến trình của các môn đè lên nhau.
export const THEME_KEY = 'bh_theme_v1'
export const LEARN_KEY = 'bh_learn_v1'
// v2: đổi mặc định sang cỡ nhỏ nhất — đổi tên khóa để mọi người đọc đều bắt đầu từ mặc định mới.
export const FONT_KEY = 'bh_reader_font_v2'
export const LAST_LESSON_KEY = 'bh_last_lesson_v1'
export const READER_MODE_KEY = 'bh_reader_mode_v1'
export const QUIZ_PROGRESS_KEY = 'bh_quiz_progress_v1'
export const QUIZ_HISTORY_KEY = 'bh_quiz_history_v1'
export const QUIZ_DAYS_KEY = 'bh_quiz_days_v1'
export const QUIZ_SESSION_KEY = 'bh_quiz_session_v1'

function readJSON(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback
  } catch {
    return fallback
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, value)
  } catch {
    /* bộ nhớ bị chặn (tab ẩn danh) — bỏ qua */
  }
}

// ---- theme -----------------------------------------------------------------
export function getStoredTheme() {
  try {
    return localStorage.getItem(THEME_KEY)
  } catch {
    return null
  }
}
export function setStoredTheme(theme) {
  write(THEME_KEY, theme)
}

// ---- trang Học tập: lessonId -> { read: bool, lastSection: string|null } ----
export function getLearnProgress() {
  return readJSON(LEARN_KEY, {})
}

function saveLearn(p) {
  write(LEARN_KEY, JSON.stringify(p))
  return p
}

export function setLessonRead(lessonId, read) {
  const p = getLearnProgress()
  p[lessonId] = { ...(p[lessonId] || {}), read }
  return saveLearn(p)
}

export function setLastSection(lessonId, sectionId) {
  const p = getLearnProgress()
  if (p[lessonId]?.lastSection === sectionId) return p
  p[lessonId] = { ...(p[lessonId] || {}), lastSection: sectionId }
  return saveLearn(p)
}

// ---- cỡ chữ khi đọc bài: bậc 0..4, mặc định 0 (nhỏ nhất) ---------------------
export const DEFAULT_FONT_STEP = 0
export function getStoredFontStep() {
  try {
    const v = parseInt(localStorage.getItem(FONT_KEY), 10)
    return Number.isInteger(v) && v >= 0 && v <= 4 ? v : DEFAULT_FONT_STEP
  } catch {
    return DEFAULT_FONT_STEP
  }
}
export function setStoredFontStep(step) {
  write(FONT_KEY, String(step))
}

// ---- bài học mở gần nhất (thẻ "Đọc tiếp" ở trang chủ) ------------------------
export function getLastLesson() {
  try {
    return localStorage.getItem(LAST_LESSON_KEY)
  } catch {
    return null
  }
}
export function setLastLesson(lessonId) {
  write(LAST_LESSON_KEY, lessonId)
}

// ---- chế độ đọc bài học: 'web' (mặc định) | 'paper' (trang giấy A4) ----------
export function getStoredReaderMode() {
  try {
    return localStorage.getItem(READER_MODE_KEY) === 'paper' ? 'paper' : 'web'
  } catch {
    return 'web'
  }
}
export function setStoredReaderMode(mode) {
  write(READER_MODE_KEY, mode)
}

// ---- trắc nghiệm: qid -> { correct, wrong, last: 'correct' | 'wrong' } --------
export function getQuizProgress() {
  return readJSON(QUIZ_PROGRESS_KEY, {})
}
export function recordAnswer(qid, isCorrect) {
  const p = getQuizProgress()
  const e = p[qid] || { correct: 0, wrong: 0 }
  const last = isCorrect ? 'correct' : 'wrong'
  p[qid] = { ...e, [last]: e[last] + 1, last }
  write(QUIZ_PROGRESS_KEY, JSON.stringify(p))

  const days = getQuizDays()
  const today = dayKey(new Date())
  const d = days[today] || { correct: 0, wrong: 0 }
  days[today] = { ...d, [last]: d[last] + 1 }
  write(QUIZ_DAYS_KEY, JSON.stringify(days))
}

// ---- số lượt trả lời mỗi ngày: 'YYYY-MM-DD' (giờ máy) -> { correct, wrong } ----
export function dayKey(date) {
  const two = (n) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`
}
export function getQuizDays() {
  return readJSON(QUIZ_DAYS_KEY, {})
}

// ---- các lần làm bài kiểm tra, mới nhất đứng đầu ------------------------------
export function getQuizHistory() {
  return readJSON(QUIZ_HISTORY_KEY, [])
}
export function pushQuizHistory(entry) {
  write(QUIZ_HISTORY_KEY, JSON.stringify([entry, ...getQuizHistory()].slice(0, 30)))
}

// ---- bài kiểm tra đang làm: giữ trong tab để lỡ tải lại trang không mất bài ----
export function getQuizSession() {
  try {
    return JSON.parse(sessionStorage.getItem(QUIZ_SESSION_KEY))
  } catch {
    return null
  }
}
export function setQuizSession(quiz) {
  try {
    if (quiz) sessionStorage.setItem(QUIZ_SESSION_KEY, JSON.stringify(quiz))
    else sessionStorage.removeItem(QUIZ_SESSION_KEY)
  } catch {
    /* bộ nhớ bị chặn — bỏ qua */
  }
}
