import { useEffect, useLayoutEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useApp } from '../lib/store.jsx'
import { cx } from './ui.jsx'
import { lessonShortOf } from '../lib/data.js'
import LessonIcon from './LessonIcon.jsx'

export const SITE_NAME = 'Bệnh Học Nội Khoa 12-2026'

function ThemeToggle() {
  const { isDark, toggleTheme } = useApp()
  return (
    <button
      onClick={toggleTheme}
      title="Đổi giao diện sáng/tối"
      aria-label="Đổi giao diện"
      className="flex h-[38px] w-[38px] items-center justify-center rounded-[11px] border border-border bg-surface text-base transition-colors hover:bg-primary-soft hover:border-border-strong cursor-pointer"
    >
      <LessonIcon icon={isDark ? 'svg:mat-troi' : 'svg:mat-trang'} className="text-[1rem]" />
    </button>
  )
}

function ScrollTopButton() {
  const [show, setShow] = useState(false)
  useEffect(() => {
    const onScroll = () => setShow(window.pageYOffset > 320)
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  return (
    <button
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="Lên đầu trang"
      title="Lên đầu trang"
      className={cx(
        'fixed right-5 bottom-[calc(76px+env(safe-area-inset-bottom,0px))] min-[641px]:bottom-6 z-10 flex h-[46px] w-[46px] items-center justify-center rounded-full border-0 bg-primary-grad text-white shadow-primary cursor-pointer transition-all duration-200 hover:brightness-110 active:scale-95 max-[470px]:right-3',
        show ? 'opacity-100 visible translate-y-0' : 'opacity-0 invisible translate-y-3.5 scale-90'
      )}
    >
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 19V6M6 12l6-6 6 6" />
      </svg>
    </button>
  )
}

const NAV = [
  { to: '/learn', icon: 'svg:hoc-tap', label: 'Học tập' },
  { to: '/trac-nghiem', icon: 'svg:kiem-tra', label: 'Trắc nghiệm' },
  { to: '/on-nhanh', icon: 'svg:tom-tat', label: 'Ôn nhanh' },
  { to: '/da-sua', icon: 'svg:da-sua', label: 'Đã sửa' },
]

function NavLinks() {
  return (
    <nav className="flex items-center gap-1 max-[640px]:hidden">
      {NAV.map((n) => (
        <NavLink
          key={n.to}
          to={n.to}
          className={({ isActive }) =>
            cx(
              'inline-flex h-[38px] items-center gap-1.5 rounded-[11px] px-3 text-[0.85rem] font-semibold transition-colors',
              isActive ? 'bg-primary-soft text-primary-dark' : 'text-text-muted hover:bg-surface-2 hover:text-text'
            )
          }
        >
          <LessonIcon icon={n.icon} className="text-[0.95rem]" />
          {n.label}
        </NavLink>
      ))}
    </nav>
  )
}

/** Thanh điều hướng đáy màn hình cho điện thoại. */
function BottomNav() {
  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-border backdrop-blur-md min-[641px]:hidden"
      style={{
        background: 'color-mix(in srgb, var(--surface) 88%, transparent)',
        paddingBottom: 'env(safe-area-inset-bottom, 0px)',
      }}
    >
      {[{ to: '/', icon: 'svg:nha', label: 'Trang chủ', end: true }, ...NAV].map((n) => (
        <NavLink
          key={n.to}
          to={n.to}
          end={n.end}
          className={({ isActive }) =>
            cx(
              'flex flex-col items-center gap-0.5 py-2 text-[0.68rem] font-semibold',
              isActive ? 'text-primary' : 'text-text-muted'
            )
          }
        >
          <LessonIcon icon={n.icon} className="text-[1.1rem]" />
          {n.label}
        </NavLink>
      ))}
    </nav>
  )
}

const PAGE_TITLES = [
  { test: (p) => p === '/', title: 'Trang chủ' },
  { test: (p) => p === '/learn', title: 'Học tập' },
  { test: (p) => p.startsWith('/trac-nghiem/kiem-tra'), title: 'Thiết lập bài kiểm tra' },
  { test: (p) => p.startsWith('/trac-nghiem/lam-bai'), title: 'Làm bài kiểm tra' },
  { test: (p) => p.startsWith('/trac-nghiem/ket-qua'), title: 'Kết quả kiểm tra' },
  { test: (p) => p.startsWith('/trac-nghiem'), title: 'Ôn trắc nghiệm' },
  { test: (p) => p.startsWith('/on-nhanh'), title: 'Ôn nhanh – Tóm tắt 1 phút' },
  { test: (p) => p.startsWith('/da-sua'), title: 'Những chỗ đã sửa so với tài liệu' },
  { test: (p) => p.startsWith('/icons'), title: 'Bộ icon' },
]

function pageTitleFor(pathname) {
  const learnMatch = pathname.match(/^\/learn\/([^/]+)/)
  if (learnMatch) {
    const name = lessonShortOf(decodeURIComponent(learnMatch[1]))
    return name ? `Bài học — ${name}` : 'Học tập'
  }
  return PAGE_TITLES.find((r) => r.test(pathname))?.title || SITE_NAME
}

export default function Layout() {
  const { pathname } = useLocation()

  // Mục Trắc nghiệm có tông màu riêng (index.css). Layout effect để không nháy màu cũ.
  useLayoutEffect(() => {
    if (pathname.startsWith('/trac-nghiem')) document.documentElement.dataset.area = 'quiz'
    else delete document.documentElement.dataset.area
  }, [pathname])

  // Scroll to top on route change so a new page never starts mid-scroll.
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  // Update the document title and send a page_view to GA4 on every route change
  // (client-side routing doesn't reload the page, so GA can't detect navigation
  // on its own).
  useEffect(() => {
    const title = `${pageTitleFor(pathname)} — ${SITE_NAME}`
    document.title = title
    if (typeof window.gtag === 'function') {
      window.gtag('event', 'page_view', {
        page_title: title,
        page_path: pathname,
        page_location: window.location.href,
      })
    }
  }, [pathname])

  return (
    <>
      <header
        className="sticky top-0 z-30 flex items-center justify-between gap-2 border-b border-border px-5 py-[13px] backdrop-blur-md backdrop-saturate-150 max-[470px]:px-3 max-[470px]:py-2.5"
        style={{
          background: 'color-mix(in srgb, var(--surface) 78%, transparent)',
          paddingTop: 'max(13px, env(safe-area-inset-top, 0px))',
        }}
      >
        <Link to="/" className="inline-flex min-w-0 items-center gap-2.5 whitespace-nowrap font-extrabold text-[0.98rem] tracking-[-0.01em] text-text no-underline sm:text-[1.05rem]">
          <span
            className="h-[30px] w-[30px] flex-shrink-0 rounded-[9px] bg-center bg-cover max-[470px]:h-[27px] max-[470px]:w-[27px]"
            style={{ backgroundImage: 'url(./favicon.svg)', boxShadow: '0 3px 8px -3px rgba(13,148,136,0.55)' }}
          />
          <span className="truncate">Bệnh Học</span>
          <span className="text-primary max-[470px]:hidden"> 12-2026</span>
        </Link>
        <div className="flex items-center gap-2.5 max-[470px]:gap-1.5">
          <NavLinks />
          <ThemeToggle />
        </div>
      </header>

      <main className="px-3 pt-5 pb-24 sm:px-[18px] sm:pt-6 min-[641px]:pb-16">
        <Outlet />
      </main>

      <ScrollTopButton />
      <BottomNav />
    </>
  )
}
