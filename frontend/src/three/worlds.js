import * as THREE from 'three'
import { label } from './label'
import { makeRecruiter } from './recruiter'
import { makeStudent } from './student'

const matt = (color, roughness = 0.8, extra) => new THREE.MeshStandardMaterial({ color, roughness, ...extra })
const light = (color) => new THREE.MeshBasicMaterial({ color, toneMapped: false })

function builder(scene) {
  const add = (geometry, material, x = 0, y = 0, z = 0) => {
    const m = new THREE.Mesh(geometry, material)
    m.position.set(x, y, z)
    m.castShadow = m.receiveShadow = !material.isMeshBasicMaterial
    scene.add(m)
    return m
  }
  const box = (w, h, d, material, x, y, z) => add(new THREE.BoxGeometry(w, h, d), material, x, y, z)
  return { add, box }
}

/** Houses with lit windows, painted once. The picture can repeat, so a moving train never reaches its end. */
function skyline({ sky, house, lamp, tall, seed }) {
  let n = seed
  const random = () => { n = (n * 16807) % 2147483647; return n / 2147483647 }
  const canvas = document.createElement('canvas')
  canvas.width = 2048
  canvas.height = 512
  const c = canvas.getContext('2d')
  if (sky) {
    const g = c.createLinearGradient(0, 0, 0, 512)
    sky.forEach((color, i) => g.addColorStop(i / (sky.length - 1), color))
    c.fillStyle = g
    c.fillRect(0, 0, 2048, 512)
  }
  for (let x = 0; x < 2040;) {
    const w = Math.min(2048 - x, 70 + random() * 90)
    const h = 512 * tall * (0.45 + random() * 0.55)
    c.fillStyle = house
    c.fillRect(x, 512 - h, w - 6, h)
    c.fillStyle = lamp
    for (let wy = 512 - h + 16; wy < 500; wy += 26) {
      for (let wx = x + 12; wx < x + w - 22; wx += 22) if (random() < 0.42) c.fillRect(wx, wy, 10, 13)
    }
    x += w
  }
  const map = new THREE.CanvasTexture(canvas)
  map.colorSpace = THREE.SRGBColorSpace
  map.wrapS = THREE.RepeatWrapping
  return map
}

const MEN = { style: 'combed' }
const FRIENDS = [
  { skin: '#dba67c', hair: '#3a2017', iris: '#3f6b3a', style: 'ponytail', pose: 'talk' },
  { ...MEN, skin: '#a86a43', hair: '#15100f', iris: '#4a2a14', pose: 'talk', tie: '#9f1239' },
  { skin: '#c98a5e', hair: '#1d1412', iris: '#6b3f1d', style: 'bun', pose: 'talk' },
  { ...MEN, skin: '#8d5a3a', hair: '#15100f', iris: '#4a2a14', pose: 'talk', glasses: true, tie: '#1e3a8a' },
  { ...MEN, skin: '#c98a5e', hair: '#241712', iris: '#5b3417', pose: 'talk', tie: '#0f766e' },
]

/** Groups of people in talk. Everybody looks at the one who speaks, and now and then at the visitor. */
function conversation(scene, groups) {
  const eyes = new THREE.Vector3()
  const all = groups.map((group) => group.map(({ make, at: [x, y, z], turn }) => {
    const person = make()
    person.root.position.set(x, y, z)
    person.root.rotation.y = turn
    scene.add(person.root)
    return person
  }))
  return (time, delta, focus) => all.forEach((people, g) => {
    const speaker = Math.floor((time + g * 1.7) / 3.2) % people.length
    people.forEach((person, i) => {
      const other = i === speaker ? (i + 1) % people.length : speaker
      if ((time + i * 2.1 + g * 3.3) % 9 < 6.3 && people.length > 1) eyes.copy(people[other].root.position).setY(people[other].root.position.y + 1.6)
      else eyes.copy(focus)
      person.update(time, delta, eyes, i === speaker)
    })
  })
}
const student = (i, x, turn, z = 0) => ({ make: () => makeStudent(FRIENDS[i]), at: [x, 0, z], turn })
const officer = (look, x, turn, z = 0) => ({ make: () => makeRecruiter(look), at: [x, 0, z], turn })

