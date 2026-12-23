import * as THREE from 'three'

export const mat = (color, roughness = 0.7, extra) => new THREE.MeshPhysicalMaterial({ color, roughness, ...extra })

export function mesh(parent, geometry, material, [x, y, z] = [0, 0, 0], [sx, sy, sz] = [1, 1, 1]) {
  const m = new THREE.Mesh(geometry, material)
  m.position.set(x, y, z)
  m.scale.set(sx, sy, sz)
  m.castShadow = true
  m.receiveShadow = true
  parent.add(m)
  return m
}

export const group = (parent, x, y, z) => {
  const g = new THREE.Group()
  g.position.set(x, y, z)
  parent.add(g)
  return g
}

export const ball = new THREE.SphereGeometry(1, 40, 28)
export const HEAD = [0.4, 0.42, 0.38]

/** The iris is painted once per colour: a dark ring, bright streaks and a deep pupil. */
function irisTexture(color) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 128
  const c = canvas.getContext('2d')
  const light = new THREE.Color(color).lerp(new THREE.Color('#ffffff'), 0.35).getStyle()
  const glow = c.createRadialGradient(64, 78, 8, 64, 64, 62)
  glow.addColorStop(0, light)
  glow.addColorStop(0.7, color)
  glow.addColorStop(1, '#160c08')
  c.fillStyle = glow
  c.fillRect(0, 0, 128, 128)
  c.strokeStyle = light
  c.globalAlpha = 0.35
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * Math.PI * 2
    c.beginPath()
    c.moveTo(64 + Math.cos(a) * 28, 64 + Math.sin(a) * 28)
    c.lineTo(64 + Math.cos(a) * 50, 64 + Math.sin(a) * 50)
    c.stroke()
  }
  c.globalAlpha = 1
  c.fillStyle = '#080506'
  c.beginPath()
  c.arc(64, 64, 27, 0, 7)
  c.fill()
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

function eye(head, side, skin, iris) {
  const socket = group(head, side * 0.155, 0.0, 0.305)
  mesh(socket, ball, mat('#ffffff', 0.12, { clearcoat: 1 }), [0, 0, 0], [0.112, 0.132, 0.07])
  const look = group(socket, 0, 0, 0)
  const disc = new THREE.CircleGeometry(0.088, 40)
  mesh(look, disc, new THREE.MeshBasicMaterial({ map: irisTexture(iris), toneMapped: false }), [0, 0, 0.0725]).castShadow = false
  const shine = new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false })
  mesh(look, new THREE.CircleGeometry(0.026, 20), shine, [0.03, 0.036, 0.077]).castShadow = false
  mesh(look, new THREE.CircleGeometry(0.012, 14), shine, [-0.028, -0.032, 0.077]).castShadow = false
  // The lid is a skin-coloured cap that rolls down over the eye
  const lid = group(socket, 0, 0, 0)
  mesh(lid, new THREE.SphereGeometry(1, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), skin, [0, 0, 0], [0.12, 0.14, 0.092])
  const lash = mesh(lid, new THREE.TorusGeometry(1, 0.075, 8, 28, Math.PI), mat('#1c1210'), [0, 0, 0], [0.12, 0.092, 0.092])
  lash.rotation.x = Math.PI / 2
  return { look, lid }
}

const cap = (head, hair) => {
  mesh(head, new THREE.SphereGeometry(1, 40, 24, 0, Math.PI * 2, 0, Math.PI * 0.52), hair, [0, 0.05, -0.035], [0.43, 0.42, 0.41]).rotation.x = -0.44
}
/** Hair combed from the parting to one side. */
const sweep = (head, hair, [x, y, z], [w, h, d], lean) => {
  mesh(head, ball, hair, [x, y, z], [w, h, d]).rotation.z = lean
}

