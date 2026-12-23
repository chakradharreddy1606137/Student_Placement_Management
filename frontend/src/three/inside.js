import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { WORLDS } from './worlds'

const FOV = 20

/** Builds the living picture of a portal. One stage is kept while the visitor moves from page to page. */
function makeStage(kind) {
  const canvas = document.createElement('canvas')
  canvas.className = 'inside-3d'
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75))
  renderer.toneMapping = THREE.NeutralToneMapping
  renderer.shadowMap.enabled = true

  const scene = new THREE.Scene()
  const { background, lights, centre, update } = WORLDS[kind](scene)
  scene.background = new THREE.Color(background)
  const room = new THREE.PMREMGenerator(renderer)
  scene.environment = room.fromScene(new RoomEnvironment(), 0.04).texture
  scene.environmentIntensity = 0.3
  room.dispose()
  scene.add(new THREE.HemisphereLight(lights.sky, lights.ground, lights.soft))
  const key = new THREE.DirectionalLight(lights.key, lights.strength)
  key.position.set(-4, 6, 7)
  key.castShadow = true
  key.shadow.mapSize.set(1536, 1536)
  Object.assign(key.shadow.camera, { left: -8, right: 8, top: 4, bottom: -4, near: 1, far: 20 })
  key.shadow.normalBias = 0.03
  scene.add(key)

  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 60)
  const aim = new THREE.Vector3()
  const focus = new THREE.Vector3()
  const pointer = { x: 0, y: 0 }
  const eased = { x: 0, y: 0 }
  let distance = 7
  let elapsed = 3
  let playing = false
  let visible = true
  let frame = 0

  const draw = (delta) => {
    elapsed += delta
    const ease = Math.min(1, delta * 3)
    eased.x += (pointer.x - eased.x) * ease
    eased.y += (pointer.y - eased.y) * ease
    camera.position.set(aim.x + eased.x * 0.7, aim.y + 0.45 - eased.y * 0.25, distance)
    camera.lookAt(aim)
    focus.set(pointer.x * 2.4, -pointer.y * 1.2, 0).add(camera.position)
    update(elapsed, delta || 1, focus)
    renderer.render(scene, camera)
  }
  /** `share` is how much of the picture's height the title needs. */
  const resize = () => {
    const { clientWidth: w, clientHeight: h, parentElement } = canvas
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    const share = Number(parentElement?.dataset.title || 0) / h
    // From the table top to the hair, plus the free space for the title
    const bottom = 0.52
    // Behind a login card the view is wider, with people on both sides of the card
    const login = parentElement?.dataset.view === 'login' && camera.aspect > 1.3
    const height = login ? 3.4 : Math.max((2.12 - bottom) / Math.max(0.35, 1 - share), 2.1)
    distance = height / 2 / Math.tan(THREE.MathUtils.degToRad(FOV / 2)) + 0.5
    aim.set(login ? centre.login : camera.aspect > 2.2 ? centre.wide : centre.small, bottom + height / 2, 0)
    if (!playing) draw(0)
  }
  const clock = new THREE.Timer()
  const loop = (now) => {
    clock.update(now)
    draw(Math.min(clock.getDelta(), 0.05))
    frame = requestAnimationFrame(loop)
  }
  const run = () => {
    cancelAnimationFrame(frame)
    if (playing && visible && !document.hidden && canvas.isConnected) {
      clock.reset()
      frame = requestAnimationFrame(loop)
    }
  }
  const sizes = new ResizeObserver(resize)
  const screen = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; run() })
  const onPointer = (e) => {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1
    pointer.y = (e.clientY / window.innerHeight) * 2 - 1
  }

  return {
    kind,
    enter(parent, motion) {
      parent.prepend(canvas)
      playing = motion
      resize()
      sizes.observe(canvas)
      screen.observe(canvas)
      document.addEventListener('visibilitychange', run)
      window.addEventListener('pointermove', onPointer, { passive: true })
      draw(0)
      run()
    },
    setPlaying(on) {
      playing = on
      run()
    },
    leave() {
      cancelAnimationFrame(frame)
      sizes.disconnect()
      screen.disconnect()
      document.removeEventListener('visibilitychange', run)
      window.removeEventListener('pointermove', onPointer)
      canvas.remove()
    },
    destroy() {
      scene.traverse((o) => {
        o.geometry?.dispose()
        for (const m of [o.material].flat()) {
          m?.map?.dispose()
          m?.dispose()
        }
      })
      scene.environment.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
    },
  }
}

let stage = null
export function stageFor(kind) {
  if (stage?.kind !== kind) {
    stage?.destroy()
    stage = null
    stage = makeStage(kind)
  }
  return stage
}
