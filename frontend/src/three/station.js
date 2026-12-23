import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { makeStudent } from './student'
import { makeTrain } from './train'

const FONT = "'Barlow Condensed', 'Arial Narrow', sans-serif"
const ARRIVE = 5
const TRAIN_X = 1.1

function label(text, { width = 512, height = 128, color = '#ffffff', background, size = 0.78 } = {}) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const c = canvas.getContext('2d')
  if (background) {
    c.fillStyle = background
    c.fillRect(0, 0, width, height)
  }
  c.fillStyle = color
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.font = `700 ${height * size}px ${FONT}`
  c.fillText(text, width / 2, height * 0.54, width * 0.94)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  return texture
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

/** The paper ticket in the student's hand. It always shows how many jobs the visitor could board right now. */
function makeTicket() {
  const canvas = document.createElement('canvas')
  canvas.width = 640
  canvas.height = 350
  const c = canvas.getContext('2d')
  const map = new THREE.CanvasTexture(canvas)
  map.colorSpace = THREE.SRGBColorSpace
  map.anisotropy = 8
  const draw = (jobs) => {
    const ok = jobs > 0
    c.fillStyle = '#fdf6e3'
    c.fillRect(0, 0, 640, 350)
    c.fillStyle = '#ffcc1a'
    c.fillRect(0, 0, 640, 74)
    c.fillStyle = '#111827'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.font = `700 50px ${FONT}`
    c.fillText('PLACEMENT TICKET', 320, 41)
    c.fillStyle = ok ? '#15803d' : '#b45309'
    c.font = `700 168px ${FONT}`
    c.fillText(ok ? 'CNF' : 'WL', 320, 170)
    c.fillStyle = '#111827'
    c.font = `600 60px ${FONT}`
    c.fillText(ok ? `${jobs} ${jobs === 1 ? 'job' : 'jobs'} to board` : 'Learn one more skill', 320, 296)
    map.needsUpdate = true
  }
  draw(0)
  return { material: new THREE.MeshStandardMaterial({ map, roughness: 0.8, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: 0.25 }), draw }
}

function platformTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 256
  const c = canvas.getContext('2d')
  c.fillStyle = '#33405f'
  c.fillRect(0, 0, 256, 256)
  c.fillStyle = '#3b4a6e'
  c.fillRect(0, 0, 126, 126)
  c.fillRect(130, 130, 126, 126)
  c.strokeStyle = '#26304a'
  c.lineWidth = 4
  c.strokeRect(0, 0, 128, 128)
  c.strokeRect(128, 128, 128, 128)
  const t = new THREE.CanvasTexture(canvas)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.repeat.set(40, 5)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}

function cityTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 64
  canvas.height = 128
  const c = canvas.getContext('2d')
  c.fillStyle = '#16223f'
  c.fillRect(0, 0, 64, 128)
  for (let y = 0; y < 12; y++) {
    for (let x = 0; x < 5; x++) {
      c.fillStyle = (x * 7 + y * 5 + x * y) % 4 === 0 ? '#ffd98a' : '#1f3159'
      c.fillRect(6 + x * 11, 6 + y * 10, 6, 5)
    }
  }
  const t = new THREE.CanvasTexture(canvas)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