function laptop({ box }, x, y, z, turn) {
  const grey = matt('#cbd5e1', 0.35, { metalness: 0.5 })
  const base = box(0.46, 0.025, 0.3, grey, x, y + 0.012, z)
  const lid = box(0.46, 0.3, 0.02, grey, 0, 0.15, 0.17)
  base.add(lid)
  lid.rotation.x = 0.3
  base.rotation.y = turn
}

function cup({ add }, x, y, z, color = '#ffffff') {
  add(new THREE.CylinderGeometry(0.055, 0.045, 0.13, 20), matt(color, 0.4), x, y + 0.065, z)
}

/** Inside the night express: friends share the journey while the city passes by. */
function coach(scene) {
  const b = builder(scene)
  const { add, box } = b
  const far = skyline({ sky: ['#5b9bd8', '#b9d9ef', '#ffe3b5'], house: '#a5b9ca', lamp: '#dde9f1', tall: 0.5, seed: 7 })
  const near = skyline({ house: '#7f98ad', lamp: '#d3e3ee', tall: 0.42, seed: 23 })
  far.repeat.x = 1.4
  add(new THREE.PlaneGeometry(34, 6), new THREE.MeshBasicMaterial({ map: far }), 0, 3, -9)
  add(new THREE.CircleGeometry(0.42, 40), light('#fff3cf'), 4.4, 3.55, -8.9)
  add(new THREE.PlaneGeometry(26, 4), new THREE.MeshBasicMaterial({ map: near, transparent: true }), 0, 2.3, -6)
  const posts = Array.from({ length: 3 }, (_, i) => {
    const post = new THREE.Group()
    const pole = new THREE.Mesh(new THREE.BoxGeometry(0.08, 5, 0.08), matt('#1a2540'))
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 12), light('#ffe9b0'))
    bulb.position.set(0.3, 2.45, 0)
    post.add(pole, bulb)
    post.position.set(0, 0.45, -3.4)
    scene.add(post)
    return { post, start: i * 8 }
  })

  const wall = matt('#27407f', 0.6)
  const trim = matt('#ffcc1a', 0.45)
  const silver = matt('#cbd5e1', 0.3, { metalness: 0.6 })
  box(26, 1.5, 0.16, wall, 0, 0.55, -1.15)
  box(26, 1.6, 0.16, wall, 0, 3.92, -1.15)
  box(26, 0.05, 0.18, trim, 0, 1.33, -1.14)
  box(26, 0.05, 0.18, trim, 0, 3.1, -1.14)
  box(26, 0.05, 0.4, silver, 0, 3.34, -0.9)
  for (let x = -11.2; x <= 11.2; x += 3.2) {
    box(0.42, 1.9, 0.16, wall, x, 2.2, -1.15)
    add(new THREE.CylinderGeometry(0.022, 0.022, 3.6, 12), silver, x + 0.32, 2, -0.95)
  }
  box(20, 0.05, 0.2, light('#fff3cf'), 0, 3.75, -0.6)

  // Seats with yellow head rests, and a table in front of every group
  const seat = matt('#c2452d', 0.85)
  for (let x = -7.6; x <= 7.7; x += 1.16) {
    add(new THREE.CapsuleGeometry(0.3, 0.62, 8, 20), seat, x, 1.02, -0.62).scale.set(1.5, 1, 0.5)
    box(0.6, 0.2, 0.06, trim, x, 1.36, -0.45)
  }
  const wood = matt('#e8c48a', 0.55)
  for (const x of [-2.75, 0.75, 4.2]) {
    box(2.7, 0.07, 0.75, wood, x, 0.72, 0.62)
    box(2.7, 0.03, 0.02, trim, x, 0.72, 1.005)
  }
  laptop(b, 0.75, 0.755, 0.7, 0.15)
  for (const [x, color] of [[-3.5, '#ffcc1a'], [-2.1, '#ffffff'], [1.75, '#2fa57a'], [4.9, '#ffffff']]) cup(b, x, 0.755, 0.72, color)
  for (const [x, turn, color] of [[-2.8, 0.3, '#1e3a8a'], [3.8, -0.2, '#9f1239']]) box(0.36, 0.05, 0.26, matt(color), x, 0.78, 0.72).rotation.y = turn

  const talk = conversation(scene, [
    [student(0, -3.4, 0.5), student(1, -2.2, -0.45)],
    [student(2, 0.15, 0.5), student(3, 1.4, -0.45)],
    [student(4, 4.2, -0.3)],
  ])
  return {
    background: '#b9d9ef',
    lights: { sky: '#fff6e4', ground: '#6b7690', soft: 1.5, key: '#fff0cf', strength: 2.2 },
    centre: { wide: 0, small: 0.75, login: -1 },
    update(time, delta, focus) {
      far.offset.x = (time * 0.006) % 1
      near.offset.x = (time * 0.03) % 1
      for (const { post, start } of posts) post.position.x = 12 - ((time * 7 + start) % 24)
      talk(time, delta, focus)
    },
  }
}

