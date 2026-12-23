import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { FONT } from './label'

export const COACH = 6
const NOSE = 6.2
const SIDE = 1.42

/** The outline of a coach from the platform side over the roof to the other side, as [z, y]. */
const half = [[1.24, -0.6], [1.36, -0.35], [1.41, 0.1], [SIDE, 0.6], [SIDE, 1.4], [SIDE, 2.2], [1.38, 2.6], [1.24, 2.95], [0.95, 3.2], [0.5, 3.32], [0, 3.36]]
const outline = new THREE.CatmullRomCurve3([...half, ...half.slice(0, -1).reverse().map(([z, y]) => [-z, y])].map(([z, y]) => new THREE.Vector3(0, y, z)), false, 'centripetal').getSpacedPoints(72)

/** Pulls the outline along x. `shape(t)` gives the place, the width and the height of the cut at `t`. */
function loft(steps, shape) {
  const n = outline.length
  const positions = []
  const uvs = []
  const index = []
  for (let i = 0; i <= steps; i++) {
    const { x, width, height, lift } = shape(i / steps)
    outline.forEach((p, k) => {
      positions.push(x, -0.6 + lift + (p.y + 0.6) * height, p.z * width)
      uvs.push(i / steps, k / (n - 1))
      if (i < steps && k < n - 1) {
        const a = i * n + k
        index.push(a, a + n, a + 1, a + 1, a + n, a + n + 1)
      }
    })
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  g.setIndex(index)
  g.computeVertexNormals()
  return g
}

function paint(w, h, draw) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  draw(canvas.getContext('2d'), w, h)
  const map = new THREE.CanvasTexture(canvas)
  map.colorSpace = THREE.SRGBColorSpace
  map.anisotropy = 8
  return map
}

/** The front: a dark windscreen that flows into the roof, a colour band and the lights. */
const noseTexture = (livery) => paint(2048, 1024, (c, w, h) => {
  c.fillStyle = '#f6f8fa'
  c.fillRect(0, 0, w, h)
  for (const flip of [false, true]) {
    c.save()
    if (flip) {
      c.translate(0, h)
      c.scale(1, -1)
    }
    // From the bottom of the side upwards
    c.fillStyle = '#23282f'
    c.fillRect(0, h * 0.96, w, h * 0.04)
    c.fillStyle = livery
    c.beginPath()
    c.moveTo(0, h * 0.93)
    c.lineTo(0, h * 0.865)
    c.bezierCurveTo(w * 0.35, h * 0.865, w * 0.55, h * 0.8, w * 0.98, h * 0.62)
    c.lineTo(w, h * 0.72)
    c.bezierCurveTo(w * 0.7, h * 0.9, w * 0.4, h * 0.93, 0, h * 0.93)
    c.fill()
    // The driver's door
    c.strokeStyle = 'rgba(40,50,60,0.55)'
    c.lineWidth = 4
    c.strokeRect(w * 0.09, h * 0.69, w * 0.1, h * 0.24)
    c.restore()
  }
  const glass = c.createLinearGradient(w * 0.3, 0, w * 0.82, 0)
  glass.addColorStop(0, '#05080c')
  glass.addColorStop(1, '#141c26')
  c.fillStyle = glass
  c.beginPath()
  c.moveTo(w * 0.27, h * 0.5)
  c.bezierCurveTo(w * 0.3, h * 0.3, w * 0.5, h * 0.27, w * 0.76, h * 0.34)
  c.bezierCurveTo(w * 0.83, h * 0.42, w * 0.83, h * 0.58, w * 0.76, h * 0.66)
  c.bezierCurveTo(w * 0.5, h * 0.73, w * 0.3, h * 0.7, w * 0.27, h * 0.5)
  c.fill()
})

const SUITS = [
  { skin: '#b9805a', hair: '#17110f', suit: '#1d2430', tie: '#7d1c2b', x: 236, lean: -1 },
  { skin: '#d1a07a', hair: '#1f1511', suit: '#2b2f38', long: true, x: 290, lean: 1 },
  { skin: '#9a6645', hair: '#120d0c', suit: '#20293b', tie: '#27508c', x: 268, lean: 0.4 },
  { skin: '#c79068', hair: '#2a1b14', suit: '#3a2f33', long: true, x: 222, lean: -0.6 },
]

/**
 * What you see through a tinted train window in the morning: a recruiter in a suit in a dim coach, out of focus, and the
 * sky and the city mirrored in the glass.
 */