function makeSurroundings(scene) {
  const box = (w, h, d, material, x, y, z) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material)
    m.position.set(x, y, z)
    m.receiveShadow = true
    scene.add(m)
    return m
  }
  const flat = (color, roughness = 0.9) => new THREE.MeshStandardMaterial({ color, roughness })

  // Platform with the yellow safety line
  box(90, 0.9, 11, new THREE.MeshStandardMaterial({ map: platformTexture(), roughness: 0.45, metalness: 0.1 }), -20, -0.45, 5.1)
  box(90, 0.02, 0.32, flat('#ffcc1a', 0.6), -20, 0.01, 0.2)
  box(90, 0.1, 0.16, flat('#dbe4f3'), -20, -0.04, -0.4)
  // Track bed, sleepers and rails
  box(110, 0.3, 14, flat('#1b2336', 1), -25, -1.15, -6)
  const sleepers = new THREE.InstancedMesh(new THREE.BoxGeometry(0.28, 0.12, 2.4), flat('#4a3b32', 1), 220)
  const place = new THREE.Object3D()
  for (let i = 0; i < 220; i++) {
    place.position.set(26 - (i % 110) * 0.8, -0.95, i < 110 ? -2 : -6)
    place.updateMatrix()
    sleepers.setMatrixAt(i, place.matrix)
  }
  scene.add(sleepers)
  const steel = new THREE.MeshStandardMaterial({ color: '#b8c4d8', metalness: 0.9, roughness: 0.25 })
  for (const z of [-2.75, -1.25, -6.75, -5.25]) box(110, 0.12, 0.09, steel, -25, -0.84, z)

  // City behind the tracks
  const windows = cityTexture()
  const buildings = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ map: windows }), 46)
  for (let i = 0; i < 46; i++) {
    const h = 5 + ((i * 37) % 11)
    place.position.set(14 - i * 2.7, h / 2 - 2, -24 - ((i * 13) % 14))
    place.scale.set(2.6 + (i % 3) * 0.7, h, 3)
    place.updateMatrix()
    buildings.setMatrixAt(i, place.matrix)
  }
  scene.add(buildings)

  // Lamps along the platform
  const post = flat('#1a2540', 0.4)
  const light = halo('rgba(255,214,130,0.85)')
  const bulb = new THREE.MeshBasicMaterial({ color: '#fff1c9', toneMapped: false })
  for (const x of [-9, -17, -25, -33]) {
    box(0.12, 4.6, 0.12, post, x, 2.3, 1.5).castShadow = true
    box(0.12, 0.1, 1.3, post, x, 4.6, 0.95)
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 14), bulb)
    b.position.set(x, 4.45, 0.4)
    const s = new THREE.Sprite(light)
    s.position.copy(b.position)
    s.scale.setScalar(2.6)
    scene.add(b, s)
  }

  // Moon and stars
  const moon = new THREE.Mesh(new THREE.SphereGeometry(2.1, 40, 28), new THREE.MeshBasicMaterial({ color: '#fdf3d3', fog: false }))
  moon.position.set(-17, 17, -42)
  const shine = new THREE.Sprite(halo('rgba(253,235,190,0.55)', 14))
  shine.position.copy(moon.position)
  shine.scale.setScalar(16)
  scene.add(moon, shine)
  const stars = new Float32Array(900)
  for (let i = 0; i < 300; i++) stars.set([40 - Math.random() * 130, 8 + Math.random() * 40, -45 - Math.random() * 20], i * 3)
  const sky = new THREE.BufferGeometry()
  sky.setAttribute('position', new THREE.BufferAttribute(stars, 3))
  scene.add(new THREE.Points(sky, new THREE.PointsMaterial({ color: '#dbeafe', size: 0.16, transparent: true, opacity: 0.8, fog: false })))
}

/** A station clock that shows the visitor's real time. */
function makeClock(scene) {
  const clock = new THREE.Group()
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.2, 48), new THREE.MeshPhysicalMaterial({ color: '#ffcc1a', roughness: 0.3, clearcoat: 1 }))
  rim.rotation.x = Math.PI / 2
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.54, 48), new THREE.MeshBasicMaterial({ color: '#fdf6e3' }))
  face.position.z = 0.105
  clock.add(rim, face)
  const ink = new THREE.MeshBasicMaterial({ color: '#111827' })
  for (let i = 0; i < 12; i++) {
    const tick = new THREE.Mesh(new THREE.PlaneGeometry(0.03, i % 3 ? 0.07 : 0.13), ink)
    tick.position.set(Math.sin((i * Math.PI) / 6) * 0.45, Math.cos((i * Math.PI) / 6) * 0.45, 0.11)
    tick.rotation.z = (-i * Math.PI) / 6
    clock.add(tick)
  }
  const hand = (length, width, color, z) => {
    const g = new THREE.PlaneGeometry(width, length)
    g.translate(0, length / 2 - 0.04, 0)
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color }))
    m.position.z = z
    clock.add(m)
    return m
  }
  const hands = [hand(0.32, 0.055, '#111827', 0.115), hand(0.45, 0.04, '#111827', 0.12), hand(0.47, 0.016, '#dc2626', 0.125)]
  clock.position.set(7.5, 3.1, 0.62)
  clock.rotation.y = 0.35
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 3.1, 20), new THREE.MeshStandardMaterial({ color: '#1a2540', roughness: 0.4 }))
  pole.position.set(7.5, 1.55, 0.55)
  pole.castShadow = true
  scene.add(clock, pole)
  return () => {
    const now = new Date()
    const seconds = now.getSeconds()
    const minutes = now.getMinutes() + seconds / 60
    hands[0].rotation.z = -((now.getHours() % 12) + minutes / 60) * (Math.PI / 6)
    hands[1].rotation.z = -minutes * (Math.PI / 30)
    hands[2].rotation.z = -seconds * (Math.PI / 30)
  }
}

const STUDENTS = [
  { at: [5.35, 0, 2.6], turn: 0.72, skin: '#c98a5e', hair: '#1d1412', iris: '#6b3f1d', shirt: '#ffcc1a', trousers: '#27355a', bag: '#e2475b', style: 'long', pose: 'ticket' },
  { at: [6.65, 0, 1.75], turn: 0.42, skin: '#a86a43', hair: '#15100f', iris: '#4a2a14', shirt: '#2fa57a', trousers: '#374151', bag: '#f59e0b', style: 'short', pose: 'wave', glasses: true },
  { at: [3.75, 0, 3.0], turn: 0.85, skin: '#dba67c', hair: '#3a2017', iris: '#3f6b3a', shirt: '#7c6cf0', trousers: '#1f2937', bag: '#22b8cf', style: 'ponytail', pose: 'phone' },
]