export const hairStyles = {
  bun(head, hair) {
    cap(head, hair)
    for (const s of [-1, 1]) {
      sweep(head, hair, [s * 0.19, 0.31, 0.17], [0.24, 0.085, 0.17], s * -0.52)
      sweep(head, hair, [s * 0.375, 0.08, 0.02], [0.05, 0.17, 0.12], 0)
    }
    mesh(head, ball, hair, [0, 0.5, -0.17], [0.17, 0.15, 0.17])
    mesh(head, new THREE.TorusGeometry(0.115, 0.025, 10, 28), mat('#ffcc1a'), [0, 0.42, -0.14]).rotation.x = Math.PI / 2 - 0.3
  },
  combed(head, hair) {
    cap(head, hair)
    sweep(head, hair, [0.09, 0.365, 0.15], [0.31, 0.1, 0.2], -0.2)
    sweep(head, hair, [-0.28, 0.29, 0.13], [0.13, 0.08, 0.18], 0.75)
    for (const s of [-1, 1]) sweep(head, hair, [s * 0.38, 0.07, 0.01], [0.04, 0.15, 0.1], 0)
  },
  ponytail(head, hair) {
    cap(head, hair)
    sweep(head, hair, [-0.08, 0.345, 0.17], [0.3, 0.085, 0.17], 0.22)
    sweep(head, hair, [0.27, 0.28, 0.15], [0.13, 0.075, 0.16], -0.75)
    mesh(head, new THREE.TorusGeometry(0.075, 0.028, 10, 20), mat('#e2475b'), [0.36, -0.14, -0.2]).rotation.x = Math.PI / 2
    mesh(head, ball, hair, [0.36, -0.42, -0.14], [0.1, 0.32, 0.11])
    mesh(head, ball, hair, [0.24, 0.02, -0.28], [0.2, 0.2, 0.14])
  },
}

