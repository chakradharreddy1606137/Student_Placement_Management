// A station at night, drawn in code. Fixed lists instead of random numbers, so it looks the same on every visit.
const STARS = [[90, 210], [210, 260], [330, 190], [455, 275], [540, 215], [700, 250], [860, 200], [1010, 270], [1130, 205], [1290, 265], [1490, 280], [1550, 200]]
const TOWERS = [[0, 90, 130], [95, 70, 190], [170, 110, 110], [290, 60, 220], [355, 120, 150], [480, 80, 90], [565, 100, 180], [670, 70, 120], [745, 130, 200], [880, 60, 100], [945, 110, 170], [1060, 80, 230], [1145, 120, 120], [1270, 70, 180], [1345, 110, 140], [1460, 60, 210], [1525, 90, 120]]
const COACHES = [0, 1, 2, 3, 4]
const PEOPLE = [[118, 1.05, '#3b82a8'], [186, 0.95, '#b45353'], [420, 1, '#5b7a4a'], [1205, 1, '#8b6fb0'], [1405, 1.05, '#b0793b'], [1478, 0.92, '#4a7f86']]

function City() {
  return (
    <>
      {TOWERS.map(([x, w, h]) => (
        <g key={x}>
          <rect x={x} y={560 - h} width={w} height={h + 60} fill="#131d3a" />
          {[0, 1, 2].map((row) => (
            <path key={row} d={`M${x + 14} ${580 - h + row * 28}H${x + w - 14}`} stroke="#ffd66b" strokeOpacity="0.55" strokeWidth="6" strokeDasharray={row % 2 ? '8 22' : '8 14'} />
          ))}
        </g>
      ))}
    </>
  )
}

/** Pulls in from the right once and stops. */
function Train() {
  return (
    <g className="scene-train">
      {COACHES.map((i) => (
        <g key={i} transform={`translate(${i * 430 - 200} 0)`}>
          <rect y="470" width="420" height="220" rx="14" fill="#1f5fa8" />
          <rect y="470" width="420" height="26" rx="13" fill="#174a85" />
          <rect y="622" width="420" height="16" fill="#ffcc1a" />
          {[20, 280].map((x) => (
            <g key={x}>
              <rect x={x} y="522" width="56" height="62" rx="6" fill="#ffe9a8" />
              <rect x={x + 64} y="522" width="56" height="62" rx="6" fill="#ffe9a8" />
            </g>
          ))}
          <rect x="164" y="512" width="92" height="178" rx="6" fill="#174a85" />
          <rect x="172" y="522" width="34" height="78" rx="4" fill="#ffe9a8" />
          <rect x="214" y="522" width="34" height="78" rx="4" fill="#ffe9a8" />
          <rect x="420" y="560" width="10" height="100" fill="#14130f" />
          {[70, 130, 290, 350].map((x) => <circle key={x} cx={x} cy="702" r="22" fill="#14130f" stroke="#64748b" strokeWidth="5" />)}
        </g>
      ))}
    </g>
  )
}