const windowTexture = ({ skin, hair, suit, tie, long, x, lean }) => paint(512, 400, (c, w, h) => {
  const shape = (color, draw) => {
    c.fillStyle = color
    c.beginPath()
    draw()
    c.fill()
  }
  const fade = (x0, y0, x1, y1, ...colors) => {
    const g = c.createLinearGradient(x0, y0, x1, y1)
    colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color))
    return g
  }
  c.filter = 'blur(5px)'
  c.fillStyle = fade(0, 0, 0, h, '#5d574c', '#38372f', '#16181b')
  c.fillRect(-20, -20, w + 40, h + 40)
  c.fillStyle = '#d9c79d'
  c.fillRect(-20, 22, w + 40, 7)
  c.fillStyle = fade(0, 80, 0, 240, '#8ba7b6', '#5e6f73')
  c.fillRect(30, 84, 120, 140)
  c.fillRect(392, 84, 150, 140)
  for (const seat of [x - 196, x + 6, x + 208]) {
    shape(fade(seat - 80, 0, seat + 80, 0, '#2d3a55', '#151b29'), () => c.roundRect(seat - 76, 150, 152, 320, 40))
    shape('#77797d', () => c.roundRect(seat - 42, 162, 84, 34, 14))
  }
  c.filter = 'blur(4px)'
  c.save()
  c.translate(x, 0)
  if (long) shape(hair, () => c.ellipse(4, 186, 50, 88, 0, 0, 7))
  shape(fade(-120, 0, 120, 0, suit, '#0c0f14'), () => {
    c.moveTo(-138, h + 20)
    c.bezierCurveTo(-134, 296, -100, 274, -32, 250)
    c.lineTo(32, 250)
    c.bezierCurveTo(100, 274, 134, 296, 138, h + 20)
  })
  shape('#bfc4c8', () => {
    c.moveTo(-26, 248)
    c.lineTo(26, 248)
    c.lineTo(lean * 4, 340)
  })
  if (tie) shape(tie, () => c.rect(-7 + lean * 2, 262, 14, 66))
  // Neck and head, lit from the window
  c.translate(lean * 12, 0)
  c.rotate(lean * 0.05)
  const light = fade(-44, 0, 44, 0, ...(lean < 0 ? [skin, skin, '#2f1c13'] : ['#2f1c13', skin, skin]))
  shape(light, () => c.rect(-17, 200, 34, 52))
  shape(light, () => c.ellipse(0, 170, 36, 49, 0, 0, 7))
  shape(hair, () => {
    c.ellipse(0, 146, 41, 40, 0, Math.PI, 0)
    c.quadraticCurveTo(34 - lean * 14, 128, lean * 8, 134)
    c.quadraticCurveTo(-34 - lean * 14, 128, -41, 172)
  })
  shape('rgba(24,12,8,0.42)', () => {
    c.ellipse(lean * 9 - 14, 166, 9, 4, 0, 0, 7)
    c.ellipse(lean * 9 + 14, 166, 9, 4, 0, 0, 7)
  })
  shape('rgba(60,22,16,0.45)', () => c.ellipse(lean * 9, 197, 11, 3, 0, 0, 7))
  c.restore()
  // The glass: tint, then the mirrored morning
  c.filter = 'none'
  c.fillStyle = 'rgba(8,16,22,0.34)'
  c.fillRect(0, 0, w, h)
  c.fillStyle = fade(0, 0, w * 0.35, h, 'rgba(205,226,240,0.5)', 'rgba(190,214,230,0.16)', 'rgba(190,214,230,0)')
  c.fillRect(0, 0, w, h)
  c.filter = 'blur(2px)'
  c.fillStyle = 'rgba(225,238,247,0.13)'
  for (const [at, wide] of [[60, 70], [170, 22], [380, 90]]) {
    c.beginPath()
    c.moveTo(at, 0)
    c.lineTo(at + wide, 0)
    c.lineTo(at + wide - 120, h)
    c.lineTo(at - 120, h)
    c.fill()
  }
})