/** A small toy-like student in interview clothes. `pose` is 'ticket', 'talk' or 'folder'. */
export function makeStudent({ skin, hair, iris, style, pose, glasses, tie, ticket, resume }) {
  const root = new THREE.Group()
  const body = group(root, 0, 0, 0)
  const skinMat = mat(skin, 0.5, { sheen: 0.6, sheenColor: '#ff9d7a' })
  const hairMat = mat(hair, 0.35, { clearcoat: 0.4, clearcoatRoughness: 0.35 })
  const shirtMat = mat('#ffffff', 0.8)
  const legMat = mat('#15171d', 0.85)
  const leather = mat('#0d0e12', 0.25, { clearcoat: 0.8 })

  for (const s of [-1, 1]) {
    mesh(body, new THREE.CapsuleGeometry(0.095, 0.4, 8, 20), legMat, [s * 0.13, 0.37, 0])
    mesh(body, ball, leather, [s * 0.135, 0.085, 0.05], [0.11, 0.085, 0.18])
  }
  mesh(body, new THREE.CapsuleGeometry(0.235, 0.32, 10, 28), shirtMat, [0, 0.86, 0], [1, 1, 0.82])
  mesh(body, new THREE.CylinderGeometry(0.235, 0.245, 0.2, 28), shirtMat, [0, 0.66, 0], [1, 1, 0.82])
  mesh(body, new THREE.CylinderGeometry(0.085, 0.1, 0.16, 18), skinMat, [0, 1.2, 0])
  mesh(body, new THREE.CylinderGeometry(0.248, 0.25, 0.055, 32), leather, [0, 0.575, 0], [1, 1, 0.83])
  mesh(body, new THREE.BoxGeometry(0.07, 0.05, 0.02), mat('#e0b04a', 0.3), [0, 0.575, 0.207])
  mesh(body, ball, legMat, [0, 0.51, 0], [0.252, 0.12, 0.212])
  // Collar, button line and the tie
  for (const s of [-1, 1]) {
    const flap = mesh(body, new THREE.BoxGeometry(0.13, 0.075, 0.025), shirtMat, [s * 0.07, 1.115, 0.135])
    flap.rotation.set(-0.55, s * 0.35, s * 0.5)
  }
  const seam = mat('#cbd5e1', 0.9)
  mesh(body, new THREE.BoxGeometry(0.012, 0.42, 0.01), seam, [0.03, 0.8, 0.193]).castShadow = false
  for (const y of [0.68, 0.8, 0.92]) mesh(body, ball, seam, [0, y, 0.196], [0.013, 0.013, 0.008])
  if (tie) {
    const silk = mat(tie, 0.4)
    mesh(body, ball, silk, [0, 1.075, 0.172], [0.035, 0.03, 0.025])
    const blade = mesh(body, new THREE.ConeGeometry(0.062, 0.36, 4), silk, [0, 0.87, 0.2], [1, 1, 0.3])
    blade.rotation.set(0.03, 0, 0)
    mesh(body, new THREE.ConeGeometry(0.0625, 0.06, 4), silk, [0, 0.66, 0.206], [1, 1, 0.3]).rotation.z = Math.PI
  }

  const arm = (s) => {
    const shoulder = group(body, s * 0.25, 1.06, 0)
    mesh(shoulder, new THREE.CapsuleGeometry(0.075, 0.2, 8, 16), shirtMat, [0, -0.13, 0])
    const elbow = group(shoulder, 0, -0.27, 0)
    mesh(elbow, new THREE.CapsuleGeometry(0.066, 0.17, 8, 16), shirtMat, [0, -0.1, 0])
    mesh(elbow, new THREE.CylinderGeometry(0.074, 0.074, 0.05, 20), shirtMat, [0, -0.205, 0])
    const hand = group(elbow, 0, -0.27, 0)
    mesh(hand, ball, skinMat, [0, 0, 0], [0.078, 0.085, 0.062])
    return { shoulder, elbow, hand }
  }
  const left = arm(-1)
  const right = arm(1)
  left.shoulder.rotation.z = -0.16
  right.shoulder.rotation.z = 0.16

  const head = group(body, 0, 1.6, 0)
  mesh(head, ball, skinMat, [0, 0, 0], HEAD)
  mesh(head, ball, skinMat, [0, -0.13, 0.03], [0.34, 0.27, 0.32])
  for (const s of [-1, 1]) mesh(head, ball, skinMat, [s * 0.4, -0.03, 0], [0.055, 0.09, 0.06])
  mesh(head, ball, skinMat, [0, -0.085, 0.385], [0.036, 0.032, 0.036])
  const blush = new THREE.MeshBasicMaterial({ color: '#ff6f61', transparent: true, opacity: 0.22, depthWrite: false })
  for (const s of [-1, 1]) {
    const cheek = mesh(head, new THREE.CircleGeometry(0.062, 24), blush, [s * 0.235, -0.135, 0.318])
    cheek.rotation.y = s * 0.62
    cheek.castShadow = false
  }
  // An open smile: a dark half disc with a row of teeth
  const smile = group(head, 0, -0.17, 0.352)
  smile.rotation.x = 0.2
  mesh(smile, new THREE.CircleGeometry(0.092, 28, Math.PI, Math.PI), new THREE.MeshBasicMaterial({ color: '#6b1620' }), [0, 0, 0], [1, 0.78, 1]).castShadow = false
  mesh(smile, new THREE.PlaneGeometry(0.15, 0.022), new THREE.MeshBasicMaterial({ color: '#ffffff' }), [0, -0.012, 0.002]).castShadow = false

  const eyes = [eye(head, -1, skinMat, iris), eye(head, 1, skinMat, iris)]
  const brows = [-1, 1].map((s) => {
    const b = mesh(head, new THREE.CapsuleGeometry(0.017, 0.11, 6, 12), hairMat, [s * 0.16, 0.185, 0.345])
    b.rotation.z = Math.PI / 2 - s * 0.16
    return b
  })
  if (glasses) {
    const frame = mat('#111827', 0.25)
    for (const s of [-1, 1]) mesh(head, new THREE.TorusGeometry(0.135, 0.013, 10, 40), frame, [s * 0.158, 0, 0.392])
    mesh(head, new THREE.BoxGeometry(0.05, 0.014, 0.014), frame, [0, 0.02, 0.395])
  }
  hairStyles[style](head, hairMat)

  if (pose === 'ticket') {
    right.shoulder.rotation.set(-0.95, 0, 0.3)
    right.elbow.rotation.x = -1.35
    const t = mesh(right.hand, new THREE.BoxGeometry(0.62, 0.34, 0.012), [mat('#e9ddbd'), mat('#e9ddbd'), mat('#e9ddbd'), mat('#e9ddbd'), ticket, mat('#e9ddbd')], [0.06, -0.17, 0.06])
    t.rotation.set(2.3, 0, 0)
    t.userData.isTicket = true
  }
  if (pose === 'folder') {
    left.shoulder.rotation.set(-0.7, 0, -0.1)
    left.elbow.rotation.x = -1.3
    const cover = mat('#1e3a8a', 0.6)
    mesh(left.hand, new THREE.BoxGeometry(0.32, 0.4, 0.03), [cover, cover, cover, cover, resume, cover], [0.05, -0.13, 0.07]).rotation.x = 2
  }

  // The hand that is free: tickets and folders stay where they are
  const [raised, raisedSide] = pose === 'ticket' ? [left, -1] : [right, 1]
  let paper = null
  root.traverse((o) => { if (o.userData.isTicket) paper = o })
  let flip = 0
  const target = new THREE.Vector3()
  const seed = Math.random() * 5
  let cheer = 0
  let voice = 0

  return {
    root,
    cheer: () => { cheer = 1 },
    flipTicket: () => { flip = 1 },
    /** Where a speech bubble belongs. */
    crown: (out) => out.set(0, style === 'bun' ? 2.34 : 2.2, 0).add(root.position),
    /** Breathes, blinks, and turns head and eyes to `focus`. The one who is `talking` moves mouth and hands. */
    update(time, delta, focus, talking) {
      const t = time + seed
      cheer = Math.max(0, cheer - delta / 1.6)
      if (paper) {
        flip = Math.max(0, flip - delta / 0.8)
        paper.rotation.set(2.3, 0, 0)
        paper.rotateY(flip * flip * Math.PI * 4)
      }
      voice += ((talking ? 1 : 0) - voice) * Math.min(1, delta * 6)
      const word = Math.abs(Math.sin(t * 9) * Math.sin(t * 3.7 + 1))
      smile.scale.set(1 - voice * word * 0.2, 1 + voice * (word * 0.9 - 0.25), 1)

      const hop = Math.abs(Math.sin(cheer * Math.PI * 3)) * cheer
      body.position.y = hop * 0.28
      body.scale.y = 1 + Math.sin(t * 1.9) * 0.008 - hop * 0.02
      body.rotation.z = Math.sin(t * 0.8) * (0.012 + voice * 0.02)

      target.copy(focus)
      root.worldToLocal(target)
      const yaw = THREE.MathUtils.clamp(Math.atan2(target.x, target.z), -0.8, 0.8)
      const pitch = THREE.MathUtils.clamp(-Math.atan2(target.y - 1.6, Math.hypot(target.x, target.z)), -0.35, 0.3)
      const ease = Math.min(1, delta * 5)
      head.rotation.y += (yaw * 0.5 - head.rotation.y) * ease
      head.rotation.x += (pitch * 0.6 - head.rotation.x) * ease
      head.rotation.z = Math.sin(t * 0.7) * 0.03 + voice * Math.sin(t * 2.3) * 0.05
      const closed = Math.max(0, 1 - Math.abs((t % 3.7) - 0.12) / 0.1)
      for (const { look, lid } of eyes) {
        look.position.x += (THREE.MathUtils.clamp(yaw - head.rotation.y, -0.5, 0.5) * 0.06 - look.position.x) * ease
        look.position.y += (-THREE.MathUtils.clamp(pitch - head.rotation.x, -0.4, 0.4) * 0.06 - look.position.y) * ease
        lid.rotation.x = -1.0 + closed * 2
      }
      for (const b of brows) b.position.y = 0.185 + cheer * 0.03 + Math.sin(t * 0.6) * 0.004

      // Hands go up to cheer and move along with the words
      const up = Math.min(1, cheer * 3)
      const chat = pose === 'talk' ? 0.35 + voice * 0.65 : voice * 0.7
      raised.shoulder.rotation.x = -(1 - up) * chat * (0.5 + Math.sin(t * 2.6) * 0.14)
      raised.shoulder.rotation.z = raisedSide * (0.16 + up * 1.75)
      raised.elbow.rotation.x = -(1 - up) * chat * (1.35 + Math.sin(t * 3.4) * 0.3)
      raised.elbow.rotation.z = raisedSide * (up * (0.75 + Math.sin(t * 7) * 0.3) - (1 - up) * chat * 0.25)
    },
  }
}
