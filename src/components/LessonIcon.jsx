import { cx } from './ui.jsx'

// Bộ icon tự vẽ (SVG 64×64) — cùng phong cách với web Vi Sinh – KST: màu phẳng
// pastel, viền đậm, nét sáng trắng. Thêm "mặt cười" cho các cơ quan cho dễ thương.
// Icon bài = hình cơ quan (thu nhỏ) + một huy hiệu tròn góc dưới phải nói lên ý
// chính của bài (lửa = viêm cấp, đồng hồ = mạn tính, tia sét = đau/cấp…).
// Xem toàn bộ ở trang ẩn #/icons.

const INK = '#3b1c1c'

/** Hình khối có viền tối. */
function Shape({ d, fill, edge, w = 3, ...rest }) {
  return <path d={d} fill={fill} stroke={edge} strokeWidth={w} strokeLinejoin="round" strokeLinecap="round" {...rest} />
}

/** Nét hai lớp (viền tối dưới, màu sáng trên) — ống, mạch, thân giun/rắn. */
function Tube({ d, w, fill, edge, shine = false }) {
  return (
    <>
      <path d={d} fill="none" stroke={edge} strokeWidth={w + 4.4} strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="none" stroke={fill} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
      {shine && <path d={d} fill="none" stroke="#ffffff" strokeOpacity="0.55" strokeWidth={w * 0.22} strokeLinecap="round" transform="translate(-1 -1.3)" />}
    </>
  )
}

/** Vệt sáng trắng. */
function Shine({ d, w = 3 }) {
  return <path d={d} fill="none" stroke="#ffffff" strokeOpacity="0.85" strokeWidth={w} strokeLinecap="round" />
}

/** Mặt cười: mood = happy | sad | sleep | sick | worried. */
function Face({ x = 32, y = 32, s = 1, mood = 'happy', blush = '#e11d48' }) {
  const eye = (ex) =>
    mood === 'sleep' ? (
      <path key={ex} d={`M${ex - 2.2} -0.4 Q ${ex} 1.9, ${ex + 2.2} -0.4`} fill="none" stroke={INK} strokeWidth="1.6" strokeLinecap="round" />
    ) : mood === 'sick' ? (
      <path key={ex} d={`M${ex - 1.7} -1.7 L ${ex + 1.7} 1.7 M ${ex + 1.7} -1.7 L ${ex - 1.7} 1.7`} stroke={INK} strokeWidth="1.5" strokeLinecap="round" />
    ) : (
      <g key={ex}>
        <ellipse cx={ex} cy="0" rx="1.9" ry="2.4" fill={INK} />
        <circle cx={ex + 0.6} cy="-0.9" r="0.7" fill="#ffffff" />
      </g>
    )
  const mouth = {
    happy: 'M-2.6 3.3 Q 0 5.9, 2.6 3.3',
    sad: 'M-2.6 5.4 Q 0 2.9, 2.6 5.4',
    worried: 'M-2.4 4.4 L 2.4 4.4',
    sick: 'M-3 4.4 Q -1.5 3, 0 4.4 Q 1.5 5.8, 3 4.4',
  }[mood]
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {[-6, 6].map(eye)}
      {(mood === 'sad' || mood === 'worried') && (
        <path d="M-8.3 -4.2 L -4.2 -3.3 M 8.3 -4.2 L 4.2 -3.3" stroke={INK} strokeWidth="1.3" strokeLinecap="round" />
      )}
      <ellipse cx="-10" cy="3.4" rx="2.5" ry="1.5" fill={blush} opacity="0.32" />
      <ellipse cx="10" cy="3.4" rx="2.5" ry="1.5" fill={blush} opacity="0.32" />
      {mood === 'sleep' ? (
        <ellipse cx="0" cy="4.2" rx="1.3" ry="1.1" fill={INK} />
      ) : (
        <path d={mouth} fill="none" stroke={INK} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      )}
    </g>
  )
}

// ---------------------------------------------------------------------------
// Hình cơ quan (khung 64×64)
// ---------------------------------------------------------------------------
function Heart({ fill = '#fb7185', edge = '#9f1239', mood = 'happy' }) {
  return (
    <>
      <Shape d="M32 56 C 14 44, 5 33, 7 21 C 9 11, 22 6, 32 16 C 42 6, 55 11, 57 21 C 59 33, 50 44, 32 56 Z" fill={fill} edge={edge} w={3.2} />
      <Shine d="M14 22 C 14 17, 18 13.5, 23 13.5" />
      <Face x={32} y={29} s={1.05} mood={mood} blush="#881337" />
    </>
  )
}

function Lungs({ fill = '#fecdd3', edge = '#be123c', left = 'happy', right = 'happy', rightFill, leftFill, small }) {
  const rf = rightFill || fill
  const lf = leftFill || fill
  return (
    <>
      <Shape d={small === 'right' ? 'M39 24 C 46 24, 52 32, 52 40 C 52 46, 49 50, 45 50 C 40 50, 37 46, 37 41 L 37 28 C 37 26, 37.5 24.5, 39 24 Z' : 'M39 20 C 49 19, 57 31, 57 43 C 57 52, 52 57, 45 56 C 39 55, 36 50, 36 43 L 36 25 C 36 22, 37 20.5, 39 20 Z'} fill={rf} edge={edge} />
      <Shape d="M25 20 C 15 19, 7 31, 7 43 C 7 52, 12 57, 19 56 C 25 55, 28 50, 28 43 L 28 25 C 28 22, 27 20.5, 25 20 Z" fill={lf} edge={edge} />
      <Tube d="M32 4 L 32 20 M 32 20 L 26.5 25.5 M 32 20 L 37.5 25.5" w={4.2} fill="#ffe4e6" edge={edge} />
      <Shine d="M12 37 C 12 32, 15 27, 19 25" w={2.6} />
      {small !== 'right' && <Shine d="M42 27 C 46 28, 50 32, 51 36" w={2.6} />}
      <Face x={18.5} y={42} s={0.56} mood={left} />
      <Face x={small === 'right' ? 44.5 : 46} y={small === 'right' ? 39 : 42} s={0.56} mood={right} />
    </>
  )
}

function Stomach({ fill = '#fdba74', edge = '#9a3412', mood = 'happy' }) {
  return (
    <>
      <Shape d="M17 4 L 27 4 L 27 14 C 27 18, 31 20, 37 19 C 49 17, 59 25, 58 37 C 57 49, 47 57, 35 57 C 27 57, 21 54, 17 50 L 9 52 C 5 53, 4 47, 8 46 L 15 44 C 18 41, 19 36, 18 31 C 17 25, 17 20, 17 14 Z" fill={fill} edge={edge} w={3.2} />
      <Shine d="M44 23.5 C 50 24.5, 54 28.5, 55 33" />
      <Face x={38} y={37} s={1} mood={mood} blush="#9a3412" />
    </>
  )
}

function Kidney({ fill = '#fca5a5', edge = '#991b1b', mood = 'happy' }) {
  return (
    <>
      <Tube d="M29 37 C 22 39, 17 45, 15 58" w={3} fill="#fde68a" edge="#92400e" />
      <Shape d="M35 7 C 49 6, 58 19, 56 35 C 54 50, 43 58, 33 56 C 26 54, 25 47, 29 43 C 32 40, 32 34, 28 31 C 23 27, 23 19, 26 14 C 28 10, 31 7.5, 35 7 Z" fill={fill} edge={edge} w={3.2} />
      <Shine d="M33 12.5 C 41 11, 48 15, 51 22" />
      <Face x={42} y={31} s={0.95} mood={mood} blush="#7f1d1d" />
    </>
  )
}

function Liver({ fill = '#e8a07c', edge = '#7c2d12', mood = 'happy', nodules, gallbladder }) {
  return (
    <>
      <Shape d="M5 22 C 5 13, 17 9, 31 10 C 45 11, 59 11, 59 18 C 59 27, 47 37, 35 43 C 27 47, 15 50, 9 44 C 5 40, 5 31, 5 22 Z" fill={fill} edge={edge} w={3.2} />
      <Shine d="M11 21 C 12 17, 17 14.5, 23 14" />
      {nodules && (
        <g fill="#c2410c" opacity="0.55">
          <circle cx="44" cy="19" r="2.2" />
          <circle cx="50" cy="24" r="1.8" />
          <circle cx="13" cy="36" r="2" />
          <circle cx="38" cy="31" r="1.7" />
          <circle cx="20" cy="41" r="1.6" />
        </g>
      )}
      <Face x={26} y={27} s={1} mood={mood} blush="#7c2d12" />
      {gallbladder && (
        <>
          <Shape d="M37 38 C 34 47, 38 58, 45 58 C 52 58, 55 51, 51 41 C 47 37, 41 36, 37 38 Z" fill="#86efac" edge="#166534" w={2.8} />
          <circle cx="45" cy="52" r="2.6" fill="#fde68a" stroke="#92400e" strokeWidth="1.4" />
          <Face x={44.5} y={45} s={0.48} mood={gallbladder} />
        </>
      )}
    </>
  )
}

function Brain({ fill = '#f9a8d4', edge = '#9d174d', mood = 'happy' }) {
  return (
    <>
      <Shape d="M32 10 C 27 5, 17 7, 16 14 C 8 15, 5 24, 9 30 C 4 36, 8 47, 16 47 C 18 54, 27 57, 32 52 C 37 57, 46 54, 48 47 C 56 47, 60 36, 55 30 C 59 24, 56 15, 48 14 C 47 7, 37 5, 32 10 Z" fill={fill} edge={edge} w={3.2} />
      <g fill="none" stroke={edge} strokeWidth="2.2" strokeLinecap="round">
        <path d="M32 11 L 32 22" />
        <path d="M17 21 C 21 20, 24 22.5, 23.5 26" />
        <path d="M47 21 C 43 20, 40 22.5, 40.5 26" />
      </g>
      <Face x={32} y={36} s={1} mood={mood} blush="#831843" />
    </>
  )
}

function Drop({ fill = '#f87171', edge = '#991b1b', mood = 'happy' }) {
  return (
    <>
      <Shape d="M32 4 C 32 4, 11 27, 11 40 C 11 52, 20 60, 32 60 C 44 60, 53 52, 53 40 C 53 27, 32 4, 32 4 Z" fill={fill} edge={edge} w={3.2} />
      <Shine d="M19 39 C 19 33, 22 28, 25 24" />
      <Face x={32} y={42} s={1.05} mood={mood} blush="#7f1d1d" />
    </>
  )
}

