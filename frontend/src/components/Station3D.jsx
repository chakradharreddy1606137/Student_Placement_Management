import { useEffect, useEffectEvent, useRef, useState } from 'react'
import friends from '../assets/friends.webp'
import { rememberMotion, wantsMotion } from '../utils/motion'
import { nextVisit } from '../utils/visit'
import { HeroScene } from './StationScene'

const TALK_TIME = 6000

/**
 * The opening scene: students talk on the platform in the morning while a train of companies arrives behind them. The
 * 3D code is loaded after the page, and browsers without 3D keep the flat drawing.
 */
export default function Station3D() {
  const canvas = useRef(null)
  const bubble = useRef(null)
  const station = useRef(null)
  const [visit] = useState(nextVisit)
  const [playing, setPlaying] = useState(wantsMotion)
  const [state, setState] = useState('loading')
  const [talk, setTalk] = useState('')

  const onCoach = useEffectEvent((i) => {
    const { name, vacancies } = visit.coaches[i]
    setTalk(`${name} has ${vacancies} vacancies. Log in to board!`)
  })
  const start = useEffectEvent((startStation, photo) => {
    station.current = startStation(canvas.current, { bubble: bubble.current, photo, playing, visit, onCoach })
  })

  useEffect(() => {
    let gone = false
    const photo = new Image()
    photo.src = friends
    Promise.all([import('../three/station'), photo.decode(), document.fonts.load("700 40px 'Barlow Condensed'").catch(() => {})])
      .then(([{ startStation }]) => {
        if (gone || !canvas.current) return
        start(startStation, photo)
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
    if (!talk) return undefined
    const timer = setTimeout(() => setTalk(''), TALK_TIME)
    return () => clearTimeout(timer)
  }, [talk])

  const switchMotion = () => {
    rememberMotion(!playing)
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
        aria-label={`Five students in black suits talk and smile on a platform in the morning while a white train arrives. Its coaches: ${visit.coaches.map((c) => `${c.name}, ${c.vacancies} vacancies`).join('; ')}. These are examples.`}
      />
      <p ref={bubble} className={`speech${state === 'ready' && talk ? '' : ' is-quiet'}`} aria-live="polite">
        {talk || '\u00a0'}
      </p>
      {state === 'ready' && (
        <button type="button" className={`motion-switch${playing ? '' : ' is-paused'}`} onClick={switchMotion}>
          {playing ? 'Pause the station' : 'Start the train'}
        </button>
      )}
    </>
  )
}
