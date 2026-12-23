import * as THREE from 'three'

/** Three kinds of morning. Colours of the sky, the haze and the sunlight. */
export const MORNINGS = {
  clear: { top: '#1f66b8', low: '#b5d9f2', glow: '#fff3d6', cloud: 0.5, haze: '#c3dcee', near: 26, far: 150, sun: '#ffedc9', power: 4.6, soft: 0.62, sunAt: [-17, 11, 12] },
  golden: { top: '#3f74b8', low: '#ffe0b5', glow: '#ffc27d', cloud: 0.62, haze: '#f3dcc0', near: 22, far: 130, sun: '#ffdcae', power: 4.4, soft: 0.6, sunAt: [-21, 7, 11] },
  misty: { top: '#86a9c6', low: '#e6eef1', glow: '#fff6e2', cloud: 0.7, haze: '#dce6ea', near: 12, far: 80, sun: '#fff0d8', power: 3, soft: 0.95, sunAt: [-15, 12, 14] },
}

/** The sky, drawn by the graphics card: a soft gradient, a glow around the sun and slow clouds. */
export function makeSky({ top, low, glow, cloud }) {
  const material = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    toneMapped: false,
    uniforms: {
      top: { value: new THREE.Color(top) }, low: { value: new THREE.Color(low) }, glow: { value: new THREE.Color(glow) },
      cover: { value: cloud }, time: { value: 0 }, sun: { value: new THREE.Vector3(-0.75, 0.12, -0.65).normalize() },
    },
    vertexShader: 'varying vec3 dir; void main() { dir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `
      uniform vec3 top; uniform vec3 low; uniform vec3 glow; uniform vec3 sun; uniform float cover; uniform float time;
      varying vec3 dir;
      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p) {
        vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
      }
      float fbm(vec2 p) { float v = 0.0, a = 0.5; for (int i = 0; i < 6; i++) { v += a * noise(p); p = p * 2.03 + 17.1; a *= 0.5; } return v; }
      void main() {
        vec3 d = normalize(dir);
        float up = max(d.y, 0.0);
        vec3 color = mix(low, top, pow(smoothstep(0.0, 0.75, up), 0.6));
        float near = max(dot(d, sun), 0.0);
        color = mix(color, glow, 0.6 * pow(near, 11.0));
        vec2 p = d.xz / (up + 0.16) * vec2(1.1, 1.9) + time * 0.006;
        float shape = fbm(p + 0.6 * fbm(p * 1.7));
        float c = smoothstep(1.02 - cover, 1.42 - cover, shape) * smoothstep(0.02, 0.22, up);
        vec3 lit = mix(vec3(0.74, 0.79, 0.86), vec3(1.0), smoothstep(0.35, 0.75, fbm(p * 1.4 + 3.0)));
        color = mix(color, mix(lit, glow, 0.35 * near), c * 0.85);
        gl_FragColor = vec4(color, 1.0);
        #include <colorspace_fragment>
      }`,
  })
  return new THREE.Mesh(new THREE.SphereGeometry(300, 48, 32), material)
}

function random(seed) {
  let n = seed
  return () => { n = (n * 16807) % 2147483647; return n / 2147483647 }
}

function paint(w, h, draw, repeat) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  draw(canvas.getContext('2d'))
  const t = new THREE.CanvasTexture(canvas)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  if (repeat) t.repeat.set(...repeat)
  t.anisotropy = 12
  return t
}

/** Polished granite tiles: colour, and how shiny every tile is. */
function granite(repeat) {
  const next = random(5)
  const tiles = Array.from({ length: 16 }, () => next())
  const draw = (shine) => (c) => {
    for (let i = 0; i < 16; i++) {
      const x = (i % 4) * 256
      const y = Math.floor(i / 4) * 256
      const v = shine ? 78 + tiles[i] * 50 : 158 + tiles[i] * 16
      c.fillStyle = shine ? `rgb(${v},${v},${v})` : `rgb(${v},${v - 3},${v - 9})`
      c.fillRect(x, y, 256, 256)
      c.fillStyle = shine ? '#c8c8c8' : '#8b8780'
      c.fillRect(x, y, 256, 3)
      c.fillRect(x, y, 3, 256)
    }
    for (let i = 0; i < (shine ? 3000 : 42000); i++) {
      const v = 90 + next() * 130
      c.fillStyle = `rgba(${v},${v},${v},${shine ? 0.12 : 0.28})`
      c.fillRect(next() * 1024, next() * 1024, shine ? 14 : 2, shine ? 5 : 2)
    }
  }
  const map = paint(1024, 1024, draw(false), repeat)
  map.colorSpace = THREE.SRGBColorSpace
  return new THREE.MeshStandardMaterial({ map, roughnessMap: paint(1024, 1024, draw(true), repeat), roughness: 1, envMapIntensity: 0.9 })
}

/** The platform, the tracks with their overhead line, and the city in the haze. */
export function makeStation(scene) {
  const flat = (color, roughness = 0.9, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness })
  const place = new THREE.Object3D()
  const box = (w, h, d, material, x, y, z) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material)
    m.position.set(x, y, z)
    m.castShadow = m.receiveShadow = true
    scene.add(m)
    return m
  }
  const many = (geometry, material, count, set) => {
    const m = new THREE.InstancedMesh(geometry, material, count)
    for (let i = 0; i < count; i++) {
      place.rotation.set(0, 0, 0)
      place.scale.set(1, 1, 1)
      set(place, i)
      place.updateMatrix()
      m.setMatrixAt(i, place.matrix)
    }
    m.frustumCulled = false
    m.receiveShadow = true
    scene.add(m)
    return m
  }

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(170, 26), granite([53, 8]))
  floor.rotation.x = -Math.PI / 2
  floor.position.set(-45, 0, 12.45)
  floor.receiveShadow = true
  scene.add(floor)
  const edge = flat('#b9b5ac', 0.85)
  box(170, 1.1, 0.5, edge, -45, -0.55, -0.27)
  // Yellow tactile paving with its round studs
  box(170, 0.012, 0.5, flat('#e2a91b', 0.75), -45, 0.006, 0.72)
  many(new THREE.CylinderGeometry(0.028, 0.034, 0.014, 10), flat('#d39a12', 0.7), 1500, (o, i) => o.position.set(16 - Math.floor(i / 5) * 0.1, 0.018, 0.52 + (i % 5) * 0.1))
  box(170, 0.008, 0.09, flat('#f4f4f0', 0.7), -45, 0.004, 0.2)

  // Ballast, sleepers and rails
  const next = random(9)
  const stones = paint(512, 512, (c) => {
    c.fillStyle = '#7d766c'
    c.fillRect(0, 0, 512, 512)
    for (let i = 0; i < 5200; i++) {
      const v = 70 + next() * 110
      c.fillStyle = `rgb(${v + 6},${v},${v - 8})`
      c.beginPath()
      c.ellipse(next() * 512, next() * 512, 3 + next() * 4, 2 + next() * 3, next() * 3, 0, 7)
      c.fill()
    }
  }, [60, 8])
  stones.colorSpace = THREE.SRGBColorSpace
  const bed = new THREE.Mesh(new THREE.PlaneGeometry(170, 22), new THREE.MeshStandardMaterial({ map: stones, roughness: 1 }))
  bed.rotation.x = -Math.PI / 2
  bed.position.set(-45, -1.08, -11.5)
  bed.receiveShadow = true
  scene.add(bed)
  many(new THREE.BoxGeometry(0.26, 0.14, 2.5), flat('#a7a29a', 0.95), 480, (o, i) => o.position.set(32 - (i % 240) * 0.62, -1.03, i < 240 ? -2 : -7.2))
  const rail = flat('#a9a39b', 0.3, 0.85)
  for (const z of [-2.75, -1.25, -7.95, -6.45]) box(170, 0.14, 0.07, rail, -45, -0.9, z)

  // Masts and wires of the overhead line
  const mast = flat('#8d979f', 0.5, 0.6)
  for (let i = 0; i < 7; i++) {
    const x = 9 - i * 16
    box(0.2, 8, 0.2, mast, x, 2.9, -4.6)
    box(0.09, 0.09, 6.6, mast, x, 6.3, -4.6)
    box(0.07, 0.07, 5.2, mast, x, 5.6, -4.6)
  }
  const wire = new THREE.MeshBasicMaterial({ color: '#4d565e' })
  for (const [y, z] of [[5.35, -2], [6.15, -2], [5.35, -7.2], [6.15, -7.2]]) box(170, 0.022, 0.022, wire, -45, y, z).castShadow = false

  // The platform opposite, with its roof
  box(170, 1.1, 5, edge, -45, -0.55, -12.4)
  const roof = flat('#dfe4e8', 0.6)
  box(120, 0.16, 5.4, roof, -45, 4.15, -12.6)
  box(120, 0.34, 0.1, flat('#51606d', 0.5), -45, 4.05, -9.88)
  many(new THREE.CylinderGeometry(0.11, 0.13, 4.1, 16), flat('#7b8791', 0.45, 0.5), 20, (o, i) => o.position.set(12 - i * 6, 2, -12.6))

  // Trees and buildings, softened by the morning haze
  const leaf = random(31)
  const trees = many(new THREE.IcosahedronGeometry(1, 3), flat('#ffffff', 1), 420, (o, i) => {
    const tree = Math.floor(i / 6)
    const x = 26 - tree * 2.35 + (leaf() - 0.5) * 2.6
    o.position.set(x, 1.6 + leaf() * 3.6, -19 - (tree % 4) * 2.2 + leaf() * 1.4)
    o.scale.set(1 + leaf() * 0.9, 0.8 + leaf() * 0.7, 1 + leaf() * 0.8)
    o.rotation.set(leaf() * 3, leaf() * 3, 0)
  })
  const green = new THREE.Color()
  for (let i = 0; i < 420; i++) trees.setColorAt(i, green.setHSL(0.25 + leaf() * 0.06, 0.3 + leaf() * 0.14, 0.2 + leaf() * 0.12))
  // Uneven leaves instead of smooth balls
  const { position } = trees.geometry.attributes
  for (let i = 0; i < position.count; i++) {
    const k = 0.86 + 0.24 * Math.abs(Math.sin(position.getX(i) * 11.3 + position.getY(i) * 7.7) * Math.cos(position.getZ(i) * 9.1))
    position.setXYZ(i, position.getX(i) * k, position.getY(i) * k, position.getZ(i) * k)
  }
  trees.geometry.computeVertexNormals()

  const front = paint(256, 512, (c) => {
    c.fillStyle = '#d9d6cf'
    c.fillRect(0, 0, 256, 512)
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 6; x++) {
        const v = 95 + next() * 60
        c.fillStyle = `rgb(${v},${v + 14},${v + 28})`
        c.fillRect(12 + x * 41, 10 + y * 32, 27, 17)
        c.fillStyle = 'rgba(70,70,70,0.25)'
        c.fillRect(8 + x * 41, 28 + y * 32, 35, 3)
      }
    }
  })
  front.colorSpace = THREE.SRGBColorSpace
  const homes = many(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ map: front, roughness: 0.8 }), 44, (o, i) => {
    const h = 9 + next() * 19
    o.position.set(24 - i * 4.4 + next() * 2, h / 2 - 1, -48 - next() * 42)
    o.scale.set(6 + next() * 5, h, 7)
  })
  const tint = new THREE.Color()
  for (let i = 0; i < 44; i++) homes.setColorAt(i, tint.setHSL(0.08 + next() * 0.05, 0.12, 0.72 + next() * 0.2))
}