/** The lit entrance behind the doors, with the closed door of the other side. */
const entranceTexture = () => paint(256, 480, (c, w, h) => {
  const wall = c.createLinearGradient(0, 0, 0, h)
  wall.addColorStop(0, '#f3ead6')
  wall.addColorStop(0.5, '#b9b2a4')
  wall.addColorStop(1, '#6b675f')
  c.fillStyle = wall
  c.fillRect(0, 0, w, h)
  c.fillStyle = '#fffaf0'
  c.fillRect(20, 14, w - 40, 14)
  c.fillStyle = '#8f8a80'
  c.fillRect(52, 62, 152, 360)
  c.fillStyle = '#a7c4d6'
  c.fillRect(66, 92, 56, 150)
  c.fillRect(134, 92, 56, 150)
  c.fillStyle = '#4a4741'
  c.fillRect(126, 62, 4, 360)
  c.fillRect(0, 422, w, h)
  const side = c.createLinearGradient(0, 0, w, 0)
  side.addColorStop(0, 'rgba(20,20,20,0.55)')
  side.addColorStop(0.2, 'rgba(20,20,20,0)')
  side.addColorStop(0.8, 'rgba(20,20,20,0)')
  side.addColorStop(1, 'rgba(20,20,20,0.55)')
  c.fillStyle = side
  c.fillRect(0, 0, w, h)
  c.fillStyle = '#e2b21f'
  c.fillRect(30, 40, 7, 390)
  c.fillRect(219, 40, 7, 390)
})

/** An amber LED display like the ones on real trains. */
const displayTexture = ({ name, vacancies }) => paint(1024, 176, (c, w, h) => {
  c.fillStyle = '#07090b'
  c.fillRect(0, 0, w, h)
  c.textBaseline = 'middle'
  c.shadowColor = '#ff9d1f'
  c.shadowBlur = 14
  c.fillStyle = '#ffc24a'
  c.font = `700 118px ${FONT}`
  c.fillText(name, 36, h / 2 + 6)
  c.textAlign = 'right'
  c.font = `600 92px ${FONT}`
  c.fillStyle = '#ffffff'
  c.shadowColor = '#9fc7ff'
  c.fillText(`${vacancies} vacancies`, w - 36, h / 2 + 6)
  // The gaps between the lamps
  c.shadowBlur = 0
  c.fillStyle = 'rgba(0,0,0,0.3)'
  for (let y = 0; y < h; y += 6) c.fillRect(0, y, w, 1.6)
  for (let x = 0; x < w; x += 6) c.fillRect(x, 0, 1.6, h)
})