/** The interview hall of the companies: three tables, three students. */
function hall(scene) {
  const b = builder(scene)
  const { add, box } = b
  const cream = matt('#f1e4c6', 0.95)
  const maroon = matt('#7a1f2b', 0.6)
  const brass = matt('#d3a145', 0.35, { metalness: 0.5 })
  box(26, 6, 0.1, cream, 0, 2.6, -2.2)
  box(26, 1.35, 0.14, maroon, 0, 0.6, -2.16)
  box(26, 0.06, 0.2, brass, 0, 1.3, -2.12)
  const city = skyline({ sky: ['#8fc6ea', '#cfe7f3', '#fdf0cf'], house: '#a9bccb', lamp: '#dfe9ef', tall: 0.55, seed: 11 })
  // Arched windows between the tables
  for (const [i, x] of [-8.1, -4.9, -1.7, 1.7, 4.9, 8.1].entries()) {
    const shape = new THREE.Shape()
    shape.moveTo(-0.52, 0).lineTo(0.52, 0).lineTo(0.52, 0.85).absarc(0, 0.85, 0.52, 0, Math.PI)
    const pane = new THREE.ShapeGeometry(shape, 24)
    const { position, uv } = pane.attributes
    for (let k = 0; k < uv.count; k++) uv.setXY(k, 0.08 + i * 0.15 + position.getX(k) * 0.09, position.getY(k) / 1.5)
    add(pane, new THREE.MeshBasicMaterial({ map: city }), x, 1.5, -2.13)
    add(new THREE.TorusGeometry(0.54, 0.035, 10, 32, Math.PI), brass, x, 2.35, -2.12)
    for (const s of [-1, 1]) box(0.07, 0.86, 0.07, brass, x + s * 0.54, 1.92, -2.12)
    box(1.3, 0.08, 0.2, brass, x, 1.48, -2.08)
    box(0.03, 1.36, 0.03, brass, x, 2.18, -2.11)
    box(1.02, 0.03, 0.03, brass, x, 2.33, -2.11)
  }
  const leafMat = matt('#3f7d4c', 0.7)
  for (const x of [-1.72, 1.72, 5.4, -5.4]) {
    add(new THREE.CylinderGeometry(0.2, 0.15, 0.36, 24), brass, x, 0.95, -0.95)
    for (let i = 0; i < 9; i++) {
      const leaf = add(new THREE.SphereGeometry(1, 14, 10), leafMat, x + Math.cos(i * 2.4) * 0.15, 1.35 + (i % 3) * 0.13, -0.95 + Math.sin(i * 2.4) * 0.13)
      leaf.scale.set(0.07, 0.25, 0.035)
      leaf.rotation.set(Math.sin(i * 2.4) * 0.6, i * 2.4, -Math.cos(i * 2.4) * 0.6)
    }
  }
  const top = matt('#a8663a', 0.45)
  const tables = [-3.45, 0, 3.45]
  tables.forEach((x, i) => {
    box(2.6, 0.08, 0.85, top, x, 0.72, 0.62)
    box(2.5, 0.75, 0.06, maroon, x, 0.32, 0.98)
    box(2.6, 0.03, 0.02, brass, x, 0.72, 1.05)
    const sign = new THREE.MeshBasicMaterial({ map: label(`Interview ${i + 1}`, { width: 520, height: 120, color: '#5c1520', background: '#fff7e6', size: 0.74 }) })
    const plate = box(0.62, 0.15, 0.04, brass, x, 0.84, 0.95)
    plate.add(new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.13), sign))
    plate.children[0].position.z = 0.021
    laptop(b, x - 0.75, 0.76, 0.62, 0.35)
    cup(b, x + 0.95, 0.76, 0.66)
    box(0.24, 0.012, 0.32, matt('#ffffff'), x + 0.55, 0.768, 0.62).rotation.y = -0.25
  })
  const suits = [
    { suit: '#1f2937', tie: '#d3a145', skin: '#c98a5e', hair: '#15100f', style: 'combed', glasses: true },
    { suit: '#7a1f2b', skin: '#dba67c', hair: '#2a1810', style: 'ponytail' },
    { suit: '#334155', tie: '#b91c1c', skin: '#a86a43', hair: '#15100f', style: 'combed' },
  ]
  const guests = [2, 1, 0]
  return {
    background: '#f1e4c6',
    lights: { sky: '#fffaf0', ground: '#c9a77a', soft: 1.7, key: '#fff3dc', strength: 2 },
    centre: { wide: 0, small: 0, login: -1.725 },
    update: conversation(scene, tables.map((x, i) => [officer(suits[i], x - 0.6, 0.5), student(guests[i], x + 0.6, -0.5)])),
  }
}