/** Builds the station inside `canvas`. Throws when the browser cannot draw in 3D. */
export function startStation(canvas, { coaches, still }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75))
  renderer.toneMapping = THREE.NeutralToneMapping
  renderer.toneMappingExposure = 1
  renderer.shadowMap.enabled = true

  const scene = new THREE.Scene()
  scene.background = new THREE.Color('#0b1533')
  scene.fog = new THREE.Fog('#132348', 16, 62)
  const room = new THREE.PMREMGenerator(renderer)
  scene.environment = room.fromScene(new RoomEnvironment(), 0.04).texture
  scene.environmentIntensity = 0.34
  room.dispose()

  scene.add(new THREE.HemisphereLight('#9db8ff', '#2a2440', 0.75))
  const key = new THREE.DirectionalLight('#ffe2b0', 2.1)
  key.position.set(11, 8, 9)
  key.target.position.set(4, 0.5, 1)
  key.castShadow = true
  key.shadow.mapSize.set(1536, 1536)
  Object.assign(key.shadow.camera, { left: -9, right: 7, top: 7, bottom: -5, near: 1, far: 30 })
  key.shadow.normalBias = 0.03
  const rimLight = new THREE.DirectionalLight('#5f8bff', 2.2)
  rimLight.position.set(-6, 6, -8)
  scene.add(key, key.target, rimLight)

  makeSurroundings(scene)
  const tick = makeClock(scene)
  const ticket = makeTicket()
  const { train, wheels } = makeTrain(coaches, label)
  train.position.set(TRAIN_X, 0, -2)
  scene.add(train)
  const beam = halo('rgba(255,244,205,0.9)')
  for (const z of [0.55, -0.55]) {
    const s = new THREE.Sprite(beam)
    s.position.set(3.05, 0.55, z)
    s.scale.setScalar(1.5)
    train.add(s)
  }

  const students = STUDENTS.map(({ at, turn, ...look }) => {
    const student = makeStudent({ ...look, ticket: ticket.material })
    student.root.position.set(...at)
    student.root.rotation.y = turn
    scene.add(student.root)
    return student
  })

  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 140)
  const pointer = { x: 0, y: 0 }
  const eased = { x: 0, y: 0 }
  const base = new THREE.Vector3()
  const aim = new THREE.Vector3()
  const focus = new THREE.Vector3()

  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    // A phone looks straight at the students; a wide screen leaves the left side to the headline
    if (camera.aspect < 1) {
      camera.fov = 40
      base.set(12.4, 3, 13)
      aim.set(4.7, 3.7, 1.6)
    } else {
      camera.fov = 34
      base.set(9.9, 2.5, 9.7)
      aim.set(2.6, 2.5, 0)
    }
    camera.updateProjectionMatrix()
  }
  const watcher = new ResizeObserver(() => { resize(); if (still) draw(0) })

  const onPointer = (e) => {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1
    pointer.y = (e.clientY / window.innerHeight) * 2 - 1
  }

  const clock = new THREE.Timer()
  let elapsed = still ? ARRIVE : 0
  let frame = 0
  let visible = true

  function draw(delta) {
    elapsed += delta
    const ease = Math.min(1, delta * 3)
    eased.x += (pointer.x - eased.x) * ease
    eased.y += (pointer.y - eased.y) * ease
    camera.position.set(base.x + eased.x * 0.7, base.y - eased.y * 0.35, base.z - eased.x * 0.7)
    camera.lookAt(aim)

    const left = Math.max(0, 1 - elapsed / ARRIVE)
    const x = TRAIN_X - 46 * left * left * left
    for (const w of wheels) w.rotation.z = -x / 0.36
    train.position.x = x
    train.position.y = left > 0 ? Math.sin(elapsed * 22) * 0.012 * left : 0

    // Look at the visitor, shifted by where the pointer is
    focus.set(pointer.x * 3.4, -pointer.y * 2.2, 0).applyQuaternion(camera.quaternion).add(camera.position)
    students.forEach((s) => s.update(elapsed, delta || 1, focus))
    tick()
    renderer.render(scene, camera)
  }

  const loop = (now) => {
    clock.update(now)
    draw(Math.min(clock.getDelta(), 0.05))
    frame = requestAnimationFrame(loop)
  }
  const run = () => {
    cancelAnimationFrame(frame)
    if (!still && visible && !document.hidden) {
      clock.reset()
      frame = requestAnimationFrame(loop)
    }
  }
  const screen = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; run() })

  resize()
  watcher.observe(canvas)
  screen.observe(canvas)
  document.addEventListener('visibilitychange', run)
  if (still) draw(0)
  else window.addEventListener('pointermove', onPointer, { passive: true })

  let shown = null
  return {
    /** Prints the number on the ticket; the students cheer when it goes up. */
    setJobs(jobs) {
      if (shown !== null && jobs > shown) students.forEach((s) => s.cheer())
      shown = jobs
      ticket.draw(jobs)
      if (still) draw(0)
    },
    stop() {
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
