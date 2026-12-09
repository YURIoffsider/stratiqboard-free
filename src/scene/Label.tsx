import { useEffect, useMemo } from 'react'
import * as THREE from 'three'

// Canvas text uses the system font, including Japanese player names, offline.
export function Label({
  text,
  height,
  size = 1.6,
  color = 'white',
}: {
  text: string
  height: number
  size?: number
  color?: string
}) {
  const { texture, aspect } = useMemo(() => {
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')!
    const font = 'bold 44px system-ui, sans-serif'
    ctx.font = font
    canvas.width = Math.ceil(ctx.measureText(text).width) + 20
    canvas.height = 64
    ctx.font = font
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.lineJoin = 'round'
    ctx.lineWidth = 6
    ctx.strokeStyle = '#192921'
    ctx.strokeText(text, canvas.width / 2, 33)
    ctx.fillStyle = color
    ctx.fillText(text, canvas.width / 2, 33)
    const texture = new THREE.CanvasTexture(canvas)
    texture.colorSpace = THREE.SRGBColorSpace
    return { texture, aspect: canvas.width / canvas.height }
  }, [text, color])
  useEffect(() => () => texture.dispose(), [texture])
  return (
    <sprite position={[0, height, 0]} scale={[size * aspect, size, 1]}>
      <spriteMaterial map={texture} transparent depthWrite={false} />
    </sprite>
  )
}