/** The control room of the placement office: a model railway that really runs. */
function control(scene) {
  const b = builder(scene)
  const { add, box } = b
  const steel = matt('#12342a', 0.55)
  const green = light('#3ddc84')
  const amber = light('#ffb84d')
  const red = light('#ff6b5e')
  box(30, 7, 0.1, matt('#0a1f18', 0.9), 0, 2.6, -3)

  // The wall of screens: lines on the left, bars on the right
  const screen = (w, h, x, y, draw) => {
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(w * 220)
    canvas.height = Math.round(h * 220)
    const c = canvas.getContext('2d')
    c.fillStyle = '#04120d'
    c.fillRect(0, 0, canvas.width, canvas.height)
    draw(c, canvas.width, canvas.height)
    const map = new THREE.CanvasTexture(canvas)
    map.colorSpace = THREE.SRGBColorSpace
    box(w + 0.12, h + 0.12, 0.08, steel, x, y, -2.8)
    add(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map }), x, y, -2.75)
  }
  const lines = (seed) => (c, w, h) => {
    c.lineWidth = 7
    c.lineJoin = 'round'
    for (let i = 0; i < 4; i++) {
      const y = h * (0.18 + i * 0.21)
      const bend = h * 0.21 * ((i + seed) % 2 ? 1 : -1) * (i % 3 ? 1 : 0)
      c.strokeStyle = '#237a56'
      c.beginPath()
      c.moveTo(0, y)
      c.lineTo(w * 0.35, y)
      c.lineTo(w * 0.35 + Math.abs(bend), y + bend)
      c.lineTo(w, y + bend)
      c.stroke()
      for (let k = 0; k < 6; k++) {
        c.fillStyle = ['#3ddc84', '#3ddc84', '#ffb84d', '#3ddc84', '#ff6b5e'][(k * 3 + i + seed) % 5]
        c.beginPath()
        const x = w * (0.08 + k * 0.17)
        c.arc(x, x > w * 0.35 + Math.abs(bend) ? y + bend : x < w * 0.35 ? y : y + (bend * (x - w * 0.35)) / (Math.abs(bend) || 1), 12, 0, 7)
        c.fill()
      }
    }
  }
  const bars = (c, w, h) => {
    for (let i = 0; i < 9; i++) {
      const v = h * (0.25 + 0.5 * Math.abs(Math.sin(i * 1.9)))
      c.fillStyle = i % 4 === 2 ? '#ffb84d' : '#2fae6d'
      c.fillRect(w * (0.07 + i * 0.1), h * 0.88 - v, w * 0.06, v)
    }
  }
  screen(2.5, 1.35, -1.4, 2.35, lines(1))
  screen(2.5, 1.35, 1.4, 2.35, lines(2))
  screen(1.7, 1.35, 3.7, 2.35, bars)
  screen(2.5, 1.35, 6, 2.35, lines(3))
  screen(2.5, 1.35, -4.2, 2.35, bars)

  // The model railway
  const middle = 1.7
  box(6.4, 0.16, 1.7, steel, middle, 0.62, 0.75)
  box(6.4, 0.03, 0.03, green, middle, 0.68, 1.6)
  const loop = new THREE.CatmullRomCurve3([[-2.7, 0.55], [-1.4, 0.4], [0, 0.55], [1.5, 0.4], [2.7, 0.58], [2.85, 0.95], [2.4, 1.32], [0.9, 1.22], [-0.8, 1.34], [-2.4, 1.24], [-2.95, 0.9]].map(([x, z]) => new THREE.Vector3(middle + x, 0.725, z)), true)
  add(new THREE.TubeGeometry(loop, 200, 0.022, 8, true), green)
  const roof = matt('#ffcc1a', 0.5)
  const signals = []
  for (let i = 0; i < 9; i++) {
    const p = loop.getPointAt(i / 9)
    const z = p.z + (p.z > 0.9 ? -0.17 : 0.17)
    box(0.3, 0.09, 0.12, matt('#e8efe9', 0.6), p.x, 0.75, z)
    box(0.34, 0.025, 0.16, roof, p.x, 0.808, z)
    signals.push(add(new THREE.SphereGeometry(0.035, 14, 10), green, p.x + 0.23, 0.86, z))
    box(0.012, 0.13, 0.012, matt('#94a3b8'), p.x + 0.23, 0.78, z)
  }
  const blue = matt('#2f6fe0', 0.35)
  const trains = [0, 0.5].map((start) => Array.from({ length: 5 }, (_, k) => {
    const car = box(0.21, 0.11, 0.1, k ? blue : roof, 0, 0, 0)
    car.add(new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.035, 0.104), light('#ffe9b0')))
    car.children[0].position.y = 0.02
    return { car, start, back: k * 0.0258 }
  })).flat()

  const crew = [
    { suit: '#14532d', tie: '#ffb84d', skin: '#a86a43', hair: '#15100f', style: 'combed', headset: true },
    { suit: '#1f2937', skin: '#dba67c', hair: '#2a1810', style: 'ponytail', headset: true },
    { suit: '#0f3d3e', tie: '#3ddc84', skin: '#c98a5e', hair: '#241712', style: 'combed', glasses: true, headset: true },
  ]
  const talk = conversation(scene, [
    [officer(crew[0], middle - 1.9, 0.3, -0.45), officer(crew[1], middle, 0, -0.5), officer(crew[2], middle + 1.9, -0.3, -0.45)],
  ])
  const at = new THREE.Vector3()
  const ahead = new THREE.Vector3()
  return {
    background: '#08170f',
    lights: { sky: '#b9ffdc', ground: '#0c2a1f', soft: 0.75, key: '#fff0d8', strength: 1.7 },
    centre: { wide: 0, small: middle, login: middle },
    update(time, delta, focus) {
      for (const { car, start, back } of trains) {
        const t = (time * 0.035 + start - back + 2) % 1
        loop.getPointAt(t, at)
        loop.getPointAt((t + 0.004) % 1, ahead)
        car.position.set(at.x, 0.8, at.z)
        car.rotation.y = Math.atan2(at.z - ahead.z, ahead.x - at.x)
      }
      signals.forEach((s, i) => { s.material = [green, green, amber, green, red][Math.floor(time / 4 + i * 1.7) % 5] })
      talk(time, delta, focus)
    },
  }
}

export const WORLDS = { student: coach, company: hall, admin: control }
