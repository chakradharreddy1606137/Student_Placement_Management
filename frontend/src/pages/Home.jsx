import { useState } from 'react'
import { Link } from 'react-router-dom'
import DepartureBoard, { NextStop } from '../components/DepartureBoard'
import LoginBox from '../components/LoginBox'
import Station3D from '../components/Station3D'
import { SideTracks } from '../components/StationScene'
import SkillPicker from '../components/SkillPicker'
import { SAMPLE_JOBS, SAMPLE_SKILLS } from '../utils/mockData'
import { isOpen } from '../utils/placement'
import { nextStops, ticketStatus } from '../utils/board'

const START = SAMPLE_SKILLS.filter((s) => ['SQL', 'Data Structures', 'Networking', 'Linux'].includes(s.name)).map((s) => s.id)

// Each of these opens sample jobs for the skills above; src/three/luggage.js draws a different bag for each
const SUITCASES = ['Python', 'C', 'Java', 'C++', 'JavaScript', 'Docker', 'Kubernetes'].map((name) => SAMPLE_SKILLS.find((s) => s.name === name))

function Home() {
  const [skillIds, setSkillIds] = useState(() => new Set(START))
  const [cgpa, setCgpa] = useState(8)

  const toggle = (id) =>
    setSkillIds((prev) => {
      const next = new Set(prev)
      if (!next.delete(id)) next.add(id)
      return next
    })

  const canBoard = SAMPLE_JOBS.filter((job) => isOpen(job) && ticketStatus(job, skillIds, cgpa).kind === 'cnf').length

  return (
    <div className="station">
      <header className="station-bar">
        <span className="station-name">Platform 1</span>
      </header>

      <main>
        <div className="station-hero is-3d">
          <Station3D jobs={canBoard} skills={SUITCASES} packed={skillIds} onToggle={toggle} advice={nextStops(SAMPLE_JOBS, skillIds, cgpa)[0]} />
          <div className="station-intro">
            <h1>Is your placement confirmed, RAC or waitlisted?</h1>
            <p>Pick up a skill and see which campus jobs you can board today.</p>
          </div>
          <LoginBox />
          <p className="train-note">Example companies and vacancies, not real openings</p>
        </div>
        <div className="track-area">
          <SideTracks />
          <div className="station-main">
          <div className="station-controls">
            <SkillPicker legend="Your skills" skills={SAMPLE_SKILLS} selected={skillIds} onToggle={toggle} />
            <label className="cgpa-slider">
              <span>
                CGPA <output>{cgpa.toFixed(1)}</output>
              </span>
              <input type="range" min={5} max={10} step={0.1} value={cgpa} onChange={(e) => setCgpa(Number(e.target.value))} />
            </label>
          </div>

          <NextStop jobs={SAMPLE_JOBS} skillIds={skillIds} cgpa={cgpa} onTry={toggle} />
          <DepartureBoard jobs={SAMPLE_JOBS} skillIds={skillIds} cgpa={cgpa} />
          <p className="station-small">These are sample jobs. Your college&apos;s own jobs appear after you log in.</p>

          <p className="station-small">The 3D station on this page was made with the help of AI and is drawn live in your browser. The companies and vacancies on the train are examples.</p>
          <p className="station-small"><Link to="/login/admin">Placement office login</Link></p>
          </div>
        </div>
      </main>
    </div>
  )
}

export default Home
