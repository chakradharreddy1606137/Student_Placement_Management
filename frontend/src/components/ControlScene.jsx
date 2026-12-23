const LINES = ['M120 200H620L720 300H1480', 'M120 300H420L520 400H1000L1100 300', 'M120 460H760L860 400', 'M720 300L820 200H1480', 'M1000 400L1060 460H1480']
const SIGNALS = [[240, 200, 'go'], [470, 200, 'go'], [300, 300, 'wait'], [640, 400, 'go'], [260, 460, 'stop'], [560, 460, 'wait'], [900, 300, 'go'], [1000, 200, 'go'], [1240, 200, 'wait'], [1240, 300, 'go'], [1200, 460, 'go'], [1380, 460, 'stop']]
const COLOURS = { go: '#3ddc84', wait: '#ffb13d', stop: '#ff6b5e' }

/** The wall panel that shows every track and signal, with trains moving along it. */
function TrackPanel() {
  return (
    <>
      {LINES.map((d) => <path key={d} d={d} fill="none" stroke="#2a6152" strokeWidth="10" strokeLinejoin="round" />)}
      {LINES.map((d, i) => (
        <path key={d} className="scene-pulse" d={d} fill="none" stroke="#8ff0c8" strokeWidth="10" strokeLinejoin="round" pathLength="100" strokeDasharray="6 94" style={{ animationDelay: `${i * -2.7}s` }} />
      ))}
      {SIGNALS.map(([x, y, state]) => (
        <g key={`${x}-${y}`}>
          <circle cx={x} cy={y} r="17" fill="#07130f" stroke="#4c8f7b" strokeWidth="4" />
          <circle cx={x} cy={y} r="9" fill={COLOURS[state]} />
        </g>
      ))}
    </>
  )
}

/** The signal control room, behind the login of the placement office. */
export default function ControlScene() {
  return (
    <svg className="station-scene" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <rect width="1600" height="900" fill="#07130f" />
      <rect x="50" y="110" width="1500" height="430" rx="14" fill="#0c211b" stroke="#2a6152" strokeWidth="6" />
      <TrackPanel />
      <path d="M0 640H1600V900H0Z" fill="#10241e" />
      <path d="M0 640H1600" stroke="#3b7a67" strokeWidth="8" />
      {[90, 330, 1070, 1310].map((x, i) => (
        <g key={x} transform={`translate(${x} 0)`}>
          <rect y="560" width="200" height="126" rx="8" fill="#050d0a" stroke="#4c8f7b" strokeWidth="6" />
          <path d={i % 2 ? 'M18 660V630M48 660V604M78 660V618M108 660V590M138 660V610M168 660V584' : 'M16 650L52 620L88 636L124 600L160 612L184 582'} fill="none" stroke="#3ddc84" strokeWidth={i % 2 ? 14 : 6} />
          <rect x="82" y="686" width="36" height="26" fill="#3b7a67" />
          {[0, 1, 2, 3, 4, 5, 6].map((k) => <circle key={k} cx={20 + k * 27} cy="744" r="8" fill={Object.values(COLOURS)[(k + i) % 3]} />)}
        </g>
      ))}
      {[190, 1410].map((x) => (
        <g key={x} transform={`translate(${x} 0)`} fill="#030806">
          <path d="M-105 900V800Q-105 728 0 728T105 800V900Z" />
          <circle cy="680" r="48" />
          <path d="M-50 676A50 50 0 0 1 50 676" fill="none" stroke="#ffb13d" strokeWidth="9" />
        </g>
      ))}
    </svg>
  )
}

export function ControlHero() {
  return (
    <svg className="hero-scene" viewBox="100 150 1400 360" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
      <TrackPanel />
    </svg>
  )
}
