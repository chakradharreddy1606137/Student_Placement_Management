import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { rememberMotion, wantsMotion } from '../utils/motion'

/**
 * The living 3D picture of a portal: the train for students, the interview hall for companies, the control room for the
 * placement office. `title` is the height in pixels that the page title needs. The `view` 'login' leaves
 * the middle free for the card. `flat` is shown when 3D does not work.
 */
export default function Inside3D({ kind, title = 0, view, flat }) {
  const box = useRef(null)
  const stage = useRef(null)
  const [playing, setPlaying] = useState(wantsMotion)
  const [state, setState] = useState('loading')
  const enter = useEffectEvent((next) => {
    stage.current = next
    next.enter(box.current, playing)
  })

  useEffect(() => {
    let gone = false
    Promise.all([import('../three/inside'), document.fonts.load("700 40px 'Barlow Condensed'").catch(() => {})])
      .then(([{ stageFor }]) => {
        if (gone || !box.current) return
        enter(stageFor(kind))
        setState('ready')
      })
      .catch((error) => {
        if (gone) return
        console.warn('The 3D picture could not start', error)
        setState('flat')
      })
    return () => {
      gone = true
      stage.current?.leave()
      stage.current = null
    }
  }, [kind])

  if (state === 'flat') return flat
  const change = () => {
    rememberMotion(!playing)
    stage.current?.setPlaying(!playing)
    setPlaying(!playing)
  }
  return (
    <div className={`inside is-${state}`}>
      <div ref={box} className="inside-picture" data-title={title} data-view={view} aria-hidden="true" />
      {state === 'ready' && (
        <button type="button" className={`motion-switch${playing ? '' : ' is-paused'}`} onClick={change}>
          {playing ? 'Pause' : 'Play'}
        </button>
      )}
    </div>
  )
}