/** Students with their bags. */
function People({ at, y = 846 }) {
  return (
    <>
      {at.map(([x, size, shirt]) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${size})`}>
          <ellipse cy="2" rx="34" ry="7" fill="#1b2136" fillOpacity="0.6" />
          <path d="M-10 0V-62M10 0V-62" stroke="#141b30" strokeWidth="15" strokeLinecap="round" />
          <rect x="-22" y="-134" width="44" height="80" rx="16" fill={shirt} />
          <rect x="-34" y="-126" width="22" height="54" rx="9" fill="#ffcc1a" />
          <circle cy="-154" r="18" fill="#a9714b" />
          <path d="M-19 -154A19 19 0 0 1 19 -158Q4 -166 -10 -160Z" fill="#14130f" />
        </g>
      ))}
    </>
  )
}

function Clock() {
  const now = new Date()
  const minutes = now.getMinutes() * 6
  const hours = (now.getHours() % 12) * 30 + now.getMinutes() / 2
  return (
    <g transform="translate(400 215)">
      <path d="M0 -90V-46" stroke="#475569" strokeWidth="8" />
      <circle r="48" fill="#14130f" />
      <circle r="40" fill="#f7efd9" />
      {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((a) => (
        <path key={a} d="M0 -36V-30" stroke="#14130f" strokeWidth="3" transform={`rotate(${a})`} />
      ))}
      <path d="M0 6V-20" stroke="#14130f" strokeWidth="6" strokeLinecap="round" transform={`rotate(${hours})`} />
      <path d="M0 8V-30" stroke="#14130f" strokeWidth="4" strokeLinecap="round" transform={`rotate(${minutes})`} />
    </g>
  )
}

/** Decoration behind the login ticket: the train pulls in once and stops. The clock shows the real time. */
export default function StationScene({ platform }) {
  return (
    <svg className="station-scene" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <linearGradient id="night" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0b1226" />
          <stop offset="0.7" stopColor="#24386b" />
          <stop offset="1" stopColor="#4a4a78" />
        </linearGradient>
        <linearGradient id="lamp" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe08a" stopOpacity="0.2" />
          <stop offset="1" stopColor="#ffe08a" stopOpacity="0" />
        </linearGradient>
      </defs>

      <rect width="1600" height="900" fill="url(#night)" />
      {STARS.map(([x, y]) => <circle key={x} cx={x} cy={y} r="2" fill="#e2e8f0" />)}
      <circle cx="1370" cy="225" r="34" fill="#f7efd9" />
      <City />

      {/* Track */}
      <rect y="600" width="1600" height="160" fill="#1b2136" />

      <Train />

      {/* Platform with the yellow safety line */}
      <rect y="728" width="1600" height="172" fill="#39435c" />
      <rect y="728" width="1600" height="12" fill="#5a6684" />
      <path d="M0 762H1600" stroke="#ffcc1a" strokeWidth="16" strokeDasharray="38 6" />
      <path d="M0 820H1600M200 776L120 900M500 776L460 900M800 776V900M1100 776L1140 900M1400 776L1480 900" stroke="#2f384f" strokeWidth="3" />

      {/* Roof, posts and lamps */}
      <path d="M0 0H1600V92L1560 116H40L0 92Z" fill="#101728" />
      <path d="M40 116H1560" stroke="#ffcc1a" strokeWidth="6" />
      {[270, 1320].map((x) => (
        <g key={x}>
          <path d={`M${x} 116V800`} stroke="#101728" strokeWidth="22" />
          <path d={`M${x - 74} 116Q${x} 130 ${x} 210Q${x} 130 ${x + 74} 116`} fill="#101728" />
          <rect x={x - 24} y="792" width="48" height="16" rx="4" fill="#101728" />
        </g>
      ))}
      {[150, 800, 1450].map((x) => (
        <g key={x}>
          <path d={`M${x - 34} 150L${x - 190} 860H${x + 190}L${x + 34} 150Z`} fill="url(#lamp)" />
          <rect x={x - 40} y="126" width="80" height="24" rx="8" fill="#ffe08a" />
        </g>
      ))}

      <Clock />

      {/* Hanging signs */}
      <g>
        <path d="M60 119V190M230 119V190" stroke="#475569" strokeWidth="6" />
        <rect x="36" y="190" width="218" height="74" rx="8" fill="#ffcc1a" />
        <rect x="48" y="200" width="54" height="54" rx="6" fill="#14130f" />
        <text x="75" y="243" className="scene-sign" fontSize="44" fill="#ffcc1a" textAnchor="middle">{platform}</text>
        <text x="118" y="239" className="scene-sign" fontSize="34" fill="#14130f">PLATFORM</text>
      </g>
      <g>
        <path d="M1130 119V190M1280 119V190" stroke="#475569" strokeWidth="6" />
        <rect x="1096" y="190" width="206" height="132" rx="8" fill="#0a0c10" stroke="#475569" strokeWidth="4" />
        {[['Developer', 'CNF', '#4ade80'], ['Analyst', 'RAC', '#ffcc1a'], ['Engineer', 'WL 2', '#fb9a5b']].map(([job, code, colour], i) => (
          <g key={job} className="scene-sign" fontSize="25">
            <text x="1112" y={226 + i * 36} fill="#e2e8f0">{job}</text>
            <text x="1286" y={226 + i * 36} fill={colour} textAnchor="end">{code}</text>
          </g>
        ))}
      </g>

      <People at={PEOPLE} />
    </svg>
  )
}

const HERO_PEOPLE = [[150, 1, '#3b82a8'], [225, 0.92, '#b45353'], [1010, 1, '#5b7a4a'], [1780, 1.05, '#8b6fb0'], [1860, 0.95, '#b0793b'], [2560, 1, '#4a7f86'], [2960, 1, '#3b82a8'], [3040, 0.92, '#b45353']]

/** The same station from further away, behind a page title. The left side stays calm, because the title is there. */
export function HeroScene() {
  return (
    <svg className="hero-scene" viewBox="0 0 1600 420" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <linearGradient id="hero-night" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0b1226" />
          <stop offset="0.65" stopColor="#1f3261" />
          <stop offset="1" stopColor="#4a4a78" />
        </linearGradient>
      </defs>
      <rect width="1600" height="420" fill="url(#hero-night)" />
      {STARS.map(([x, y]) => <circle key={x} cx={x} cy={y - 170} r="1.6" fill="#e2e8f0" />)}
      <circle cx="1420" cy="85" r="30" fill="#f7efd9" />
      <g transform="translate(0 66) scale(0.4)" opacity="0.8"><City /></g>
      <g transform="translate(640 66) scale(0.4)" opacity="0.8"><City /></g>
      <g transform="translate(1280 66) scale(0.4)" opacity="0.8"><City /></g>
      <rect y="300" width="1600" height="100" fill="#1b2136" />
      <g transform="translate(0 38) scale(0.48)">
        <Train />
        <g transform="translate(2150 0)"><Train /></g>
      </g>
      <rect y="386" width="1600" height="34" fill="#39435c" />
      <path d="M0 394H1600" stroke="#ffcc1a" strokeWidth="7" strokeDasharray="19 3" />
      <g transform="scale(0.5)"><People at={HERO_PEOPLE} y={826} /></g>
    </svg>
  )
}

/** Rails down the empty sides of a wide screen, with a train that keeps up as you scroll. */
export function SideTracks() {
  return (
    <div className="side-tracks" aria-hidden="true">
      <span className="side-track" />
      <span className="side-track is-right">
        <svg className="side-train" viewBox="0 0 44 176">
          <rect x="2" y="0" width="40" height="84" rx="8" fill="#1f5fa8" />
          <rect x="2" y="90" width="40" height="84" rx="8" fill="#1f5fa8" />
          <path d="M22 6V78M22 96V160" stroke="#174a85" strokeWidth="14" strokeDasharray="16 8" />
          <path d="M6 4V80M38 4V80M6 94V166M38 94V166" stroke="#ffcc1a" strokeWidth="3" />
          <path d="M10 164H34" stroke="#ffe9a8" strokeWidth="8" strokeLinecap="round" />
        </svg>
      </span>
    </div>
  )
}
