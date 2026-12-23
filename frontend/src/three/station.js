import * as THREE from 'three'
import { makeFriends } from './friends'
import { makeSky, makeStation, MORNINGS } from './morning'
import { COACH, makeTrain } from './train'

const ARRIVE = 5
const DEPART = 6
const smooth = (v) => THREE.MathUtils.smoothstep(v, 0, 1)

// A wide screen shows two coaches at each stop, a small one shows one
const WIDE = { first: 3.4, coaches: 2, stay: 6, move: 2.6 }
const SMALL = { first: 6.2, coaches: 1, stay: 4.5, move: 1.9 }

/** Where the train is and how far its doors are open. It arrives, moves up until every coach was in view, and departs. */
function timetable(time, count, { first, coaches, stay, move }) {
  const stops = Math.ceil(count / coaches)
  const leave = ARRIVE + stops * stay + (stops - 1) * move
  const t = time % (leave + DEPART + 1)
  if (t < ARRIVE) return { x: first - 60 * (1 - t / ARRIVE) ** 3, doors: 0, moving: true }
  const place = (stop) => first + stop * coaches * COACH
  if (t >= leave) return { x: place(stops - 1) + 130 * ((t - leave) / DEPART) ** 2.4, doors: 0, moving: true }
  const stop = Math.floor((t - ARRIVE) / (stay + move))
  const here = t - ARRIVE - stop * (stay + move)
  if (here >= stay) return { x: place(stop + smooth((here - stay) / move)), doors: 0, moving: true }
  return { x: place(stop), doors: smooth((here - 0.3) / 1) * smooth((stay - 0.3 - here) / 1), moving: false }
}

function halo(color, inner = 0) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 128
  const c = canvas.getContext('2d')
  const g = c.createRadialGradient(64, 64, inner, 64, 64, 64)
  g.addColorStop(0, color)
  g.addColorStop(1, 'rgba(0,0,0,0)')
  c.fillStyle = g
  c.fillRect(0, 0, 128, 128)
  return new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(canvas), blending: THREE.AdditiveBlending, depthWrite: false, fog: false })
}