function Bronchi({ mood = 'happy' }) {
  const edge = '#be123c'
  return (
    <>
      <Tube
        d="M32 6 L 32 24 M 32 24 C 26 28, 20 31, 15 40 M 32 24 C 38 28, 44 31, 49 40 M 21 31 L 14 28 M 43 31 L 50 28 M 15 40 L 10 48 M 15 40 L 20 50 M 49 40 L 54 48 M 49 40 L 44 50"
        w={4}
        fill="#fecdd3"
        edge={edge}
      />
      <Tube d="M32 5 L 32 23" w={10} fill="#fecdd3" edge={edge} />
      <Face x={32} y={14} s={0.5} mood={mood} />
    </>
  )
}

/** Thu nhỏ hình cơ quan để chừa góc dưới phải cho huy hiệu. */
function Small({ children }) {
  return <g transform="translate(0.5 0.5) scale(0.8)">{children}</g>
}

/** Huy hiệu tròn góc dưới phải. */
function Badge({ children, fill = '#ffffff', edge = '#334155', x = 48.5, y = 48.5, r = 13 }) {
  return (
    <>
      <circle cx={x} cy={y} r={r} fill={fill} stroke={edge} strokeWidth="2.8" />
      <g transform={`translate(${x} ${y})`}>{children}</g>
    </>
  )
}

