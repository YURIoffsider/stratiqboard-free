import { Canvas, useThree, type ThreeEvent } from '@react-three/fiber'
import { OrbitControls, Line } from '@react-three/drei'
import { useEffect, useRef, useState } from 'react'
import type { ElementRef } from 'react'
import * as THREE from 'three'
import { SoccerField } from './SoccerField'
import PitchZones from './PitchZones'
import { PlayerPiece } from './PlayerPiece'
import { Label } from './Label'
import { DrawingLine } from './DrawingLine'
import { getPitchDimensions } from '../board/pitch-dimensions'
import type {
  Board,
  CameraView,
  Display,
  GroundPoint,
  Piece,
  Tool,
} from '../board/board'
import type { LocalDrawing, Point3D } from '../types'

interface Props {
  board: Board
  view: CameraView
  display: Display
  selected: string | null
  tool: Tool
  drawingColor: string
  cameraReset: number
  locked: boolean
  eyePlayer: Piece | undefined
  onSelect: (id: string) => void
  onMove: (point: GroundPoint) => void
  onDraw: (points: Point3D[]) => void
  onShiftDrawing: (id: string, offset: GroundPoint) => void
}

function Camera({ view, board, eyePlayer, cameraReset, locked, tool }: Props) {
  const { camera, size, invalidate } = useThree()
  const controls = useRef<ElementRef<typeof OrbitControls>>(null)
  const subject = view === 'player' ? eyePlayer : undefined
  useEffect(() => {
    const orbit = controls.current
    if (!orbit) return
    const pitch = getPitchDimensions(board.mode)
    const aspect = size.width / Math.max(size.height, 1)
    const range = Math.max(pitch.width, pitch.length / aspect) * 1.25
    if (subject) {
      const heading = (subject.heading * Math.PI) / 180
      const height = subject.height / 100
      camera.position.set(subject.x, height, subject.z)
      orbit.target.set(
        subject.x + Math.sin(heading) * 15,
        height - 0.22,
        subject.z - Math.cos(heading) * 15,
      )
    } else {
      orbit.target.set(0, 0, 0)
      if (view === 'top') camera.position.set(0, range * 1.24, 0.01)
      else camera.position.set(0, range * 1.05, range * 0.88)
    }
    camera.lookAt(orbit.target)
    orbit.update()
    invalidate()
  }, [
    view,
    board.mode,
    subject,
    camera,
    cameraReset,
    size.width,
    size.height,
    invalidate,
  ])
  return (
    <OrbitControls
      ref={controls}
      makeDefault
      enabled={!locked && tool === 'select' && view !== 'player'}
      enableDamping={false}
      minDistance={4}
      maxDistance={370}
      maxPolarAngle={Math.PI * 0.47}
      enableRotate={view === 'orbit'}
    />
  )
}

function ArrowTip({ drawing }: { drawing: LocalDrawing }) {
  const [start, end] = drawing.points
  const angle = Math.atan2(end.z - start.z, end.x - start.x)
  const length = Math.min(
    2.2,
    Math.hypot(end.x - start.x, end.z - start.z) * 0.4,
  )
  return (
    <Line
      points={[
        [
          end.x - length * Math.cos(angle - 0.48),
          0.19,
          end.z - length * Math.sin(angle - 0.48),
        ],
        [end.x, 0.19, end.z],
        [
          end.x - length * Math.cos(angle + 0.48),
          0.19,
          end.z - length * Math.sin(angle + 0.48),
        ],
      ]}
      color={drawing.color}
      lineWidth={3}
    />
  )
}