/** Builds the station inside `canvas`. Throws when the browser cannot draw in 3D. */
export function startStation(canvas, { bubble, photo, playing, visit, onCoach }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75))
  renderer.toneMapping = THREE.NeutralToneMapping
  renderer.toneMappingExposure = 1.05
  renderer.shadowMap.enabled = true

  const scene = new THREE.Scene()
  const morning = MORNINGS[visit.morning]
  scene.fog = new THREE.Fog(morning.haze, morning.near, morning.far)
  const sky = makeSky(morning)

  // The real sky is what glass, paint and floor reflect
  const around = new THREE.Scene()
  const ground = new THREE.Mesh(new THREE.CircleGeometry(290, 32), new THREE.MeshBasicMaterial({ color: '#8a857c' }))
  ground.rotation.x = -Math.PI / 2
  ground.position.y = -6
  around.add(sky, ground)
  const light = new THREE.PMREMGenerator(renderer)
  scene.environment = light.fromScene(around, 0, 1, 500).texture
  scene.environmentIntensity = morning.soft
  light.dispose()
  ground.geometry.dispose()
  ground.material.dispose()
  scene.add(sky)

  const key = new THREE.DirectionalLight(morning.sun, morning.power)
  key.position.set(...morning.sunAt)
  key.castShadow = true
  key.shadow.mapSize.set(2048, 2048)
  Object.assign(key.shadow.camera, { left: -26, right: 16, top: 12, bottom: -10, near: 1, far: 60 })
  key.shadow.bias = -0.0012
  key.shadow.normalBias = 0.12
  key.shadow.radius = 3
  scene.add(key)

  makeStation(scene)
  const friends = makeFriends(photo, morning, visit.livery)
  scene.add(friends)
  const { train, lamps, openDoors, coachAt } = makeTrain(visit.coaches, visit.livery)
  train.position.z = -2
  scene.add(train)
  const beam = halo('rgba(255,244,205,0.9)')
  for (const p of lamps) {
    const s = new THREE.Sprite(beam)
    s.position.copy(p)
    s.scale.setScalar(0.9)
    train.add(s)
  }

  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 600)
  const pointer = { x: 0, y: 0 }
  const eased = { x: 0, y: 0 }
  const base = new THREE.Vector3()
  const aim = new THREE.Vector3()
  let wide = true

  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    wide = camera.aspect >= 1.55
    if (wide) {
      camera.fov = 36
      base.set(6.4, 1.95, 8.6)
      aim.set(-2.4, 2.55, -1)
    } else {
      camera.fov = 44
      base.set(8.6, 2.1, 9.4)
      aim.set(0.4, 2.7, -1)
    }
    camera.updateProjectionMatrix()

    // The students stand 8 metres away: left of the middle on a wide screen, in the middle on a small one
    const forward = aim.clone().sub(base).setY(0).normalize()
    const right = new THREE.Vector3(-forward.z, 0, forward.x)
    const half = 8 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect
    friends.position.copy(base).setY(0).addScaledVector(forward, 8).addScaledVector(right, wide ? 1.95 - half : 0.1)
    friends.rotation.y = Math.atan2(base.x - friends.position.x, base.z - friends.position.z)
  }
  const watcher = new ResizeObserver(() => { resize(); if (!playing) draw(0) })

  const onPointer = (e) => {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1
    pointer.y = (e.clientY / window.innerHeight) * 2 - 1
  }

  // Which coach is under the pointer
  const ray = new THREE.Raycaster()
  const spot = new THREE.Vector2()
  const pick = (e) => {
    const box = canvas.getBoundingClientRect()
    spot.set(((e.clientX - box.left) / box.width) * 2 - 1, 1 - ((e.clientY - box.top) / box.height) * 2)
    ray.setFromCamera(spot, camera)
    const [side] = ray.intersectObject(train)
    const point = side && train.worldToLocal(side.point)
    return { coach: point ? coachAt(point) : -1, point }
  }
  const onHover = (e) => {
    if (e.pointerType === 'touch') return
    canvas.style.cursor = pick(e).coach < 0 ? '' : 'pointer'
  }
  const onClick = (e) => {
    const { coach, point } = pick(e)
    if (coach < 0) return
    spoken.copy(point).setY(2.85)
    placeBubble()
    onCoach(coach)
  }
  canvas.addEventListener('pointermove', onHover)
  canvas.addEventListener('click', onClick)

  // The bubble hangs over the coach that was clicked and moves along with it
  const spoken = new THREE.Vector3()
  const crown = new THREE.Vector3()
  const placeBubble = () => {
    const { clientWidth: w, clientHeight: h } = canvas
    train.localToWorld(crown.copy(spoken)).project(camera)
    const half = bubble.offsetWidth / 2 + 12
    const x = THREE.MathUtils.clamp(((crown.x + 1) / 2) * w, half, w - half)
    bubble.style.transform = `translate(${x}px, ${canvas.offsetTop + ((1 - crown.y) / 2) * h}px) translate(-50%, -100%)`
  }

  const clock = new THREE.Timer()
  let elapsed = playing ? 0 : ARRIVE + 4
  let started = playing
  let frame = 0
  let visible = true

  function draw(delta) {
    elapsed += delta
    const ease = Math.min(1, delta * 3)
    eased.x += (pointer.x - eased.x) * ease
    eased.y += (pointer.y - eased.y) * ease
    camera.position.set(base.x + eased.x * 0.5, base.y - eased.y * 0.18, base.z - eased.x * 0.3)
    camera.lookAt(aim)

    const { x, doors, moving } = timetable(elapsed, visit.coaches.length, wide ? WIDE : SMALL)
    openDoors(doors)
    train.position.x = x
    train.position.y = moving ? Math.sin(elapsed * 22) * 0.004 : 0
    sky.material.uniforms.time.value = elapsed

    placeBubble()
    renderer.render(scene, camera)
  }

  const loop = (now) => {
    clock.update(now)
    draw(Math.min(clock.getDelta(), 0.05))
    frame = requestAnimationFrame(loop)
  }
  const run = () => {
    cancelAnimationFrame(frame)
    if (playing && visible && !document.hidden) {
      clock.reset()
      frame = requestAnimationFrame(loop)
    }
  }
  const screen = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; run() })

  resize()
  watcher.observe(canvas)
  screen.observe(canvas)
  document.addEventListener('visibilitychange', run)
  if (!playing) draw(0)
  window.addEventListener('pointermove', onPointer, { passive: true })

  return {
    /** The first time it plays, the train pulls in from the start. */
    setPlaying(on) {
      if (on === playing) return
      playing = on
      if (on && !started) {
        started = true
        elapsed = 0
      }
      run()
    },
    stop() {
      canvas.removeEventListener('pointermove', onHover)
      canvas.removeEventListener('click', onClick)
      cancelAnimationFrame(frame)
      watcher.disconnect()
      screen.disconnect()
      document.removeEventListener('visibilitychange', run)
      window.removeEventListener('pointermove', onPointer)
      scene.traverse((o) => {
        o.geometry?.dispose()
        for (const m of [o.material].flat()) {
          m?.map?.dispose()
          m?.dispose()
        }
      })
      scene.environment.dispose()
      renderer.dispose()
    },
  }
}