// ---------------------------------------------------------------------------
// Ký hiệu nhỏ trong huy hiệu (vẽ quanh gốc toạ độ, trong bán kính ~9)
// ---------------------------------------------------------------------------
const G = {
  flame: (
    <>
      <Shape d="M0 -10 C 5 -5, 8 -1, 8 3.5 C 8 8, 4.5 10.5, 0 10.5 C -4.5 10.5, -8 8, -8 3.5 C -8 -1, -4 -2, -2.5 -7 C -1.5 -4, -0.5 -3, 1 -3 C 1.5 -5.5, 0.8 -8, 0 -10 Z" fill="#fb923c" edge="#9a3412" w={2} />
      <path d="M0 1.5 C 2.5 3.5, 3.5 5, 3.5 6.3 C 3.5 8, 2 9, 0 9 C -2 9, -3.5 8, -3.5 6.3 C -3.5 4.5, -1.5 3.5, 0 1.5 Z" fill="#fde047" />
    </>
  ),
  clock: (
    <>
      <circle r="8.6" fill="#e0f2fe" stroke="#0c4a6e" strokeWidth="2.2" />
      <path d="M0 -5.2 L 0 0 L 4 2.6" fill="none" stroke="#0c4a6e" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  bolt: <Shape d="M2.5 -10 L -6.5 1.5 L -0.5 1.5 L -3 10 L 6.5 -2.5 L 0.5 -2.5 Z" fill="#facc15" edge="#92400e" w={1.9} />,
  blood: (
    <>
      <Shape d="M0 -9.5 C 0 -9.5, -7 -0.5, -7 3.5 C -7 7.5, -4 10, 0 10 C 4 10, 7 7.5, 7 3.5 C 7 -0.5, 0 -9.5, 0 -9.5 Z" fill="#ef4444" edge="#7f1d1d" w={2} />
      <path d="M-3.6 3.5 C -3.6 1.8, -2.8 0.4, -1.8 -0.8" fill="none" stroke="#ffffff" strokeOpacity="0.8" strokeWidth="1.6" strokeLinecap="round" />
    </>
  ),
  water: (
    <>
      <Shape d="M0 -9.5 C 0 -9.5, -7 -0.5, -7 3.5 C -7 7.5, -4 10, 0 10 C 4 10, 7 7.5, 7 3.5 C 7 -0.5, 0 -9.5, 0 -9.5 Z" fill="#7dd3fc" edge="#0c4a6e" w={2} />
      <path d="M-3.6 3.5 C -3.6 1.8, -2.8 0.4, -1.8 -0.8" fill="none" stroke="#ffffff" strokeOpacity="0.85" strokeWidth="1.6" strokeLinecap="round" />
    </>
  ),
  steth: (
    <>
      <path d="M-7.5 -9 L -7.5 -3 C -7.5 2, -3 4, 0.5 4" fill="none" stroke="#134e4a" strokeWidth="4.6" strokeLinecap="round" />
      <path d="M-7.5 -9 L -7.5 -3 C -7.5 2, -3 4, 0.5 4" fill="none" stroke="#2dd4bf" strokeWidth="2" strokeLinecap="round" />
      <circle cx="3.8" cy="3.6" r="5.2" fill="#cbd5e1" stroke="#334155" strokeWidth="2.2" />
      <circle cx="3.8" cy="3.6" r="2" fill="#64748b" />
    </>
  ),
  bandage: (
    <g transform="rotate(-40)">
      <rect x="-11" y="-4.4" width="22" height="8.8" rx="4.4" fill="#fde68a" stroke="#92400e" strokeWidth="1.9" />
      <rect x="-4" y="-4.4" width="8" height="8.8" fill="#fcd34d" stroke="#92400e" strokeWidth="1.4" />
      <g fill="#92400e">
        <circle cx="-1.5" cy="-1.5" r="0.7" />
        <circle cx="1.5" cy="1.5" r="0.7" />
        <circle cx="1.5" cy="-1.5" r="0.7" />
        <circle cx="-1.5" cy="1.5" r="0.7" />
      </g>
    </g>
  ),
  battery: (
    <>
      <rect x="-8.5" y="-5" width="15" height="10" rx="2.2" fill="#ffffff" stroke="#334155" strokeWidth="2.1" />
      <rect x="6.5" y="-2.2" width="2.6" height="4.4" rx="0.8" fill="#334155" />
      <rect x="-6.4" y="-2.9" width="3.8" height="5.8" rx="0.8" fill="#ef4444" />
    </>
  ),
  gauge: (
    <>
      <path d="M-6.6 3 A 7.2 7.2 0 0 1 0 -4.2" fill="none" stroke="#34d399" strokeWidth="3" strokeLinecap="round" />
      <path d="M0 -4.2 A 7.2 7.2 0 0 1 6.6 3" fill="none" stroke="#f87171" strokeWidth="3" strokeLinecap="round" />
      <path d="M0 3 L 5 -3.4" stroke="#1f2937" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="0" cy="3" r="2" fill="#1f2937" />
      <path d="M-5 7.5 L 5 7.5" stroke="#94a3b8" strokeWidth="1.8" strokeLinecap="round" />
    </>
  ),
  arrowDown: (
    <>
      <path d="M0 -8 L 0 6.5 M -6 1 L 0 7 L 6 1" fill="none" stroke="#1e3a8a" strokeWidth="6.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M0 -8 L 0 6.5 M -6 1 L 0 7 L 6 1" fill="none" stroke="#60a5fa" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  inhaler: (
    <>
      <Shape d="M-1 -10 L 5 -10 Q 7 -10, 7 -8 L 7 5 L -1 5 Z" fill="#93c5fd" edge="#1e3a8a" w={1.9} />
      <Shape d="M-9 0 L -1 0 L -1 7 L -9 7 Q -10 7, -10 6 L -10 1 Q -10 0, -9 0 Z" fill="#e2e8f0" edge="#1e3a8a" w={1.9} />
      <g fill="#7dd3fc">
        <circle cx="-7" cy="-4" r="1.3" />
        <circle cx="-4" cy="-6.5" r="1" />
      </g>
    </>
  ),
  bacillus: (
    <>
      <rect x="-9" y="-6.5" width="13" height="5.6" rx="2.8" transform="rotate(-25 -2.5 -3.7)" fill="#c4b5fd" stroke="#4c1d95" strokeWidth="1.9" />
      <rect x="-4" y="1.5" width="13" height="5.6" rx="2.8" transform="rotate(15 2.5 4.3)" fill="#c4b5fd" stroke="#4c1d95" strokeWidth="1.9" />
    </>
  ),
  bubble: (
    <>
      <circle cx="-2" cy="2" r="6.2" fill="#e0f2fe" stroke="#0369a1" strokeWidth="2" />
      <circle cx="5.5" cy="-5" r="3.2" fill="#e0f2fe" stroke="#0369a1" strokeWidth="1.8" />
      <path d="M-5 0 A 3.5 3.5 0 0 1 -2.5 -2.6" fill="none" stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" />
    </>
  ),
  valve2: (
    <>
      <circle r="8.6" fill="#fecdd3" stroke="#9f1239" strokeWidth="2.2" />
      <path d="M-7 0 Q 0 5.5, 7 0 Q 0 -5.5, -7 0 Z" fill="#ffffff" stroke="#9f1239" strokeWidth="1.8" strokeLinejoin="round" />
    </>
  ),
  valve3: (
    <>
      <circle r="8.6" fill="#fecdd3" stroke="#9f1239" strokeWidth="2.2" />
      <path d="M0 0 L 0 -7.2 M 0 0 L 6.2 3.6 M 0 0 L -6.2 3.6" stroke="#9f1239" strokeWidth="2" strokeLinecap="round" />
    </>
  ),
  bone: (
    <g transform="rotate(-35)">
      <g stroke="#78350f" strokeWidth="4.2">
        <circle cx="-7.5" cy="-2.6" r="2.8" />
        <circle cx="-7.5" cy="2.6" r="2.8" />
        <circle cx="7.5" cy="-2.6" r="2.8" />
        <circle cx="7.5" cy="2.6" r="2.8" />
        <rect x="-7.5" y="-2.4" width="15" height="4.8" />
      </g>
      <g fill="#fef3c7">
        <circle cx="-7.5" cy="-2.6" r="2.8" />
        <circle cx="-7.5" cy="2.6" r="2.8" />
        <circle cx="7.5" cy="-2.6" r="2.8" />
        <circle cx="7.5" cy="2.6" r="2.8" />
        <rect x="-7.5" y="-2.4" width="15" height="4.8" />
      </g>
    </g>
  ),
  alert: (
    <>
      <path d="M0 -7.5 L 0 2" stroke="#dc2626" strokeWidth="3.8" strokeLinecap="round" />
      <circle cx="0" cy="6.8" r="2" fill="#dc2626" />
    </>
  ),
  zz: <path d="M-7.5 -6.5 L -1.5 -6.5 L -7.5 0.5 L -1.5 0.5 M 1 -0.5 L 7 -0.5 L 1 6.5 L 7 6.5" fill="none" stroke="#1e3a8a" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />,
  wave: <path d="M-9.5 1 L -6 1 L -3.8 -6 L -0.3 8 L 2.8 -4.5 L 5 1 L 9.5 1" fill="none" stroke="#7c3aed" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />,
  rain: (
    <>
      <Shape d="M-7 1.5 C -10.5 1.5, -10.5 -4.5, -6.5 -4.5 C -6.2 -8.5, 0 -9.5, 1.2 -5.6 C 4.5 -7.6, 8.5 -5.2, 7.5 -1.4 C 10.5 -1.2, 10.3 1.5, 7.5 1.5 Z" fill="#e2e8f0" edge="#475569" w={1.8} />
      <path d="M-4.5 4.5 L -5.5 8 M 0 4.5 L -1 8 M 4.5 4.5 L 3.5 8" stroke="#38bdf8" strokeWidth="1.9" strokeLinecap="round" />
    </>
  ),
  thermo: (
    <g transform="rotate(30)">
      <rect x="-2.6" y="-10" width="5.2" height="14" rx="2.6" fill="#ffffff" stroke="#334155" strokeWidth="1.8" />
      <circle cx="0" cy="5.5" r="4" fill="#ef4444" stroke="#7f1d1d" strokeWidth="1.8" />
      <path d="M0 -5 L 0 4" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" />
    </g>
  ),
  tube: (
    <>
      <path d="M-8 -5 C -4 -10, 0 -2, 2 -5 C 5 -9, 9 -3, 6 1 C 3 5, -3 2, -4 6" fill="none" stroke="#92400e" strokeWidth="5" strokeLinecap="round" />
      <path d="M-8 -5 C -4 -10, 0 -2, 2 -5 C 5 -9, 9 -3, 6 1 C 3 5, -3 2, -4 6" fill="none" stroke="#fde68a" strokeWidth="2.4" strokeLinecap="round" />
    </>
  ),
  bacteria: (
    <>
      <g stroke="#3f6212" strokeWidth="1.5" strokeLinecap="round">
        <path d="M0 -6.5 L 0 -9.5 M 6.5 0 L 9.5 0 M -6.5 0 L -9.5 0 M 0 6.5 L 0 9.5 M 4.6 -4.6 L 6.8 -6.8 M -4.6 4.6 L -6.8 6.8 M 4.6 4.6 L 6.8 6.8 M -4.6 -4.6 L -6.8 -6.8" />
      </g>
      <circle r="6.5" fill="#bef264" stroke="#3f6212" strokeWidth="2" />
      <Face x={0} y={-0.5} s={0.42} mood="sick" />
    </>
  ),
}

/** Bút chì (vẽ nằm ngang quanh gốc, đầu nhọn bên phải). */
function Pencil({ x, y, rot = 135, s = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <rect x="-14" y="-4.6" width="22" height="9.2" fill="#fbbf24" stroke="#92400e" strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M-14 0 L 8 0" stroke="#f59e0b" strokeWidth="1.6" />
      <path d="M8 -4.6 L 16 0 L 8 4.6 Z" fill="#fde68a" stroke="#92400e" strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M13 -1.7 L 16 0 L 13 1.7 Z" fill="#1f2937" />
      <rect x="-20" y="-4.6" width="6" height="9.2" rx="1.8" fill="#f9a8d4" stroke="#9d174d" strokeWidth="2.4" />
    </g>
  )
}

/** Trang giấy có góc gấp (icon tải về). */
function Page({ fill = '#ffffff', edge = '#1e3a8a', fold = '#bfdbfe', lines = '#93c5fd' }) {
  return (
    <>
      <Shape d="M14 5 L 40 5 L 52 17 L 52 55 Q 52 59, 48 59 L 14 59 Q 10 59, 10 55 L 10 9 Q 10 5, 14 5 Z" fill={fill} edge={edge} w={3.2} />
      <Shape d="M40 5 L 40 17 L 52 17 Z" fill={fold} edge={edge} w={2.6} />
      <path d="M18 18 L 32 18 M 18 26 L 40 26" fill="none" stroke={lines} strokeWidth="3.4" strokeLinecap="round" />
    </>
  )
}

const ICONS = {
  // ======================= Chương =======================
  // Khám bệnh: ống nghe.
  'ong-nghe': (
    <>
      <Tube d="M17 6 L 17 20 C 17 32, 25 38, 32 38 C 39 38, 47 32, 47 20 L 47 6" w={3.6} fill="#2dd4bf" edge="#134e4a" />
      <Tube d="M32 38 L 32 47 C 32 53, 35 56, 39.5 55" w={3.6} fill="#2dd4bf" edge="#134e4a" />
      <circle cx="17" cy="5.5" r="3.4" fill="#334155" />
      <circle cx="47" cy="5.5" r="3.4" fill="#334155" />
      <circle cx="47.5" cy="51" r="9" fill="#cbd5e1" stroke="#334155" strokeWidth="3" />
      <circle cx="47.5" cy="51" r="4.2" fill="#94a3b8" stroke="#475569" strokeWidth="1.6" />
      <path d="M43 47.5 A 6 6 0 0 1 46 45.5" fill="none" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" />
    </>
  ),
  // Hội chứng: kính lúp soi một đường điện tim.
  'kinh-lup': (
    <>
      <path d="M38 38 L 56 56" stroke="#334155" strokeWidth="10" strokeLinecap="round" />
      <path d="M38 38 L 56 56" stroke="#94a3b8" strokeWidth="5" strokeLinecap="round" />
      <circle cx="26" cy="26" r="19" fill="#ccfbf1" stroke="#134e4a" strokeWidth="4" />
      <path d="M11 27 L 18 27 L 21.5 19 L 26 35 L 30 22 L 32.5 27 L 41 27" fill="none" stroke="#e11d48" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M15 16 A 13 13 0 0 1 22 11" fill="none" stroke="#ffffff" strokeWidth="3.2" strokeLinecap="round" />
    </>
  ),
  tim: <Heart />,
  phoi: <Lungs />,
  'da-day': <Stomach />,
  than: <Kidney />,
  'giot-mau': <Drop />,
  'nao-bo': <Brain />,
  // Cấp cứu: xe cứu thương.
  'cuu-thuong': (
    <>
      <Shape d="M7 20 L 38 20 L 38 48 L 7 48 Q 4 48, 4 45 L 4 23 Q 4 20, 7 20 Z" fill="#ffffff" edge="#334155" w={3} />
      <Shape d="M38 27 L 50 27 L 59 38 L 59 45 Q 59 48, 56 48 L 38 48 Z" fill="#99f6e4" edge="#334155" w={3} />
      <Shape d="M41.5 30.5 L 48.5 30.5 L 54.5 38 L 41.5 38 Z" fill="#e0f2fe" edge="#334155" w={2.2} />
      <Shape d="M18.5 25.5 L 23.5 25.5 L 23.5 31 L 29 31 L 29 36 L 23.5 36 L 23.5 41.5 L 18.5 41.5 L 18.5 36 L 13 36 L 13 31 L 18.5 31 Z" fill="#ef4444" edge="#7f1d1d" w={2} />
      <rect x="15" y="12.5" width="9" height="7.5" rx="2.5" fill="#60a5fa" stroke="#1e3a8a" strokeWidth="2.4" />
      <path d="M11 13 L 8 10 M 28 13 L 31 10" stroke="#f59e0b" strokeWidth="2.2" strokeLinecap="round" />
      {[16, 49].map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy="49" r="6.2" fill="#334155" />
          <circle cx={cx} cy="49" r="2.6" fill="#cbd5e1" />
        </g>
      ))}
    </>
  ),
  // Ngộ độc: lọ thuốc độc tím có mặt mệt.
  'lo-doc': (
    <>
      <Shape d="M24 18 L 40 18 L 40 25 C 50 29, 55 37, 55 45 C 55 55, 45 61, 32 61 C 19 61, 9 55, 9 45 C 9 37, 14 29, 24 25 Z" fill="#c4b5fd" edge="#4c1d95" w={3.2} />
      <path d="M12 44 C 20 40, 26 48, 34 44 C 42 40, 48 46, 52 43 C 53 52, 44 58, 32 58 C 20 58, 12 53, 12 44 Z" fill="#a78bfa" opacity="0.7" />
      <rect x="25" y="7" width="14" height="12" rx="3" fill="#d6a77a" stroke="#78350f" strokeWidth="2.8" />
      <Shine d="M16 38 C 17 34, 20 31, 23 30" w={2.6} />
      <Face x={32} y={42} s={0.95} mood="sick" blush="#4c1d95" />
      <g fill="#ddd6fe" stroke="#4c1d95" strokeWidth="1.8">
        <circle cx="47" cy="12" r="3.4" />
        <circle cx="53" cy="5.5" r="2.2" />
      </g>
    </>
  ),

  // ======================= Chương 1: Khám bệnh =======================
  // Bệnh án: bảng kẹp hồ sơ và bút chì.
  'benh-an': (
    <>
      <Shape d="M13 9 L 45 9 Q 50 9, 50 14 L 50 56 Q 50 61, 45 61 L 13 61 Q 8 61, 8 56 L 8 14 Q 8 9, 13 9 Z" fill="#ccfbf1" edge="#115e59" w={3.2} />
      <Shape d="M21 4 L 37 4 Q 39 4, 39 6 L 39 13 L 19 13 L 19 6 Q 19 4, 21 4 Z" fill="#94a3b8" edge="#334155" w={2.8} />
      <path d="M15 24 L 38 24 M 15 32 L 34 32 M 15 40 L 27 40" fill="none" stroke="#14b8a6" strokeWidth="3.4" strokeLinecap="round" />
      <path d="M15 48 L 22 48" stroke="#14b8a6" strokeWidth="3.4" strokeLinecap="round" />
      <Pencil x={46} y={44} rot={125} s={0.95} />
    </>
  ),
  'kham-ho-hap': (
    <>
      <Small>
        <Lungs />
      </Small>
      <Badge>{G.steth}</Badge>
    </>
  ),
  'kham-tim': (
    <>
      <Small>
        <Heart />
      </Small>
      <Badge>{G.steth}</Badge>
    </>
  ),
  'kham-bung': (
    <>
      <Small>
        <Stomach />
      </Small>
      <Badge>{G.steth}</Badge>
    </>
  ),
  'kham-than': (
    <>
      <Small>
        <Kidney />
      </Small>
      <Badge>{G.steth}</Badge>
    </>
  ),

  // ======================= Chương 2: Hội chứng =======================
  // Sốt: nhiệt kế có bầu thuỷ ngân mặt mệt.
  'nhiet-ke': (
    <g transform="rotate(35 32 32)">
      <rect x="25.5" y="2" width="13" height="42" rx="6.5" fill="#ffffff" stroke="#334155" strokeWidth="3" />
      <path d="M32 14 L 32 44" stroke="#ef4444" strokeWidth="5" strokeLinecap="round" />
      <path d="M38.5 12 L 34.5 12 M 38.5 19 L 35.5 19 M 38.5 26 L 34.5 26 M 38.5 33 L 35.5 33" stroke="#94a3b8" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="32" cy="50" r="10.5" fill="#f87171" stroke="#991b1b" strokeWidth="3" />
      <Face x={32} y={50} s={0.55} mood="sick" blush="#7f1d1d" />
    </g>
  ),
  // Đông đặc: một bên phổi đặc lại (sẫm màu).
  'phoi-dong-dac': <Lungs right="sick" rightFill="#fb7185" />,
  // Hội chứng màng phổi: phổi + giọt dịch.
  'mang-phoi': (
    <>
      <Small>
        <Lungs right="worried" />
      </Small>
      <Badge>{G.water}</Badge>
    </>
  ),
  'dau-bung': (
    <>
      <Small>
        <Stomach mood="sad" />
      </Small>
      <Badge>{G.bolt}</Badge>
    </>
  ),
  // Vàng da: khuôn mặt vàng, lòng trắng mắt vàng.
  'vang-da': (
    <>
      <circle cx="32" cy="33" r="25" fill="#fde047" stroke="#a16207" strokeWidth="3.2" />
      <path d="M12 22 C 16 10, 30 5, 42 9 C 34 9, 30 13, 28 17 C 24 13, 18 15, 12 22 Z" fill="#78350f" />
      {[22, 42].map((ex) => (
        <g key={ex}>
          <ellipse cx={ex} cy="31" rx="6" ry="4.4" fill="#fef08a" stroke="#a16207" strokeWidth="1.8" />
          <circle cx={ex} cy="31" r="2.4" fill={INK} />
        </g>
      ))}
      <ellipse cx="15.5" cy="40" rx="3.2" ry="1.8" fill="#ea580c" opacity="0.35" />
      <ellipse cx="48.5" cy="40" rx="3.2" ry="1.8" fill="#ea580c" opacity="0.35" />
      <path d="M27 45 Q 32 42, 37 45" fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" />
      <Shine d="M15 26 C 15 22, 17 19, 20 17" w={2.6} />
    </>
  ),
  // Cổ trướng: bụng to tròn + giọt dịch.
  'co-truong': (
    <>
      <Shape d="M19 4 L 45 4 C 45 13, 57 22, 57 36 C 57 50, 46 59, 32 59 C 18 59, 7 50, 7 36 C 7 22, 19 13, 19 4 Z" fill="#fcd9bd" edge="#9a3412" w={3.2} />
      <path d="M22 4 C 22 10, 26 14, 32 14 C 38 14, 42 10, 42 4" fill="none" stroke="#9a3412" strokeWidth="2" strokeLinecap="round" opacity="0.5" />
      <path d="M30.5 37 C 31 35.5, 33 35.5, 33.5 37 C 33.5 38.5, 31 39, 30.5 37 Z" fill="none" stroke="#9a3412" strokeWidth="2" />
      <path d="M12 30 C 13 25, 16 21, 20 19" fill="none" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" />
      <Badge x={47} y={48}>{G.water}</Badge>
    </>
  ),
  // Gan to – lách to: gan + lá lách tím.
  'gan-lach': (
    <>
      <Small>
        <Liver />
      </Small>
      <ellipse cx="47" cy="48" rx="10" ry="7" transform="rotate(-30 47 48)" fill="#c084fc" stroke="#581c87" strokeWidth="2.8" />
      <Face x={47} y={48} s={0.42} mood="happy" />
    </>
  ),

  // ======================= Chương 3: Tim mạch =======================
  'thap-tim': (
    <>
      <Small>
        <Heart mood="sad" />
      </Small>
      <Badge>{G.bone}</Badge>
    </>
  ),
  'van-hai-la': (
    <>
      <Small>
        <Heart />
      </Small>
      <Badge>{G.valve2}</Badge>
    </>
  ),
  'van-dmc': (
    <>
      <Small>
        <Heart />
      </Small>
      <Badge>{G.valve3}</Badge>
    </>
  ),
  'suy-tim': (
    <>
      <Small>
        <Heart mood="sleep" fill="#fda4af" />
      </Small>
      <Badge>{G.battery}</Badge>
    </>
  ),
  'huyet-ap': (
    <>
      <Small>
        <Heart mood="worried" />
      </Small>
      <Badge>{G.gauge}</Badge>
    </>
  ),
  'dau-nguc': (
    <>
      <Small>
        <Heart mood="sad" />
      </Small>
      <Badge>{G.bolt}</Badge>
    </>
  ),

  // ======================= Chương 4: Hô hấp =======================
  'vpq-cap': (
    <>
      <Small>
        <Bronchi mood="sad" />
      </Small>
      <Badge>{G.flame}</Badge>
    </>
  ),
  'vpq-man': (
    <>
      <Small>
        <Bronchi mood="worried" />
      </Small>
      <Badge>{G.clock}</Badge>
    </>
  ),
  hen: (
    <>
      <Small>
        <Lungs left="worried" right="worried" />
      </Small>
      <Badge>{G.inhaler}</Badge>
    </>
  ),
  'viem-phoi': (
    <>
      <Small>
        <Lungs left="sick" right="sad" leftFill="#fda4af" />
      </Small>
      <Badge>{G.thermo}</Badge>
    </>
  ),
  lao: (
    <>
      <Small>
        <Lungs left="sad" right="sad" />
      </Small>
      <Badge>{G.bacillus}</Badge>
    </>
  ),
  'tran-khi': (
    <>
      <Small>
        <Lungs small="right" right="sad" />
      </Small>
      <Badge>{G.bubble}</Badge>
    </>
  ),

  // ======================= Chương 5: Tiêu hóa =======================
  'viem-da-day': (
    <>
      <Small>
        <Stomach mood="sad" />
      </Small>
      <Badge>{G.flame}</Badge>
    </>
  ),
  loet: (
    <>
      <Small>
        <Stomach mood="worried" />
      </Small>
      <Badge>{G.bandage}</Badge>
    </>
  ),
  // Đại tràng: khung đại tràng hình chữ U ngược + đồng hồ (mạn tính).
  'dai-trang': (
    <>
      <Small>
        <Tube d="M14 56 L 14 16 C 14 11, 18 8, 23 8 L 41 8 C 46 8, 50 11, 50 16 L 50 44 C 50 51, 45 54, 39 54 L 33 54 L 33 60" w={8} fill="#fdba74" edge="#9a3412" shine />
        <g stroke="#9a3412" strokeWidth="1.6" strokeLinecap="round" opacity="0.6">
          <path d="M10 26 L 18 26 M 10 38 L 18 38 M 26 4 L 26 12 M 38 4 L 38 12 M 46 26 L 54 26 M 46 38 L 54 38" />
        </g>
        <Face x={32} y={30} s={0.9} mood="worried" blush="#9a3412" />
      </Small>
      <Badge>{G.clock}</Badge>
    </>
  ),
  'xo-gan': <Liver nodules mood="sick" fill="#d99a78" />,
  'tui-mat': <Liver gallbladder="sad" />,
  // Giun sán: chú giun hồng.
  giun: (
    <>
      <Tube d="M8 52 C 4 36, 20 28, 30 35 S 50 46, 54 26 C 56 16, 50 10, 43 12" w={10} fill="#f6b9a6" edge="#9c4632" shine />
      <Face x={44} y={13} s={0.55} mood="happy" blush="#9c4632" />
    </>
  ),
  xhth: (
    <>
      <Small>
        <Stomach mood="sad" />
      </Small>
      <Badge>{G.blood}</Badge>
    </>
  ),

  // ======================= Chương 6: Thận – tiết niệu =======================
  'vct-cap': (
    <>
      <Small>
        <Kidney mood="sad" />
      </Small>
      <Badge>{G.flame}</Badge>
    </>
  ),
  'vct-man': (
    <>
      <Small>
        <Kidney mood="worried" />
      </Small>
      <Badge>{G.clock}</Badge>
    </>
  ),
  'ong-than': (
    <>
      <Small>
        <Kidney mood="sad" />
      </Small>
      <Badge>{G.tube}</Badge>
    </>
  ),
  'suy-than-cap': (
    <>
      <Small>
        <Kidney mood="sick" />
      </Small>
      <Badge>{G.alert}</Badge>
    </>
  ),
  'suy-than-man': (
    <>
      <Small>
        <Kidney mood="sleep" fill="#fecaca" />
      </Small>
      <Badge>{G.battery}</Badge>
    </>
  ),

  // ======================= Chương 7: Máu – CXK – Nội tiết – Dị ứng =======================
  'thieu-mau': (
    <>
      <Small>
        <Drop fill="#fecaca" mood="sleep" />
      </Small>
      <Badge>{G.arrowDown}</Badge>
    </>
  ),
  // Khớp: khớp gối sưng đỏ.
  khop: (
    <>
      <circle cx="32" cy="33" r="17" fill="#fca5a5" opacity="0.6" />
      <Shape d="M26 3 L 38 3 L 38 21 C 44 21, 47 27, 43 31 L 21 31 C 17 27, 20 21, 26 21 Z" fill="#fef3c7" edge="#78350f" w={3} />
      <Shape d="M21 35 L 43 35 C 47 38, 45 45, 38 45 L 38 61 L 26 61 L 26 45 C 19 45, 17 38, 21 35 Z" fill="#fef3c7" edge="#78350f" w={3} />
      <path d="M9 22 L 13 25 M 55 22 L 51 25 M 8 34 L 13 34 M 56 34 L 51 34" stroke="#dc2626" strokeWidth="2.6" strokeLinecap="round" />
      <Face x={32} y={51} s={0.5} mood="sad" />
    </>
  ),
  // Tuyến giáp: hình con bướm tím.
  'tuyen-giap': (
    <>
      <Shape d="M29 22 C 22 9, 7 12, 8 29 C 9 44, 20 53, 29 44 Z" fill="#c4b5fd" edge="#5b21b6" w={3} />
      <Shape d="M35 22 C 42 9, 57 12, 56 29 C 55 44, 44 53, 35 44 Z" fill="#c4b5fd" edge="#5b21b6" w={3} />
      <rect x="27" y="26" width="10" height="14" rx="4" fill="#ddd6fe" stroke="#5b21b6" strokeWidth="2.6" />
      <Shine d="M13 26 C 13 21, 16 17, 20 16" w={2.6} />
      <Face x={19} y={31} s={0.55} mood="worried" blush="#5b21b6" />
      <Face x={45} y={31} s={0.55} mood="worried" blush="#5b21b6" />
    </>
  ),
  // Đái tháo đường: viên đường + giọt máu.
  'duong-huyet': (
    <>
      <Small>
        <Shape d="M32 8 L 54 19 L 32 30 L 10 19 Z" fill="#ffffff" edge="#475569" w={3} />
        <Shape d="M10 19 L 32 30 L 32 56 L 10 45 Z" fill="#f1f5f9" edge="#475569" w={3} />
        <Shape d="M54 19 L 32 30 L 32 56 L 54 45 Z" fill="#e2e8f0" edge="#475569" w={3} />
        <g fill="#94a3b8">
          <circle cx="20" cy="30" r="1.3" />
          <circle cx="24" cy="40" r="1.3" />
          <circle cx="17" cy="42" r="1.1" />
        </g>
        <Face x={43} y={37} s={0.7} mood="happy" />
      </Small>
      <Badge>{G.blood}</Badge>
    </>
  ),
  // Mày đay: mảng da nổi sẩn đỏ.
  'may-day': (
    <>
      <rect x="5" y="5" width="54" height="54" rx="15" fill="#fed7aa" stroke="#9a3412" strokeWidth="3" />
      {[
        [21, 21, 8],
        [41, 18, 6],
        [44, 40, 9],
        [19, 43, 6.5],
      ].map(([cx, cy, r]) => (
        <path
          key={cx}
          d={`M${cx - r} ${cy} C ${cx - r} ${cy - r * 0.9}, ${cx - r * 0.2} ${cy - r * 1.05}, ${cx + r * 0.3} ${cy - r * 0.8} C ${cx + r} ${cy - r * 0.7}, ${cx + r * 1.05} ${cy + r * 0.2}, ${cx + r * 0.6} ${cy + r * 0.7} C ${cx} ${cy + r * 1.1}, ${cx - r} ${cy + r * 0.8}, ${cx - r} ${cy} Z`}
          fill="#fca5a5"
          stroke="#dc2626"
          strokeWidth="2.2"
        />
      ))}
      <path d="M30 30 L 34 26 M 33 33 L 37 29" stroke="#9a3412" strokeWidth="2" strokeLinecap="round" />
    </>
  ),

  // ======================= Chương 8: Thần kinh =======================
  'dot-quy': (
    <>
      <Small>
        <Brain mood="sad" />
      </Small>
      <Badge>{G.bolt}</Badge>
    </>
  ),
  'hon-me': (
    <>
      <Small>
        <Brain mood="sleep" />
      </Small>
      <Badge>{G.zz}</Badge>
    </>
  ),
  'dong-kinh': (
    <>
      <Small>
        <Brain mood="sick" />
      </Small>
      <Badge>{G.wave}</Badge>
    </>
  ),
  // Đau thần kinh hông to: chân có dây thần kinh lan xuống.
  'hong-to': (
    <>
      <Shape d="M20 3 L 40 3 L 41 25 C 41 32, 39 40, 38 46 L 39 52 C 46 53, 54 55, 54 59 C 54 61, 52 62, 49 62 L 31 62 C 28 62, 27 60, 27 57 L 27 47 C 25 40, 21 32, 20 25 Z" fill="#fed7aa" edge="#9a3412" w={3} />
      <Tube d="M30 7 L 33 17 L 28.5 27 L 34 37 L 31 48 L 34 56" w={2.6} fill="#facc15" edge="#a16207" />
      <path d="M44 12 L 49 9 M 45 19 L 51 19 M 44 26 L 49 29" stroke="#dc2626" strokeWidth="2.4" strokeLinecap="round" />
    </>
  ),
  'suy-nhuoc': (
    <>
      <Small>
        <Brain mood="sleep" fill="#fbcfe8" />
      </Small>
      <Badge>{G.rain}</Badge>
    </>
  ),
  // Rối loạn phân ly: hai mặt nạ sân khấu.
  'phan-ly': (
    <>
      <g transform="rotate(12 44 30)">
        <Shape d="M29 12 C 38 8, 50 8, 58 12 C 60 27, 54 41, 43.5 43 C 33 41, 27 27, 29 12 Z" fill="#a5b4fc" edge="#3730a3" w={3} />
        <ellipse cx="38" cy="22" rx="3" ry="2" fill="#3730a3" />
        <ellipse cx="49" cy="22" rx="3" ry="2" fill="#3730a3" />
        <path d="M38 35 Q 43.5 30, 49 35" fill="none" stroke="#3730a3" strokeWidth="2.4" strokeLinecap="round" />
      </g>
      <g transform="rotate(-12 20 34)">
        <Shape d="M5 16 C 14 12, 26 12, 34 16 C 36 31, 30 45, 19.5 47 C 9 45, 3 31, 5 16 Z" fill="#fde68a" edge="#92400e" w={3} />
        <path d="M11 26 Q 14 23, 17 26 M 23 26 Q 26 23, 29 26" fill="none" stroke="#92400e" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M13 34 Q 19.5 41, 26 34" fill="#ffffff" stroke="#92400e" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        <ellipse cx="10" cy="31" rx="2.4" ry="1.4" fill="#f97316" opacity="0.4" />
        <ellipse cx="29" cy="31" rx="2.4" ry="1.4" fill="#f97316" opacity="0.4" />
      </g>
    </>
  ),

  // ======================= Chương 9: Cấp cứu =======================
  // Sốc phản vệ: bơm tiêm adrenalin.
  'phan-ve': (
    <>
      <g transform="rotate(-45 32 32)">
        <rect x="14" y="24" width="30" height="16" rx="3" fill="#e0f2fe" stroke="#0c4a6e" strokeWidth="3" />
        <rect x="27" y="27" width="15" height="10" rx="1.5" fill="#f87171" />
        <path d="M22 24 L 22 30 M 28 24 L 28 30 M 34 24 L 34 30" stroke="#0c4a6e" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M44 32 L 52 32" stroke="#0c4a6e" strokeWidth="5" strokeLinecap="round" />
        <path d="M52 32 L 62 32" stroke="#64748b" strokeWidth="2" strokeLinecap="round" />
        <path d="M14 32 L 5 32 M 5 25 L 5 39" stroke="#0c4a6e" strokeWidth="4" strokeLinecap="round" />
      </g>
      <path d="M50 6 l 1.8 3.8 l 3.8 1.8 l -3.8 1.8 l -1.8 3.8 l -1.8 -3.8 l -3.8 -1.8 l 3.8 -1.8 Z" fill="#facc15" stroke="#a16207" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M12 46 l 1.4 3 l 3 1.4 l -3 1.4 l -1.4 3 l -1.4 -3 l -3 -1.4 l 3 -1.4 Z" fill="#facc15" stroke="#a16207" strokeWidth="1.2" strokeLinejoin="round" />
    </>
  ),
  'truy-mach': (
    <>
      <Small>
        <Heart mood="sleep" fill="#fda4af" />
      </Small>
      <Badge>{G.arrowDown}</Badge>
    </>
  ),
  // Phù phổi cấp: phổi ngập nước (xanh).
  'phu-phoi': (
    <>
      <Lungs fill="#bae6fd" edge="#0369a1" left="sad" right="sad" />
      <g fill="#38bdf8" stroke="#0c4a6e" strokeWidth="1.6">
        <path d="M54 4 C 54 4, 50 9, 50 11 C 50 13, 52 14.5, 54 14.5 C 56 14.5, 58 13, 58 11 C 58 9, 54 4, 54 4 Z" />
        <path d="M10 4 C 10 4, 7 8, 7 9.6 C 7 11.2, 8.4 12.4, 10 12.4 C 11.6 12.4, 13 11.2, 13 9.6 C 13 8, 10 4, 10 4 Z" />
      </g>
    </>
  ),
  'ho-ra-mau': (
    <>
      <Small>
        <Lungs left="sad" right="sad" />
      </Small>
      <Badge>{G.blood}</Badge>
    </>
  ),
  // Điện giật: tia sét lớn.
  'dien-giat': (
    <>
      <Shape d="M38 2 L 10 36 L 28 36 L 20 62 L 54 22 L 35 22 Z" fill="#facc15" edge="#92400e" w={3.4} />
      <path d="M34 9 L 17 31" stroke="#ffffff" strokeOpacity="0.8" strokeWidth="2.6" strokeLinecap="round" />
      <Face x={33} y={30} s={0.6} mood="sick" blush="#92400e" />
    </>
  ),
  // Đuối nước: phao cứu sinh trên sóng.
  'duoi-nuoc': (
    <>
      <circle cx="32" cy="27" r="18" fill="none" stroke="#334155" strokeWidth="15" />
      <circle cx="32" cy="27" r="18" fill="none" stroke="#ffffff" strokeWidth="10" />
      <circle cx="32" cy="27" r="18" fill="none" stroke="#ef4444" strokeWidth="10" strokeDasharray="14.14 14.14" strokeDashoffset="7" />
      <Shape d="M2 48 C 10 42, 18 54, 26 48 C 34 42, 42 54, 50 48 C 56 44, 60 47, 62 48 L 62 62 L 2 62 Z" fill="#7dd3fc" edge="#0369a1" w={3} />
      <path d="M8 55 C 12 52, 16 57, 20 55 M 36 55 C 40 52, 44 57, 48 55" fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
    </>
  ),
  // Rắn độc cắn: chú rắn xanh có răng nanh.
  ran: (
    <>
      <Tube d="M8 56 C 18 60, 34 58, 40 50 C 46 42, 30 38, 22 34 C 12 29, 18 18, 30 18" w={9} fill="#86efac" edge="#166534" shine />
      <Shape d="M28 10 C 36 6, 48 8, 52 14 C 55 19, 50 25, 42 25 C 34 25, 28 22, 27 18 C 26 15, 26 12, 28 10 Z" fill="#86efac" edge="#166534" w={3} />
      <path d="M52 16 L 58 15 M 58 15 L 61 12 M 58 15 L 61 18" stroke="#dc2626" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M44 24 L 44 29 M 48 23.5 L 48 28" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
      <ellipse cx="38" cy="14" rx="1.9" ry="2.4" fill={INK} />
      <circle cx="38.6" cy="13.1" r="0.7" fill="#ffffff" />
      <ellipse cx="34" cy="19" rx="2.4" ry="1.4" fill="#166534" opacity="0.3" />
    </>
  ),

  // ======================= Chương 10: Ngộ độc =======================
  // Đại cương ngộ độc: đầu lâu dễ thương.
  'ngo-doc': (
    <>
      <Shape d="M32 5 C 17 5, 9 15, 9 28 C 9 36, 13 41, 19 43 L 19 52 Q 19 57, 24 57 L 40 57 Q 45 57, 45 52 L 45 43 C 51 41, 55 36, 55 28 C 55 15, 47 5, 32 5 Z" fill="#f1f5f9" edge="#334155" w={3.2} />
      <ellipse cx="22.5" cy="29" rx="6" ry="6.6" fill="#334155" />
      <ellipse cx="41.5" cy="29" rx="6" ry="6.6" fill="#334155" />
      <circle cx="24" cy="27.3" r="1.8" fill="#ffffff" />
      <circle cx="43" cy="27.3" r="1.8" fill="#ffffff" />
      <path d="M32 36 L 29.5 41 L 34.5 41 Z" fill="#334155" />
      <path d="M26 47 L 26 53 M 32 47 L 32 54 M 38 47 L 38 53" stroke="#334155" strokeWidth="2.2" strokeLinecap="round" />
      <ellipse cx="14.5" cy="38" rx="2.8" ry="1.6" fill="#f472b6" opacity="0.45" />
      <ellipse cx="49.5" cy="38" rx="2.8" ry="1.6" fill="#f472b6" opacity="0.45" />
      <Shine d="M15 21 C 16 15, 20 11, 25 10" w={2.8} />
    </>
  ),
  // Thuốc trừ sâu: bình xịt xanh lá + chiếc lá.
  'thuoc-tru-sau': (
    <>
      <Shape d="M16 26 L 40 26 L 42 58 Q 42 61, 39 61 L 17 61 Q 14 61, 14 58 Z" fill="#bbf7d0" edge="#166534" w={3} />
      <Shape d="M20 14 L 36 14 L 38 26 L 18 26 Z" fill="#4ade80" edge="#166534" w={3} />
      <Shape d="M36 14 L 46 14 L 46 19 L 36 19 Z" fill="#94a3b8" edge="#334155" w={2.6} />
      <path d="M39 20 L 41 32" stroke="#334155" strokeWidth="3" strokeLinecap="round" />
      <g fill="#86efac" stroke="#166534" strokeWidth="1.4">
        <circle cx="52" cy="12" r="1.8" />
        <circle cx="57" cy="17" r="1.6" />
        <circle cx="56" cy="8" r="1.4" />
        <circle cx="60" cy="12" r="1.2" />
      </g>
      <Shape d="M21 50 C 20 40, 28 36, 36 36 C 36 46, 30 51, 21 50 Z" fill="#22c55e" edge="#166534" w={2.4} />
      <path d="M22 49 C 26 44, 29 42, 33 39" stroke="#166534" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M9 34 L 13 38 M 13 34 L 9 38" stroke="#dc2626" strokeWidth="2.4" strokeLinecap="round" />
    </>
  ),
  // Thuốc ngủ: viên nang + vầng trăng.
  'thuoc-ngu': (
    <>
      <g transform="rotate(-35 28 38)">
        <path d="M14 30 L 28 30 L 28 46 L 14 46 C 9.6 46, 6 42.4, 6 38 C 6 33.6, 9.6 30, 14 30 Z" fill="#ffffff" stroke="#4c1d95" strokeWidth="3" />
        <path d="M28 30 L 42 30 C 46.4 30, 50 33.6, 50 38 C 50 42.4, 46.4 46, 42 46 L 28 46 Z" fill="#a78bfa" stroke="#4c1d95" strokeWidth="3" />
        <Shine d="M12 34 L 24 34" w={2.4} />
        <Face x={17.5} y={39.5} s={0.5} mood="sleep" />
      </g>
      <Shape d="M48 4 C 41 6, 38 14, 41 20 C 44 26, 52 28, 58 24 C 52 24, 47 20, 46 14 C 45.5 10, 46.3 7, 48 4 Z" fill="#fde68a" edge="#a16207" w={2.4} />
      <path d="M53 6 l 1 2.1 l 2.1 1 l -2.1 1 l -1 2.1 l -1 -2.1 l -2.1 -1 l 2.1 -1 Z" fill="#facc15" />
    </>
  ),
  // Ngộ độc rượu: chai rượu + ly có mặt chóng mặt.
  ruou: (
    <>
      <Shape d="M15 4 L 23 4 L 23 16 C 29 20, 30 24, 30 28 L 30 58 Q 30 61, 27 61 L 11 61 Q 8 61, 8 58 L 8 28 C 8 24, 9 20, 15 16 Z" fill="#86efac" edge="#166534" w={3} />
      <rect x="10.5" y="34" width="17" height="15" rx="2" fill="#fef3c7" stroke="#166534" strokeWidth="2" />
      <Face x={19} y={41} s={0.5} mood="sick" />
      <Shape d="M36 28 L 58 28 L 54.5 59 Q 54 61, 52 61 L 42 61 Q 40 61, 39.5 59 Z" fill="#fef9c3" edge="#92400e" w={3} />
      <path d="M37.3 38 L 56.7 38 L 54.5 59 Q 54 60, 52 60 L 42 60 Q 40 60, 39.5 59 Z" fill="#fbbf24" />
      <path d="M36.5 32 C 40 29, 44 33, 47 30 C 50 27, 54 32, 57.5 30" fill="none" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" />
      <Shine d="M41 43 L 42 54" w={2.2} />
    </>
  ),
  // Ngộ độc thức ăn: bát cơm + vi khuẩn.
  'thuc-an': (
    <>
      <Small>
        <Shape d="M9 30 C 11 19, 21 14, 32 14 C 43 14, 53 19, 55 30 Z" fill="#fffbeb" edge="#92400e" w={2.8} />
        <Shape d="M5 30 L 59 30 C 59 46, 47 57, 32 57 C 17 57, 5 46, 5 30 Z" fill="#7dd3fc" edge="#0c4a6e" w={3.2} />
        <path d="M12 38 C 18 42, 46 42, 52 38" fill="none" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M40 6 L 54 26 M 46 4 L 58 24" stroke="#a16207" strokeWidth="3" strokeLinecap="round" />
      </Small>
      <Badge>{G.bacteria}</Badge>
    </>
  ),

  // ======================= Icon giao diện =======================
  // Học tập: quyển sách mở.
  'hoc-tap': (
    <>
      <Shape d="M32 15 C 24 9, 13 9, 5 12 L 5 52 C 13 49, 24 49, 32 55 Z" fill="#99f6e4" edge="#134e4a" w={3.4} />
      <Shape d="M32 15 C 40 9, 51 9, 59 12 L 59 52 C 51 49, 40 49, 32 55 Z" fill="#5eead4" edge="#134e4a" w={3.4} />
      <path d="M11 19 C 16 16.5, 22 16.5, 26 18" fill="none" stroke="#ffffff" strokeWidth="3.2" strokeLinecap="round" />
      <Shape d="M44 10.5 L 52 10.5 L 52 30 L 48 26.5 L 44 30 Z" fill="#ef4444" edge="#7f1d1d" w={2.4} />
    </>
  ),
  // Tải về: tờ giấy + mũi tên xuống.
  'tai-ve': (
    <>
      <Page edge="#134e4a" fold="#99f6e4" lines="#5eead4" />
      <path d="M44 34 L 44 56 M 35 47 L 44 56 L 53 47" fill="none" stroke="#14532d" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M44 34 L 44 56 M 35 47 L 44 56 L 53 47" fill="none" stroke="#4ade80" strokeWidth="4.4" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  'tai-word': (
    <>
      <Page edge="#1e3a8a" fold="#bfdbfe" lines="#93c5fd" />
      <rect x="6" y="33" width="30" height="17" rx="4" fill="#2563eb" stroke="#1e3a8a" strokeWidth="2.6" />
      <text x="21" y="46.5" textAnchor="middle" fontFamily="Arial, Helvetica, sans-serif" fontWeight="800" fontSize="14" fill="#ffffff">W</text>
    </>
  ),
  // Tải toàn bộ (ZIP): hộp tài liệu có khoá kéo.
  'tai-zip': (
    <>
      <Shape d="M6 18 L 22 18 L 27 12 L 52 12 Q 58 12, 58 18 L 58 54 Q 58 59, 53 59 L 11 59 Q 6 59, 6 54 Z" fill="#fde68a" edge="#92400e" w={3.2} />
      <Shape d="M6 24 L 58 24 L 58 54 Q 58 59, 53 59 L 11 59 Q 6 59, 6 54 Z" fill="#fcd34d" edge="#92400e" w={3.2} />
      <path d="M32 24 L 32 57" stroke="#92400e" strokeWidth="5" />
      <path d="M32 24 L 32 57" stroke="#ffffff" strokeWidth="2" strokeDasharray="2.4 2.4" />
      <rect x="27.5" y="33" width="9" height="12" rx="2.5" fill="#94a3b8" stroke="#334155" strokeWidth="2.4" />
      <circle cx="32" cy="41" r="1.6" fill="#334155" />
      <path d="M11 30 L 22 30" stroke="#ffffff" strokeOpacity="0.8" strokeWidth="2.6" strokeLinecap="round" />
    </>
  ),
  // Tóm tắt 1 phút: đồng hồ bấm giờ có số 1.
  'tom-tat': (
    <>
      <rect x="27" y="4" width="10" height="7" rx="2" fill="#f59e0b" stroke="#92400e" strokeWidth="2.6" />
      <path d="M46 13 L 50 9" stroke="#92400e" strokeWidth="4" strokeLinecap="round" />
      <circle cx="32" cy="36" r="23" fill="#fef3c7" stroke="#92400e" strokeWidth="3.4" />
      <path d="M32 16 A 20 20 0 0 1 52 36 L 32 36 Z" fill="#fcd34d" opacity="0.85" />
      <circle cx="32" cy="36" r="23" fill="none" stroke="#92400e" strokeWidth="3.4" />
      <path d="M27 28 L 33 24 L 33 47" fill="none" stroke="#0f766e" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M27 47 L 39 47" stroke="#0f766e" strokeWidth="5" strokeLinecap="round" />
    </>
  ),
  // Đã sửa: tờ giấy + bút chì (tím).
  'da-sua': (
    <>
      <Shape d="M12 6 L 44 6 Q 48 6, 48 10 L 48 56 Q 48 60, 44 60 L 12 60 Q 8 60, 8 56 L 8 10 Q 8 6, 12 6 Z" fill="#ffffff" edge="#5b21b6" w={3.2} />
      <path d="M15 18 L 38 18 M 15 27 L 34 27 M 15 36 L 26 36" stroke="#c4b5fd" strokeWidth="3.4" strokeLinecap="round" />
      <path d="M15 27 L 34 27" stroke="#a78bfa" strokeWidth="3.4" strokeLinecap="round" />
      <path d="M13.5 23.5 L 35.5 30.5" stroke="#dc2626" strokeWidth="2.4" strokeLinecap="round" />
      <Pencil x={42} y={42} rot={125} s={1} />
    </>
  ),
  // Cập nhật hiện nay: hai mũi tên vòng + ngôi sao.
  'cap-nhat': (
    <>
      {['M14 26 A 19 19 0 0 1 48 20', 'M50 38 A 19 19 0 0 1 16 44'].map((d) => (
        <g key={d}>
          <path d={d} fill="none" stroke="#0c4a6e" strokeWidth="8.5" strokeLinecap="round" />
          <path d={d} fill="none" stroke="#38bdf8" strokeWidth="4.2" strokeLinecap="round" />
        </g>
      ))}
      <Shape d="M43 10 L 57 16 L 46 27 Z" fill="#38bdf8" edge="#0c4a6e" w={2.6} />
      <Shape d="M21 54 L 7 48 L 18 37 Z" fill="#38bdf8" edge="#0c4a6e" w={2.6} />
      <path d="M32 23.5 l 2.6 5.3 l 5.8 0.8 l -4.2 4.1 l 1 5.8 l -5.2 -2.7 l -5.2 2.7 l 1 -5.8 l -4.2 -4.1 l 5.8 -0.8 Z" fill="#facc15" stroke="#a16207" strokeWidth="1.8" strokeLinejoin="round" />
    </>
  ),
  // Trang chủ: ngôi nhà.
  nha: (
    <>
      <Shape d="M10 30 L 32 10 L 54 30 L 54 56 Q 54 59, 51 59 L 13 59 Q 10 59, 10 56 Z" fill="#fef3c7" edge="#134e4a" w={3.2} />
      <Shape d="M4 32 L 32 7 L 60 32" fill="none" edge="#134e4a" w={7} />
      <path d="M4 32 L 32 7 L 60 32" fill="none" stroke="#2dd4bf" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <Shape d="M26 59 L 26 43 Q 26 40, 29 40 L 35 40 Q 38 40, 38 43 L 38 59" fill="#5eead4" edge="#134e4a" w={3} />
      <Shape d="M26.5 25 L 29.5 22 C 31 20.5, 33 20.5, 34.5 22 L 37.5 25 L 32 30.5 Z" fill="#fb7185" edge="#9f1239" w={2} />
    </>
  ),
  // Ảnh không tải được.
  'anh-loi': (
    <>
      <rect x="6" y="10" width="52" height="44" rx="8" fill="#f1f5f9" stroke="#64748b" strokeWidth="3" />
      <path d="M10 48 L 24 32 L 34 42 L 41 35 L 54 48" fill="#cbd5e1" stroke="#64748b" strokeWidth="2.6" strokeLinejoin="round" />
      <circle cx="42" cy="22" r="5" fill="#fde68a" stroke="#a16207" strokeWidth="2" />
      <path d="M30 8 L 26 20 L 34 26 L 28 38" fill="none" stroke="#ffffff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M30 8 L 26 20 L 34 26 L 28 38" fill="none" stroke="#64748b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  // Giao diện sáng.
  'mat-troi': (
    <>
      <g stroke="#b45309" strokeWidth="4" strokeLinecap="round">
        {Array.from({ length: 8 }, (_, i) => {
          const a = (i / 8) * Math.PI * 2
          return <line key={i} x1={32 + Math.cos(a) * 21} y1={32 + Math.sin(a) * 21} x2={32 + Math.cos(a) * 28} y2={32 + Math.sin(a) * 28} />
        })}
      </g>
      <circle cx="32" cy="32" r="14" fill="#fbbf24" stroke="#b45309" strokeWidth="3" />
      <path d="M24 28 A 9 9 0 0 1 30 22.5" fill="none" stroke="#fef3c7" strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  // Giao diện tối.
  'mat-trang': (
    <>
      <Shape d="M40 6 C 24 8, 12 21, 13 36 C 14 51, 28 60, 42 57 C 49 55.5, 54 51, 57 45 C 44 49, 30 41, 30 27 C 30 18, 34 10, 40 6 Z" fill="#fde68a" edge="#a16207" />
      <circle cx="24" cy="38" r="3" fill="#fbbf24" />
      <circle cx="33" cy="49" r="2.2" fill="#fbbf24" />
      <path d="M50 14 l 1.6 3.4 l 3.4 1.6 l -3.4 1.6 l -1.6 3.4 l -1.6 -3.4 l -3.4 -1.6 l 3.4 -1.6 Z" fill="#facc15" stroke="#a16207" strokeWidth="1.4" strokeLinejoin="round" />
    </>
  ),
  // Tìm kiếm: kính lúp.
  'tim-kiem': (
    <>
      <path d="M38 38 L 56 56" stroke="#334155" strokeWidth="10" strokeLinecap="round" />
      <path d="M38 38 L 56 56" stroke="#94a3b8" strokeWidth="5" strokeLinecap="round" />
      <circle cx="26" cy="26" r="18" fill="#ccfbf1" stroke="#134e4a" strokeWidth="4" />
      <path d="M16 22 A 11 11 0 0 1 24 14.5" fill="none" stroke="#ffffff" strokeWidth="3.4" strokeLinecap="round" />
    </>
  ),
  // Ý chính: đinh ghim.
  ghim: (
    <>
      <path d="M26 40 L 10 56" stroke="#475569" strokeWidth="4" strokeLinecap="round" />
      <g transform="rotate(45 34 30)">
        <Shape d="M25 6 L 43 6 L 40 12 L 40 28 C 46 31, 48 35, 48 38 L 20 38 C 20 35, 22 31, 28 28 L 28 12 Z" fill="#ef4444" edge="#7f1d1d" />
        <path d="M31.5 12 L 31.5 27" stroke="#fecaca" strokeWidth="2.6" strokeLinecap="round" />
      </g>
    </>
  ),
  // Mẹo ghi nhớ: bộ não.
  nao: (
    <>
      <Shape d="M32 9 C 26 4, 16 6, 15 14 C 7 15, 4 24, 9 30 C 4 36, 7 46, 15 47 C 17 55, 27 58, 32 52 C 37 58, 47 55, 49 47 C 57 46, 60 36, 55 30 C 60 24, 57 15, 49 14 C 48 6, 38 4, 32 9 Z" fill="#f9a8d4" edge="#9d174d" />
      <g fill="none" stroke="#9d174d" strokeWidth="2.4" strokeLinecap="round">
        <path d="M32 10 L 32 51" />
        <path d="M16 22 C 21 21, 24 25, 23 29 M 13 36 C 18 34, 22 37, 23 41" />
        <path d="M48 22 C 43 21, 40 25, 41 29 M 51 36 C 46 34, 42 37, 41 41" />
      </g>
    </>
  ),
  // Dễ nhầm / cảnh báo.
  'canh-bao': (
    <>
      <Shape d="M32 5 C 34 5, 35.5 6, 36.5 8 L 60 52 C 61.6 55, 59.6 58, 56.4 58 L 7.6 58 C 4.4 58, 2.4 55, 4 52 L 27.5 8 C 28.5 6, 30 5, 32 5 Z" fill="#facc15" edge="#92400e" />
      <path d="M32 22 L 32 39" stroke="#451a03" strokeWidth="6" strokeLinecap="round" />
      <circle cx="32" cy="48.5" r="3.6" fill="#451a03" />
    </>
  ),
  // Ghi chú.
  'thong-tin': (
    <>
      <circle cx="32" cy="32" r="26" fill="#5eead4" stroke="#134e4a" strokeWidth="3.4" />
      <circle cx="32" cy="19" r="4" fill="#ffffff" />
      <path d="M32 29 L 32 47" stroke="#ffffff" strokeWidth="7" strokeLinecap="round" />
    </>
  ),
  // Sơ đồ các bước.
  'chu-trinh': (
    <>
      {['M14 26 A 19 19 0 0 1 48 20', 'M50 38 A 19 19 0 0 1 16 44'].map((d) => (
        <g key={d}>
          <path d={d} fill="none" stroke="#134e4a" strokeWidth="8.5" strokeLinecap="round" />
          <path d={d} fill="none" stroke="#2dd4bf" strokeWidth="4.2" strokeLinecap="round" />
        </g>
      ))}
      <Shape d="M43 10 L 57 16 L 46 27 Z" fill="#2dd4bf" edge="#134e4a" w={2.6} />
      <Shape d="M21 54 L 7 48 L 18 37 Z" fill="#2dd4bf" edge="#134e4a" w={2.6} />
    </>
  ),
  // Trắc nghiệm / kiểm tra: bìa kẹp giấy có dấu tích.
  'kiem-tra': (
    <>
      <Shape d="M13 9 L 51 9 Q 56 9, 56 14 L 56 56 Q 56 61, 51 61 L 13 61 Q 8 61, 8 56 L 8 14 Q 8 9, 13 9 Z" fill="#fde68a" edge="#92400e" w={3.4} />
      <Shape d="M23 4 L 41 4 Q 43 4, 43 6 L 43 14 L 21 14 L 21 6 Q 21 4, 23 4 Z" fill="#94a3b8" edge="#334155" w={3} />
      <path d="M19 37 L 28 46 L 46 26" fill="none" stroke="#14532d" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M19 37 L 28 46 L 46 26" fill="none" stroke="#4ade80" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  // Ôn tuần tự: chồng thẻ câu hỏi, lật lần lượt.
  'on-tuan-tu': (
    <>
      <Shape d="M16 6 L 50 6 Q 54 6, 54 10 L 54 40 Q 54 44, 50 44 L 16 44 Q 12 44, 12 40 L 12 10 Q 12 6, 16 6 Z" fill="#bfdbfe" edge="#1e3a8a" w={2.6} />
      <Shape d="M10 14 L 44 14 Q 48 14, 48 18 L 48 50 Q 48 54, 44 54 L 10 54 Q 6 54, 6 50 L 6 18 Q 6 14, 10 14 Z" fill="#ffffff" edge="#1e3a8a" />
      <path d="M20 27 C 20 21, 34 21, 34 27 C 34 32, 27 32, 27 37" fill="none" stroke="#2563eb" strokeWidth="3.2" strokeLinecap="round" />
      <circle cx="27" cy="44" r="2.2" fill="#2563eb" />
      <path d="M36 54 L 55 54 M 49.5 48.5 L 55 54 L 49.5 59.5" fill="none" stroke="#14532d" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M36 54 L 55 54 M 49.5 48.5 L 55 54 L 49.5 59.5" fill="none" stroke="#4ade80" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  // Ôn câu sai: mũi tên quay lại quanh dấu ✕.
  'on-cau-sai': (
    <>
      <path d="M44.9 16.7 A 20 20 0 1 0 50.8 38.8" fill="none" stroke="#1e3a8a" strokeWidth="8" strokeLinecap="round" />
      <path d="M44.9 16.7 A 20 20 0 1 0 50.8 38.8" fill="none" stroke="#60a5fa" strokeWidth="3.8" strokeLinecap="round" />
      <Shape d="M53.5 31 L 57.5 45 L 44.5 41 Z" fill="#60a5fa" edge="#1e3a8a" w={2.6} />
      <circle cx="32" cy="32" r="11" fill="#fecaca" stroke="#991b1b" strokeWidth="2.8" />
      <path d="M27.5 27.5 L 36.5 36.5 M 36.5 27.5 L 27.5 36.5" stroke="#dc2626" strokeWidth="3.2" strokeLinecap="round" />
    </>
  ),
  // Chúc mừng: pháo giấy.
  'chuc-mung': (
    <>
      <Shape d="M6 58 L 20 22 L 42 44 Z" fill="#facc15" edge="#854d0e" />
      <path d="M11.5 44 L 26 52 M 15.5 33.5 L 34 48" stroke="#ef4444" strokeWidth="3.2" strokeLinecap="round" />
      <Shape d="M20 22 C 26 19, 40 33, 42 44 C 36 44, 22 30, 20 22 Z" fill="#fde68a" edge="#854d0e" w={2.6} />
      <g strokeLinecap="round" strokeWidth="3.4" fill="none">
        <path d="M30 14 C 32 9, 28 6, 31 2" stroke="#3b82f6" />
        <path d="M46 26 C 51 24, 54 28, 59 26" stroke="#ec4899" />
        <path d="M40 16 L 46 8" stroke="#22c55e" />
      </g>
      <circle cx="52" cy="14" r="3" fill="#a855f7" />
      <circle cx="56" cy="40" r="2.6" fill="#f97316" />
      <circle cx="22" cy="8" r="2.4" fill="#22c55e" />
      <Shape d="M47 46 l 2 4 l 4.4 0.6 l -3.2 3 l 0.8 4.4 l -4 -2.1 l -4 2.1 l 0.8 -4.4 l -3.2 -3 l 4.4 -0.6 Z" fill="#3b82f6" edge="#1e3a8a" w={1.8} />
    </>
  ),
  // Giải thích: bóng đèn.
  'y-tuong': (
    <>
      <g stroke="#b45309" strokeWidth="3.2" strokeLinecap="round">
        <line x1="32" y1="2.5" x2="32" y2="7.5" />
        <line x1="10" y1="12" x2="13.6" y2="15.6" />
        <line x1="54" y1="12" x2="50.4" y2="15.6" />
        <line x1="3.5" y1="31" x2="8.5" y2="31" />
        <line x1="60.5" y1="31" x2="55.5" y2="31" />
      </g>
      <Shape d="M32 11 C 20 11, 13 21, 15 31 C 16.5 38, 22 41, 23 47 L 41 47 C 42 41, 47.5 38, 49 31 C 51 21, 44 11, 32 11 Z" fill="#fde047" edge="#a16207" />
      <path d="M22 26 C 22 21, 26 18, 30 17.5" fill="none" stroke="#ffffff" strokeOpacity="0.8" strokeWidth="3" strokeLinecap="round" />
      <path d="M27 47 L 27 38 C 27 34, 37 34, 37 38 L 37 47" fill="none" stroke="#a16207" strokeWidth="2.2" />
      <Shape d="M22.5 47 L 41.5 47 L 41.5 53 Q 41.5 56, 38.5 56 L 25.5 56 Q 22.5 56, 22.5 53 Z" fill="#94a3b8" edge="#334155" w={2.6} />
      <path d="M27 60 L 37 60" stroke="#334155" strokeWidth="3.4" strokeLinecap="round" />
    </>
  ),
  // Trộn câu hỏi.
  tron: (
    <>
      {['M6 18 L 18 18 C 30 18, 34 46, 46 46 L 54 46', 'M6 46 L 18 46 C 30 46, 34 18, 46 18 L 54 18'].map((d) => (
        <g key={d}>
          <path d={d} fill="none" stroke="#1e3a8a" strokeWidth="8.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d={d} fill="none" stroke="#60a5fa" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ))}
      <Shape d="M50 9 L 61 18 L 50 27 Z" fill="#60a5fa" edge="#1e3a8a" w={2.6} />
      <Shape d="M50 37 L 61 46 L 50 55 Z" fill="#60a5fa" edge="#1e3a8a" w={2.6} />
    </>
  ),

  // ======================= Chủ đề trắc nghiệm =======================
  // Lipid: giọt mỡ vàng.
  'giot-mo': <Drop fill="#fcd34d" edge="#92400e" />,
  // Nước, điện giải: giọt nước xanh.
  'giot-nuoc': <Drop fill="#7dd3fc" edge="#0c4a6e" />,
  // Viêm: ngọn lửa.
  'ngon-lua': (
    <>
      <Shape d="M33 3 C 45 14, 54 24, 54 39 C 54 53, 44 61, 32 61 C 20 61, 10 53, 10 40 C 10 29, 17 25, 20 14 C 24 18, 27 21, 28 26 C 33 21, 35 12, 33 3 Z" fill="#fb923c" edge="#9a3412" w={3.2} />
      <Shape d="M32 31 C 39 36, 43 41, 43 47 C 43 54, 38 58, 32 58 C 26 58, 21 54, 21 47 C 21 41, 28 38, 32 31 Z" fill="#fde047" edge="#ea580c" w={2} />
      <Face x={32} y={47} s={0.85} mood="sad" />
    </>
  ),
  // Kiềm toan: cân thăng bằng, một bên acid (đỏ), một bên base (xanh).
  'can-kiem-toan': (
    <>
      <path d="M32 9 L 32 54" stroke="#1e3a8a" strokeWidth="5" strokeLinecap="round" />
      <path d="M10 17 L 54 17" stroke="#1e3a8a" strokeWidth="5" strokeLinecap="round" />
      <path d="M13 18 L 6 37 M 13 18 L 20 37 M 51 18 L 44 37 M 51 18 L 58 37" stroke="#1e3a8a" strokeWidth="2.2" strokeLinecap="round" />
      <Shape d="M2.5 37 L 23.5 37 C 23.5 45, 19 48, 13 48 C 7 48, 2.5 45, 2.5 37 Z" fill="#fca5a5" edge="#991b1b" w={2.6} />
      <Shape d="M40.5 37 L 61.5 37 C 61.5 45, 57 48, 51 48 C 45 48, 40.5 45, 40.5 37 Z" fill="#93c5fd" edge="#1e3a8a" w={2.6} />
      <circle cx="32" cy="9" r="4.6" fill="#facc15" stroke="#92400e" strokeWidth="2.4" />
      <Shape d="M20 60 C 20 54, 26 53, 32 53 C 38 53, 44 54, 44 60 Z" fill="#93c5fd" edge="#1e3a8a" w={2.6} />
    </>
  ),
}

export const ICON_NAMES = Object.keys(ICONS)

/**
 * Icon: "svg:<tên>" → hình vẽ trong ICONS, còn lại hiển thị nguyên chuỗi (emoji).
 * Kích thước theo cỡ chữ (1em) nên đặt thẳng vào chỗ trước đây là emoji.
 */
export default function LessonIcon({ icon, className }) {
  if (typeof icon === 'string' && icon.startsWith('svg:')) {
    const art = ICONS[icon.slice(4)]
    if (art) {
      return (
        <svg viewBox="0 0 64 64" width="1.45em" height="1.45em" aria-hidden className={cx('inline-block flex-shrink-0 align-[-0.35em]', className)}>
          {art}
        </svg>
      )
    }
  }
  return <span className={className}>{icon}</span>
}
