import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { COACHES } from '../utils/coaches'
import { HeroScene } from './StationScene'

/** Motion is off for people who asked their device for less of it, until they press play. The choice is remembered. */
const MOTION_KEY = 'station-motion'
const wantsMotion = () => {
  const choice = localStorage.getItem(MOTION_KEY)
  return choice ? choice === 'on' : !window.matchMedia('(prefers-reduced-motion: reduce)').matches
}
const TALK_TIME = 6000
const ALL_VACANCIES = COACHES.reduce((sum, c) => sum + c.vacancies, 0)
const plural = (n) => `${n} ${n === 1 ? 'job' : 'jobs'}`

/**
 * The opening scene in 3D: the bags on the platform are skills, and packing one changes the ticket in a student's hand.
 * `advice` is the best skill to learn next. The skill buttons below the scene do the same without a mouse. The 3D code
 * is loaded after the page, and browsers without 3D keep the flat drawing.
 */
export default function Station3D({ jobs, skills, packed, onToggle, advice }) {
  const canvas = useRef(null)
  const bubble = useRef(null)
  const station = useRef(null)
  const before = useRef(jobs)
  const [playing, setPlaying] = useState(wantsMotion)
  const [state, setState] = useState('loading')
  const [talk, setTalk] = useState({ who: 0, text: 'Interview day! Pick up a bag. Each one is a skill.', short: true })

  const say = (who, text) => setTalk({ who, text, short: true })
  const onSkill = useEffectEvent((id) => onToggle(id))
  const onStudent = useEffectEvent((who) => {
    if (who === 0) say(0, jobs > 0 ? `My ticket is good for ${plural(jobs)} today.` : 'I am still on the waiting list.')
    else if (who === 1) say(1, advice ? `Next stop: ${advice.skill.name}. It opens ${advice.jobs.length} more ${advice.jobs.length === 1 ? 'job' : 'jobs'}.` : 'I am ready to board!')
    else say(2, `${COACHES.length} companies are on this train, with ${ALL_VACANCIES} vacancies. One can be yours!`)
  })
  const onCoach = useEffectEvent((coach) => say(coach % 3, `${COACHES[coach].name} has ${COACHES[coach].vacancies} vacancies in coach ${coach + 1}.`))
  const start = useEffectEvent((startStation) => {
    station.current = startStation(canvas.current, {
      skills,
      bubble: bubble.current,
      playing,
      onSkill,
      onStudent,
      onCoach,
    })
    station.current.setPacked(packed)
    station.current.setJobs(jobs)
  })

  useEffect(() => {
    let gone = false
    Promise.all([import('../three/station'), document.fonts.load("700 40px 'Barlow Condensed'").catch(() => {})])
      .then(([{ startStation }]) => {
        if (gone) return
        start(startStation)
        setState('ready')
      })
      .catch((error) => {
        if (gone) return
        console.warn('The 3D station could not start', error)
        setState('flat')
      })
    return () => {
      gone = true
      station.current?.stop()
      station.current = null
    }
  }, [])

  useEffect(() => {
    station.current?.setPacked(packed)
    station.current?.setJobs(jobs)
    const gained = jobs - before.current
    before.current = jobs
    if (gained > 0) say(0, `${gained} more! Now I can board ${plural(jobs)}.`)
    if (gained < 0) say(0, `Oh no, only ${plural(jobs)} left.`)
  }, [jobs, packed])

  useEffect(() => {
    station.current?.speak(talk.who)
    if (!talk.short) return undefined
    const timer = setTimeout(() => setTalk((t) => ({ who: t.who, text: '' })), TALK_TIME)
    return () => clearTimeout(timer)
  }, [talk])

  const switchMotion = () => {
    localStorage.setItem(MOTION_KEY, playing ? 'off' : 'on')
    station.current?.setPlaying(!playing)
    setPlaying(!playing)
  }

  if (state === 'flat') return <HeroScene />
  return (
    <>
      <canvas
        ref={canvas}
        className={`station-3d is-${state}`}
        role="img"
        aria-label={`Three students wait on a platform at night while a train with recruiters arrives: ${COACHES.map((c) => `${c.name}, ${c.vacancies} vacancies`).join('; ')}. These are examples. One holds a ticket: ${jobs} jobs to board.`}
      />
      <p ref={bubble} className={`speech${state === 'ready' && talk.text ? '' : ' is-quiet'}`} aria-live="polite">
        {talk.text || '\u00a0'}
      </p>
      {state === 'ready' && (
        <button type="button" className={`motion-switch${playing ? '' : ' is-paused'}`} onClick={switchMotion}>
          {playing ? 'Pause the station' : 'Start the train'}
        </button>
      )}
    </>
  )
}
