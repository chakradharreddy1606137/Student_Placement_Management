import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { FONT } from './label'

// The photo shows the group from 0.45 m above the floor up to the tallest head
const WIDTH = 2.02
const HEIGHT = 1.484
const BOTTOM = 0.42

/** Gives the photo the light of the morning: sun from the right, a bright rim, and shade towards the planter. */
function relight(photo, { sun, haze }) {
  const { width: w, height: h } = photo
  const layer = (draw) => {
    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    const c = canvas.getContext('2d')
    draw(c)
    return canvas
  }
  const css = (color, alpha) => {
    const { r, g, b } = new THREE.Color(color).getRGB({}, THREE.SRGBColorSpace)
    return `rgba(${Math.round(r * 255)},${Math.round(g * 255)},${Math.round(b * 255)},${alpha})`
  }
  // The edge that looks to the sun: the outline without the same outline moved to the left
  const rim = layer((c) => {
    c.drawImage(photo, 0, 0)
    c.globalCompositeOperation = 'destination-out'
    c.filter = 'blur(3px)'
    c.drawImage(photo, -7, 5)
    c.filter = 'none'
    c.globalCompositeOperation = 'source-in'
    c.fillStyle = css(sun, 1)
    c.fillRect(0, 0, w, h)
  })
  return layer((c) => {
    c.drawImage(photo, 0, 0)
    c.globalCompositeOperation = 'source-atop'
    // Black suits outdoors are never fully black
    c.fillStyle = css(haze, 0.06)
    c.fillRect(0, 0, w, h)
    c.globalCompositeOperation = 'soft-light'
    const light = c.createLinearGradient(w, 0, 0, h * 0.5)
    light.addColorStop(0, css(sun, 0.36))
    light.addColorStop(0.55, css(sun, 0.2))
    light.addColorStop(1, 'rgba(40,60,95,0.3)')
    c.fillStyle = light
    c.fillRect(0, 0, w, h)
    c.globalCompositeOperation = 'source-atop'
    c.globalAlpha = 0.28
    c.drawImage(rim, 0, 0)
    c.globalAlpha = 1
    const shade = c.createLinearGradient(0, h * 0.6, 0, h)
    shade.addColorStop(0, 'rgba(12,16,24,0)')
    shade.addColorStop(1, 'rgba(12,16,24,0.6)')
    c.fillStyle = shade
    c.fillRect(0, 0, w, h)
    // Soft-light also paints outside the people: keep only the outline of the photo
    c.globalCompositeOperation = 'destination-in'
    c.drawImage(photo, 0, 0)
  })
}

function texture(canvas) {
  const map = new THREE.CanvasTexture(canvas)
  map.colorSpace = THREE.SRGBColorSpace
  map.anisotropy = 8
  return map
}

/** A soft dark spot where something heavy touches the floor. */
function contact(w, d) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 128
  const c = canvas.getContext('2d')
  c.filter = 'blur(12px)'
  c.fillStyle = 'rgba(10,12,18,0.75)'
  c.fillRect(26, 26, 76, 76)
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(canvas), transparent: true, depthWrite: false }))
  m.rotation.x = -Math.PI / 2
  m.position.y = 0.012
  return m
}

function signTexture(livery) {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 1024
  const c = canvas.getContext('2d')
  c.fillStyle = '#f4f6f8'
  c.fillRect(0, 0, 256, 1024)
  c.fillStyle = livery
  c.fillRect(0, 0, 256, 330)
  c.textAlign = 'center'
  c.fillStyle = '#ffffff'
  c.font = `600 46px ${FONT}`
  c.fillText('PLATFORM', 128, 66)
  c.font = `700 270px ${FONT}`
  c.fillText('1', 128, 292)
  c.fillStyle = '#16233a'
  c.font = `700 50px ${FONT}`
  ;['Campus', 'Placement', 'Express'].forEach((word, i) => c.fillText(word, 128, 420 + i * 56))
  c.fillStyle = livery
  c.fillRect(48, 566, 160, 6)
  return texture(canvas)
}

/**
 * The students of the photo, standing on the platform behind a planter. The photo bends a little, so the two in front
 * really are nearer than the three behind, and it throws a shadow.
 */
