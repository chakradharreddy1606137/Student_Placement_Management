import { useEffect, useRef, useState } from 'react'
import { HeroScene } from './StationScene'

const COACHES = ['Quillbanyan', 'Tamarind Orbit', 'Monsoonbyte', 'Copper Kite', 'Nimbu Cloud', 'Paperboat Pay']

/** The opening scene in 3D. The 3D code is loaded after the page, and browsers without 3D keep the flat drawing. */
export default function Station3D({ jobs }) {
  const canvas = useRef(null)
  const station = useRef(null)
  const latest = useRef(jobs)
  const [state, setState] = useState('loading')

  useEffect(() => {
    let gone = false
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    Promise.all([import('../three/station'), document.fonts.load("700 40px 'Barlow Condensed'").catch(() => {})])
      .then(([{ startStation }]) => {
        if (gone) return
        station.current = startStation(canvas.current, { coaches: COACHES, still })
        station.current.setJobs(latest.current)
        setState('ready')
      })
      .catch(() => !gone && setState('flat'))
    return () => {
      gone = true
      station.current?.stop()
      station.current = null
    }
  }, [])

  useEffect(() => {
    latest.current = jobs
    station.current?.setJobs(jobs)
  }, [jobs])

  if (state === 'flat') return <HeroScene />
  return (
    <canvas
      ref={canvas}
      className={`station-3d is-${state}`}
      role="img"
      aria-label={`Three students wait on a platform at night while a train arrives. One holds a ticket: ${jobs} jobs to board.`}
    />
  )
}
