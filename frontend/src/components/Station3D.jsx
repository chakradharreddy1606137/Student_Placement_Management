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
/** What the friends say to each other: who, and the words. */
const CHAT = [
  [0, 'Big day today! How do I look?'],
  [1, 'Very smart! My resume is ready too.'],
  [3, 'Look, my ticket is confirmed!'],
  [2, 'Wow! Which coach is yours?'],
  [4, 'Come on, let us all board together!'],
  [1, 'So many companies on one train!'],
  [0, 'All the best, my friend!'],
  [2, 'We practised well. We can do this!'],
]
const CHAT_TIME = 3400
const CHAT_PAUSE = 1800
const ALL_VACANCIES = COACHES.reduce((sum, c) => sum + c.vacancies, 0)

/**
 * The opening scene in 3D: five friends talk on the platform while a train of companies arrives. The 3D code is loaded
 * after the page, and browsers without 3D keep the flat drawing.
 */
export default function Station3D() {
  const canvas = useRef(null)
  const bubble = useRef(null)
  const station = useRef(null)
  const [playing, setPlaying] = useState(wantsMotion)
  const [state, setState] = useState('loading')
  const [talk, setTalk] = useState({ who: 0, text: '' })

  const say = (who, text) => setTalk({ who, text, answer: true })
  const onStudent = useEffectEvent((who) => say(who, `${COACHES.length} companies are on this train, with ${ALL_VACANCIES} vacancies!`))
  const onCoach = useEffectEvent((coach) => say(coach % 5, `${COACHES[coach].name} has ${COACHES[coach].vacancies} vacancies in coach ${coach + 1}.`))
  const start = useEffectEvent((startStation) => {
    station.current = startStation(canvas.current, {
      bubble: bubble.current,
      playing,
      onStudent,
      onCoach,
    })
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

  // The friends chat by themselves; an answer to a click stays a little longer
  useEffect(() => {
    station.current?.speak(talk.who, Boolean(talk.text))
    if (state !== 'ready' || (!playing && !talk.answer)) return undefined
    const next = Number.isInteger(talk.line) ? talk.line + 1 : 0
    const timer = setTimeout(
      () => setTalk(talk.text
        ? { who: talk.who, text: '', line: talk.line }
        : { who: CHAT[next % CHAT.length][0], text: CHAT[next % CHAT.length][1], line: next }),
      talk.answer ? TALK_TIME : talk.text ? CHAT_TIME : CHAT_PAUSE,
    )
    return () => clearTimeout(timer)
  }, [talk, state, playing])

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
        aria-label={`Five students in white shirts and black trousers talk and laugh on a platform at night while a train with recruiters arrives: ${COACHES.map((c) => `${c.name}, ${c.vacancies} vacancies`).join('; ')}. These are examples.`}
      />
      <p ref={bubble} className={`speech${state === 'ready' && talk.text ? '' : ' is-quiet'}`} aria-live={talk.answer ? 'polite' : 'off'}>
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
