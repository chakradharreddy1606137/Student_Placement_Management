import * as THREE from 'three'

export const FONT = "'Barlow Condensed', 'Arial Narrow', sans-serif"

/** A text painted on a small board. */
export function label(text, { width = 512, height = 128, color = '#ffffff', background, size = 0.78 } = {}) {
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
  texture.anisotropy = 16
  return texture
}
