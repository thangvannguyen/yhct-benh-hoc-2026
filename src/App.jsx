import { Routes, Route, Navigate, useParams } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import Home from './pages/Home.jsx'
import Learn from './pages/Learn.jsx'
import LessonPage from './pages/LessonPage.jsx'
import QuickReview from './pages/QuickReview.jsx'
import Corrections from './pages/Corrections.jsx'
import IconGallery from './pages/IconGallery.jsx'

// Gắn key theo bài để chuyển bài là mount lại từ đầu (vị trí đọc tiếp, mục đang
// đọc… không bị mang sang bài khác).
function LessonRoute() {
  const { lessonId } = useParams()
  return <LessonPage key={lessonId} />
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="learn" element={<Learn />} />
        <Route path="learn/:lessonId/:sectionId?" element={<LessonRoute />} />
        <Route path="on-nhanh/:chapterId?" element={<QuickReview />} />
        <Route path="da-sua" element={<Corrections />} />
        {/* Trang ẩn để soát toàn bộ icon tự vẽ */}
        <Route path="icons" element={<IconGallery />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
