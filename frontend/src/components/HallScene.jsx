import { People } from './StationScene'

const WINDOWS = [100, 400, 700, 1000, 1300]
const CLERKS = ['#2f6f73', '#8a5a2b', '#4b5f96', '#6b4a7d', '#3f6b45']
const QUEUE = [[205, 1, '#3b82a8'], [330, 0.94, '#5b7a4a'], [505, 1.02, '#8b6fb0'], [812, 0.96, '#b0793b'], [940, 1, '#4a7f86'], [1395, 1.02, '#b45353']]

/** Ticket counters with a clerk behind every window and students waiting in front. */
function Counters() {
  return (
    <>
      <rect y="350" width="1600" height="380" fill="#7a1f2b" />
      <rect y="350" width="1600" height="56" fill="#5c1520" />
      <path d="M0 406H1600" stroke="#d9a441" strokeWidth="6" />
      {WINDOWS.map((x, i) => (
        <g key={x} transform={`translate(${x} 0)`}>
          <rect x="60" y="358" width="80" height="40" rx="5" fill="#f7efd9" />
          <text x="100" y="390" className="scene-sign" fontSize="34" fill="#5c1520" textAnchor="middle">{i + 1}</text>
          <rect y="426" width="200" height="160" rx="10" fill="#ffe9b0" stroke="#d9a441" strokeWidth="7" />
          <path d="M52 583V548Q52 512 100 512T148 548V583Z" fill={CLERKS[i]} />
          <circle cx="100" cy="484" r="24" fill="#a9714b" />
          <path d="M75 482A25 25 0 0 1 125 478Q108 466 88 472Z" fill="#14130f" />
          <path d="M50 430V583M150 430V583" stroke="#d9a441" strokeWidth="4" />
          <rect x="-14" y="586" width="228" height="16" rx="4" fill="#d9a441" />
          <rect x="12" y="628" width="176" height="76" rx="6" fill="none" stroke="#5c1520" strokeWidth="6" />
        </g>
      ))}
      <rect y="724" width="1600" height="176" fill="#cbb98f" />
      <path d="M0 780H1600M0 840H1600M160 724L60 900M400 724L340 900M640 724L620 900M960 724L980 900M1200 724L1260 900M1440 724L1540 900" stroke="#b5a274" strokeWidth="4" />
      <People at={QUEUE} />
    </>
  )
}

/** The booking hall in daylight, behind the company login. */
export default function HallScene() {
  return (
    <svg className="station-scene" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <rect width="1600" height="900" fill="#efe3c8" />
      {WINDOWS.map((x) => (
        <g key={x} transform={`translate(${x} 0)`}>
          <path d="M0 310V150A100 100 0 0 1 200 150V310Z" fill="#b9dde8" stroke="#fffaf0" strokeWidth="12" />
          <path d="M100 50V310M0 180H200" stroke="#fffaf0" strokeWidth="8" />
        </g>
      ))}
      <Counters />
    </svg>
  )
}

export function HallHero() {
  return (
    <svg className="hero-scene" viewBox="0 0 1600 420" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <rect width="1600" height="420" fill="#efe3c8" />
      {[0, 1, 2].map((i) => <g key={i} transform={`translate(${i * 543} 124) scale(0.34)`}><Counters /></g>)}
    </svg>
  )
}