function Scene(props: Props) {
  const {
    board,
    display,
    selected,
    tool,
    onDraw,
    onMove,
    onSelect,
    onShiftDrawing,
  } = props
  const pitch = getPitchDimensions(board.mode)
  const [preview, setPreview] = useState<Point3D[]>([])
  const stroke = useRef<{ id: number; points: Point3D[] } | null>(null)
  const { gl } = useThree()
  useEffect(() => {
    const cancel = () => {
      stroke.current = null
      setPreview([])
    }
    cancel()
    const el = gl.domElement
    el.addEventListener('lostpointercapture', cancel)
    el.addEventListener('pointercancel', cancel)
    return () => {
      el.removeEventListener('lostpointercapture', cancel)
      el.removeEventListener('pointercancel', cancel)
    }
  }, [tool, board.mode, gl])

  function ground(e: ThreeEvent<PointerEvent>): Point3D {
    const hit =
      e.ray.intersectPlane(
        new THREE.Plane(new THREE.Vector3(0, 1, 0), 0),
        new THREE.Vector3(),
      ) ?? e.point
    return {
      x: THREE.MathUtils.clamp(hit.x, -pitch.length / 2, pitch.length / 2),
      y: 0.16,
      z: THREE.MathUtils.clamp(hit.z, -pitch.width / 2, pitch.width / 2),
    }
  }
  function start(e: ThreeEvent<PointerEvent>) {
    if (tool === 'select' || e.button !== 0 || stroke.current) return
    e.stopPropagation()
    const point = ground(e)
    if (tool === 'text') {
      onDraw([point])
      return
    }
    stroke.current = { id: e.pointerId, points: [point] }
    const captureTarget = e.target as Element | null
    captureTarget?.setPointerCapture(e.pointerId)
  }
  function extend(e: ThreeEvent<PointerEvent>) {
    const current = stroke.current
    if (!current || current.id !== e.pointerId) return
    const point = ground(e)
    const previous = current.points[current.points.length - 1]
    if (Math.hypot(point.x - previous.x, point.z - previous.z) < 0.16) return
    current.points =
      tool === 'pen' ? [...current.points, point] : [current.points[0], point]
    setPreview(current.points)
  }
  function finish(e: ThreeEvent<PointerEvent>) {
    const current = stroke.current
    if (!current || current.id !== e.pointerId) return
    const end = ground(e)
    const points =
      tool === 'pen' ? [...current.points, end] : [current.points[0], end]
    stroke.current = null
    setPreview([])
    const target = e.target as Element | null
    if (target?.hasPointerCapture(e.pointerId))
      target.releasePointerCapture(e.pointerId)
    if (
      points.length > 2 ||
      Math.hypot(end.x - points[0].x, end.z - points[0].z) > 0.2
    )
      onDraw(points)
  }
  const zones = {
    attacking: '#e3564b',
    middle: '#e4ba48',
    defensive: '#498bc6',
  }
  const pieceSize = board.mode === '11v11' ? 1.02 : 0.79
  function select(e: ThreeEvent<MouseEvent>, id: string) {
    if (tool !== 'select' || e.delta > 4) return
    e.stopPropagation()
    onSelect(id)
  }
  return (
    <>
      <color attach="background" args={['#172c26']} />
      <ambientLight intensity={1.85} />
      <directionalLight position={[0, 75, 38]} intensity={2.1} />
      <Camera {...props} />
      <SoccerField
        width={pitch.length}
        height={pitch.width}
        pitchMode={board.mode}
        pitchColor={display.pitchColor}
        showGrid={display.grid}
        showMarkings={display.markings}
        gridColor="#438155"
        onPointerDown={start}
        onPointerMove={extend}
        onPointerUp={finish}
        onClick={(e: ThreeEvent<MouseEvent>) => {
          if (tool === 'select' && e.delta < 5) onMove(e.point)
        }}
      />
      {(['3zones', '5lanes'] as const).map((mode) => (
        <PitchZones
          key={mode}
          mode={mode}
          isVisible={mode === '3zones' ? display.thirds : display.lanes}
          colors={zones}
          pitchMode={board.mode}
          pitchLength={pitch.length}
          pitchWidth={pitch.width}
        />
      ))}
      {board.players.map((p) => {
        if (props.view === 'player' && props.eyePlayer?.id === p.id) return null
        return (
          <group
            key={p.id}
            position={[p.x, 0, p.z]}
            onClick={(e) => select(e, p.id)}
          >
            <group rotation={[0, (-p.heading * Math.PI) / 180, 0]}>
              <PlayerPiece
                playerColor={board.colors[p.side]}
                playerSize={(pieceSize * p.height) / 175}
              />
              {display.directions && (
                <Line
                  points={[
                    [-0.46, 0.2, -2.1],
                    [0, 0.2, -2.8],
                    [0.46, 0.2, -2.1],
                  ]}
                  color="white"
                  lineWidth={2}
                />
              )}
            </group>
            {selected === p.id && (
              <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.14, 0]}>
                <ringGeometry args={[pieceSize * 1.35, pieceSize * 1.65, 32]} />
                <meshBasicMaterial color="#ffdf68" />
              </mesh>
            )}
            {display.labels && (
              <Label
                text={p.name ? p.number + ' ' + p.name : String(p.number)}
                height={pieceSize * 2.25}
                size={pieceSize * 2.3}
              />
            )}
          </group>
        )
      })}
      <group
        position={[board.ball.x, 0.65, board.ball.z]}
        onClick={(e) => select(e, 'ball')}
      >
        <mesh>
          <icosahedronGeometry args={[0.65, 1]} />
          <meshStandardMaterial color="white" flatShading />
        </mesh>
        <mesh>
          <icosahedronGeometry args={[0.67, 0]} />
          <meshBasicMaterial color="#34443b" wireframe />
        </mesh>
        {selected === 'ball' && (
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.46, 0]}>
            <ringGeometry args={[0.8, 1, 32]} />
            <meshBasicMaterial color="#ffdf68" />
          </mesh>
        )}
      </group>
      {board.drawings.map((d) =>
        d.type === 'text' ? (
          <group
            key={d.id}
            position={[d.points[0].x, 0, d.points[0].z]}
            onClick={(e) => select(e, d.id)}
          >
            <Label text={d.text || ''} color={d.color} height={1} size={2.4} />
          </group>
        ) : (
          <group key={d.id}>
            <DrawingLine
              drawing={d}
              isSelected={selected === d.id}
              disableInteraction={tool !== 'select'}
              onClick={(id) => {
                onSelect(id)
                return true
              }}
              onDragEnd={onShiftDrawing}
            />
            {d.type === 'arrow' && <ArrowTip drawing={d} />}
          </group>
        ),
      )}
      {preview.length > 1 && (
        <Line
          points={preview.map((p) => [p.x, 0.25, p.z])}
          color={props.drawingColor}
          lineWidth={2}
        />
      )}
    </>
  )
}

export function BoardView(props: Props) {
  return (
    <Canvas
      frameloop="demand"
      dpr={[1, 1.75]}
      camera={{ fov: 49, near: 0.1, far: 650 }}
      gl={{ antialias: true }}
      fallback={<p>3D表示にはWebGLが必要です。</p>}
    >
      <Scene {...props} />
    </Canvas>
  )
}