/** A long white train with one company in every coach. The front looks to +x. */
export function makeTrain(coaches, livery) {
  const train = new THREE.Group()
  const length = coaches.length * COACH
  const add = (geometry, material, x = 0, y = 0, z = 0) => {
    const m = new THREE.Mesh(geometry, material)
    m.position.set(x, y, z)
    m.castShadow = m.receiveShadow = true
    train.add(m)
    return m
  }
  const dummy = new THREE.Object3D()
  const repeat = (geometry, material, places) => {
    const m = new THREE.InstancedMesh(geometry, material, places.length)
    places.forEach(([x, y, z], i) => {
      dummy.position.set(x, y, z)
      dummy.updateMatrix()
      m.setMatrixAt(i, dummy.matrix)
    })
    m.frustumCulled = false
    m.receiveShadow = true
    train.add(m)
    return m
  }
  const each = (offsets, y, z) => coaches.flatMap((_, i) => offsets.map((x) => [-i * COACH - x, y, z]))

  const paintwork = { roughness: 0.32, metalness: 0.05, clearcoat: 1, clearcoatRoughness: 0.08, side: THREE.DoubleSide }
  const white = new THREE.MeshPhysicalMaterial({ color: '#f6f8fa', ...paintwork })
  const band = new THREE.MeshPhysicalMaterial({ color: livery, ...paintwork })
  const black = new THREE.MeshPhysicalMaterial({ color: '#07090c', roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.02 })
  const dark = new THREE.MeshStandardMaterial({ color: '#20252b', roughness: 0.8 })
  const steel = new THREE.MeshStandardMaterial({ color: '#c3c9cf', roughness: 0.28, metalness: 0.9 })

  add(loft(1, (t) => ({ x: -length * (1 - t), width: 1, height: 1, lift: 0 })), white)
  add(loft(60, (t) => ({
    x: t * NOSE,
    width: Math.max(0.02, (1 - t ** 3.2) ** 0.5),
    height: Math.max(0.03, 1 - 0.7 * t ** 1.9 - 0.27 * t ** 9),
    lift: 0.12 * t + 0.4 * t ** 9,
  })), new THREE.MeshPhysicalMaterial({ map: noseTexture(livery), ...paintwork, roughness: 0.2 }))

  // Bands along the whole train
  const stripe = (h, y, material) => add(new THREE.BoxGeometry(length, h, 0.02), material, -length / 2, y, SIDE)
  stripe(0.34, 0.42, band)
  stripe(0.05, 0.68, band)
  stripe(0.06, -0.2, dark)
  // The joints between the coaches, with bellows
  repeat(new THREE.BoxGeometry(0.16, 3.3, 0.06), dark, each([COACH], 1.05, SIDE - 0.02))

  // Windows: one dark band of glass, with the lit coach behind it
  const glassShape = new THREE.Shape()
  const [gw, gh, r] = [1.98, 0.52, 0.14]
  glassShape.moveTo(-gw + r, -gh).lineTo(gw - r, -gh).quadraticCurveTo(gw, -gh, gw, -gh + r).lineTo(gw, gh - r)
    .quadraticCurveTo(gw, gh, gw - r, gh).lineTo(-gw + r, gh).quadraticCurveTo(-gw, gh, -gw, gh - r).lineTo(-gw, -gh + r).quadraticCurveTo(-gw, -gh, -gw + r, -gh)
  repeat(new THREE.ShapeGeometry(glassShape), black, each([3.78], 1.56, SIDE + 0.012))
  const pane = new THREE.PlaneGeometry(1.16, 0.88)
  SUITS.forEach((look, v) => {
    const map = windowTexture(look)
    const glass = new THREE.MeshPhysicalMaterial({ map, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: 0.22, roughness: 0.05, clearcoat: 1, clearcoatRoughness: 0.02 })
    const places = each([2.5, 3.78, 5.06], 1.56, SIDE + 0.018).filter((_, i) => (i * 7 + Math.floor(i / 3)) % SUITS.length === v)
    repeat(pane, glass, places)
  })

  // Doors: two leaves slide apart in front of the lit entrance
  const entrance = new THREE.MeshBasicMaterial({ map: entranceTexture() })
  repeat(new THREE.PlaneGeometry(1.14, 2.14), entrance, each([0.95], 1.04, SIDE + 0.012))
  const leaf = mergeGeometries([new THREE.BoxGeometry(0.56, 2.14, 0.035)])
  const frame = [[0.95 - 0.61, 1.05], [0.95 + 0.61, 1.05]].flatMap(([x, y]) => each([x], y, SIDE + 0.02))
  repeat(new THREE.BoxGeometry(0.05, 2.26, 0.05), dark, frame)
  repeat(new THREE.BoxGeometry(1.27, 0.05, 0.05), dark, each([0.95], 2.16, SIDE + 0.02))
  repeat(new THREE.BoxGeometry(1.2, 0.05, 0.22), steel, each([0.95], -0.06, SIDE + 0.08))
  const leaves = [-1, 1].map((s) => {
    const g = new THREE.Group()
    const stay = train
    const parts = [
      repeat(leaf, band, each([0.95 - s * 0.283], 1.04, SIDE + 0.04)),
      repeat(new THREE.PlaneGeometry(0.34, 0.98), black, each([0.95 - s * 0.283], 1.5, SIDE + 0.06)),
      repeat(new THREE.BoxGeometry(0.025, 0.5, 0.05), steel, each([0.95 - s * 0.07], 0.92, SIDE + 0.075)),
    ]
    g.add(...parts)
    stay.add(g)
    return { g, s }
  })

  // The display over the windows of every coach
  coaches.forEach((coach, i) => {
    const map = displayTexture(coach)
    add(new THREE.BoxGeometry(3.5, 0.66, 0.1), dark, -i * COACH - 3.78, 2.47, SIDE + 0.01)
    const text = add(new THREE.PlaneGeometry(3.4, 0.585), new THREE.MeshBasicMaterial({ map, toneMapped: false }), -i * COACH - 3.78, 2.47, SIDE + 0.065)
    text.castShadow = false
  })

  // Roof equipment, and running gear under the floor
  repeat(new THREE.BoxGeometry(2.6, 0.26, 1.5), new THREE.MeshStandardMaterial({ color: '#b6bdc4', roughness: 0.6 }), each([3], 3.4, 0))
  repeat(new THREE.BoxGeometry(2, 0.5, 2.3), dark, each([1.4, 4.6], -0.72, 0))

  // Front lights
  const lamp = new THREE.MeshBasicMaterial({ color: '#fffbe8', toneMapped: false })
  const lamps = [0.6, -0.6].map((z) => {
    const m = add(new THREE.SphereGeometry(0.1, 20, 14), lamp, NOSE - 0.72, 0.28, z)
    m.scale.set(0.6, 0.55, 1.6)
    m.castShadow = false
    return m.position
  })

  return {
    train,
    lamps,
    openDoors(open) {
      for (const { g, s } of leaves) g.position.x = s * open * 0.5
    },
    /** Which coach is at a point of the train, or -1. */
    coachAt({ x }) {
      const i = Math.floor(-x / COACH)
      return i >= 0 && i < coaches.length ? i : -1
    },
  }
}