export function makeFriends(photo, morning, livery) {
  const root = new THREE.Group()
  const add = (geometry, material, x, y, z) => {
    const m = new THREE.Mesh(geometry, material)
    m.position.set(x, y, z)
    m.castShadow = m.receiveShadow = true
    root.add(m)
    return m
  }

  const shape = new THREE.PlaneGeometry(WIDTH, HEIGHT, 24, 1)
  const { position } = shape.attributes
  for (let i = 0; i < position.count; i++) position.setZ(i, 0.34 * (Math.abs(position.getX(i)) / (WIDTH / 2)) ** 2 - 0.12)
  const map = texture(relight(photo, morning))
  map.premultiplyAlpha = true
  const people = add(shape, new THREE.MeshBasicMaterial({ map, transparent: true, premultipliedAlpha: true, side: THREE.DoubleSide }), 0, BOTTOM + HEIGHT / 2, 0)
  people.receiveShadow = false
  people.renderOrder = 1
  people.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map, alphaTest: 0.5, side: THREE.DoubleSide })

  // The planter: stone, a steel edge, earth and a dense low hedge
  const stone = new THREE.MeshStandardMaterial({ color: '#8f8a82', roughness: 0.75 })
  const steel = new THREE.MeshStandardMaterial({ color: '#c7ccd1', roughness: 0.3, metalness: 0.85 })
  add(new RoundedBoxGeometry(2.5, 0.46, 0.44, 4, 0.03), stone, 0.02, 0.27, 0.56)
  add(new THREE.BoxGeometry(2.4, 0.06, 0.36), new THREE.MeshStandardMaterial({ color: '#2b2f34', roughness: 0.9 }), 0.02, 0.03, 0.56)
  add(new RoundedBoxGeometry(2.54, 0.035, 0.48, 3, 0.012), steel, 0.02, 0.505, 0.56)

  let n = 77
  const next = () => { n = (n * 16807) % 2147483647; return n / 2147483647 }
  const leaf = new THREE.Shape()
  leaf.moveTo(0, 0).quadraticCurveTo(0.024, 0.03, 0, 0.085).quadraticCurveTo(-0.024, 0.03, 0, 0)
  const leaves = new THREE.InstancedMesh(new THREE.ShapeGeometry(leaf, 4), new THREE.MeshStandardMaterial({ roughness: 0.6, side: THREE.DoubleSide }), 3600)
  const place = new THREE.Object3D()
  const green = new THREE.Color()
  for (let i = 0; i < leaves.count; i++) {
    const x = (next() - 0.5) * 2.4
    const across = (next() - 0.5) * 2
    const top = 0.17 + 0.035 * Math.sin(x * 7) + 0.03 * Math.sin(x * 17 + 2)
    const up = next()
    place.position.set(x + 0.02, 0.5 + up * top * Math.sqrt(1 - 0.75 * across * across), 0.56 + across * 0.21)
    place.rotation.set((next() - 0.5) * 2.2 + across * 0.7, next() * 6.3, (next() - 0.5) * 1.6)
    place.scale.setScalar(0.65 + next() * 0.6)
    place.updateMatrix()
    leaves.setMatrixAt(i, place.matrix)
    leaves.setColorAt(i, green.setHSL(0.24 + next() * 0.07, 0.3 + next() * 0.18, 0.08 + up * 0.15 + next() * 0.06))
  }
  leaves.receiveShadow = true
  root.add(leaves)

  // The platform sign covers the side where the photo ends
  const board = new THREE.MeshStandardMaterial({ map: signTexture(livery), roughness: 0.35 })
  const side = new THREE.MeshStandardMaterial({ color: '#d5dade', roughness: 0.35, metalness: 0.4 })
  add(new THREE.BoxGeometry(0.52, 2.2, 0.12), [side, side, side, side, board, side], -1.17, 1.14, 0.42)
  add(new THREE.BoxGeometry(0.62, 0.05, 0.26), steel, -1.17, 0.025, 0.42)

  const shade = contact(3.3, 1.2)
  shade.position.set(0, 0.012, 0.5)
  const feet = contact(2.7, 1.3)
  feet.position.set(0.1, 0.014, -0.1)
  root.add(shade, feet)
  return root
}
