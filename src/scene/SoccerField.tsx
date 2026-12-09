import React, { useRef, useMemo } from 'react'
import { Plane, Line, Circle } from '@react-three/drei'
import * as THREE from 'three'
import type { PitchMode } from '../types'
import { getPitchDimensions } from '../board/pitch-dimensions'

interface SoccerFieldProps {
  width?: number
  height?: number
  showGrid?: boolean
  showMarkings?: boolean
  fieldColor?: string
  pitchColor?: string
  lineColor?: string
  gridColor?: string
  onClick?: (event: any) => void
  onPointerDown?: (event: any) => void
  onPointerMove?: (event: any) => void
  onPointerUp?: (event: any) => void
  pitchMode?: PitchMode
  /** コーナーアークを表示する。 */
  showCornerArcs?: boolean
  /** ペナルティアークを描画するか。デフォルト false（同上）。 */
  showPenaltyArcs?: boolean
  /** ピッチ両端にゴールを表示する。 */
  showGoals?: boolean
}

export function SoccerField({
  width = 105,
  height = 68,
  showGrid = true,
  showMarkings = true,
  fieldColor = '#15803d',
  pitchColor,
  lineColor = '#ffffff',
  gridColor = '#14532d',
  onClick,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  pitchMode = '11v11',
  showCornerArcs = false,
  showPenaltyArcs = false,
  showGoals = true,
}: SoccerFieldProps) {
  const fieldRef = useRef<THREE.Group>(null)
  const dimensions = getPitchDimensions(pitchMode)

  // フィールドのマーキングを生成
  const fieldMarkings = useMemo(() => {
    if (!showMarkings) return []

    const markings: JSX.Element[] = []
    const halfWidth = width / 2
    const halfHeight = height / 2

    if (pitchMode === 'futsal') {
      return generateFutsalMarkings(width, height, lineColor, {
        showCornerArcs,
      })
    }

    if (pitchMode === 'society') {
      return generateSocietyMarkings(width, height, lineColor, dimensions, {
        showCornerArcs,
      })
    }

    if (pitchMode === 'beach') {
      return generateBeachMarkings(width, height, lineColor, dimensions, {
        showCornerArcs,
      })
    }

    // 外枠
    markings.push(
      <Line
        key="outline"
        points={[
          [-halfWidth, 0.05, -halfHeight],
          [halfWidth, 0.05, -halfHeight],
          [halfWidth, 0.05, halfHeight],
          [-halfWidth, 0.05, halfHeight],
          [-halfWidth, 0.05, -halfHeight],
        ]}
        color={lineColor}
        lineWidth={2}
      />,
    )

    // センターライン
    markings.push(
      <Line
        key="center-line"
        points={[
          [0, 0.05, -halfHeight],
          [0, 0.05, halfHeight],
        ]}
        color={lineColor}
        lineWidth={2}
      />,
    )

    // センターサークル
    const centerCirclePoints: [number, number, number][] = []
    for (let i = 0; i <= 64; i++) {
      const theta = (i / 64) * 2 * Math.PI
      centerCirclePoints.push([
        Math.cos(theta) * dimensions.centerCircleRadius,
        0.05,
        Math.sin(theta) * dimensions.centerCircleRadius,
      ])
    }
    markings.push(
      <Line
        key="center-circle"
        points={centerCirclePoints}
        color={lineColor}
        lineWidth={2}
      />,
    )

    // センタースポット
    markings.push(
      <Circle
        key="center-spot"
        args={[0.5, 16]}
        position={[0, 0.02, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <meshBasicMaterial color={lineColor} />
      </Circle>,
    )

    // ペナルティエリア（左）
    const leftPenaltyArea = {
      x: -halfWidth,
      z: -dimensions.penaltyAreaWidth / 2,
      width: dimensions.penaltyAreaHeight,
      height: dimensions.penaltyAreaWidth,
    }

    markings.push(
      <Line
        key="left-penalty-area"
        points={[
          [leftPenaltyArea.x, 0.05, leftPenaltyArea.z],
          [leftPenaltyArea.x + leftPenaltyArea.width, 0.05, leftPenaltyArea.z],
          [
            leftPenaltyArea.x + leftPenaltyArea.width,
            0.05,
            leftPenaltyArea.z + leftPenaltyArea.height,
          ],
          [leftPenaltyArea.x, 0.05, leftPenaltyArea.z + leftPenaltyArea.height],
          [leftPenaltyArea.x, 0.05, leftPenaltyArea.z],
        ]}
        color={lineColor}
        lineWidth={2}
      />,
    )

    // ペナルティエリア（右）
    const rightPenaltyArea = {
      x: halfWidth - dimensions.penaltyAreaHeight,
      z: -dimensions.penaltyAreaWidth / 2,
      width: dimensions.penaltyAreaHeight,
      height: dimensions.penaltyAreaWidth,
    }

    markings.push(
      <Line
        key="right-penalty-area"
        points={[
          [rightPenaltyArea.x, 0.05, rightPenaltyArea.z],
          [
            rightPenaltyArea.x + rightPenaltyArea.width,
            0.05,
            rightPenaltyArea.z,
          ],
          [
            rightPenaltyArea.x + rightPenaltyArea.width,
            0.05,
            rightPenaltyArea.z + rightPenaltyArea.height,
          ],
          [
            rightPenaltyArea.x,
            0.05,
            rightPenaltyArea.z + rightPenaltyArea.height,
          ],
          [rightPenaltyArea.x, 0.05, rightPenaltyArea.z],
        ]}
        color={lineColor}
        lineWidth={2}
      />,
    )

    // ゴールエリア（左）
    const leftGoalArea = {
      x: -halfWidth,
      z: -dimensions.goalAreaWidth / 2,
      width: dimensions.goalAreaHeight,
      height: dimensions.goalAreaWidth,
    }

    markings.push(
      <Line
        key="left-goal-area"
        points={[
          [leftGoalArea.x, 0.05, leftGoalArea.z],
          [leftGoalArea.x + leftGoalArea.width, 0.05, leftGoalArea.z],
          [
            leftGoalArea.x + leftGoalArea.width,
            0.05,
            leftGoalArea.z + leftGoalArea.height,
          ],
          [leftGoalArea.x, 0.05, leftGoalArea.z + leftGoalArea.height],
          [leftGoalArea.x, 0.05, leftGoalArea.z],
        ]}
        color={lineColor}
        lineWidth={2}
      />,
    )

    // ゴールエリア（右）
    const rightGoalArea = {
      x: halfWidth - dimensions.goalAreaHeight,
      z: -dimensions.goalAreaWidth / 2,
      width: dimensions.goalAreaHeight,
      height: dimensions.goalAreaWidth,
    }

    markings.push(
      <Line
        key="right-goal-area"
        points={[
          [rightGoalArea.x, 0.05, rightGoalArea.z],
          [rightGoalArea.x + rightGoalArea.width, 0.05, rightGoalArea.z],
          [
            rightGoalArea.x + rightGoalArea.width,
            0.05,
            rightGoalArea.z + rightGoalArea.height,
          ],
          [rightGoalArea.x, 0.05, rightGoalArea.z + rightGoalArea.height],
          [rightGoalArea.x, 0.05, rightGoalArea.z],
        ]}
        color={lineColor}
        lineWidth={2}
      />,
    )

    // ペナルティスポット（左）
    markings.push(
      <Circle
        key="left-penalty-spot"
        args={[0.14, 16]}
        position={[-halfWidth + dimensions.penaltySpotDistance, 0.02, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <meshBasicMaterial color={lineColor} />
      </Circle>,
    )

    // ペナルティスポット（右）
    markings.push(
      <Circle
        key="right-penalty-spot"
        args={[0.14, 16]}
        position={[halfWidth - dimensions.penaltySpotDistance, 0.02, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <meshBasicMaterial color={lineColor} />
      </Circle>,
    )

    if (showPenaltyArcs) {
      // ペナルティアーク（左）
      const leftPenaltyAreaBoundary = -halfWidth + dimensions.penaltyAreaHeight
      const leftPenaltySpotX = -halfWidth + dimensions.penaltySpotDistance
      const leftArcAngle = Math.acos(
        (leftPenaltyAreaBoundary - leftPenaltySpotX) /
          dimensions.penaltyArcRadius,
      )

      const leftPenaltyArc = new THREE.EllipseCurve(
        leftPenaltySpotX,
        0,
        dimensions.penaltyArcRadius,
        dimensions.penaltyArcRadius,
        -leftArcAngle,
        leftArcAngle,
        false,
        0,
      )

      const leftArcPoints = leftPenaltyArc.getPoints(32)
      markings.push(
        <Line
          key="left-penalty-arc"
          points={leftArcPoints.map((point) => [point.x, 0.05, point.y])}
          color={lineColor}
          lineWidth={2}
        />,
      )

      // ペナルティアーク（右）
      const rightPenaltyAreaBoundary = halfWidth - dimensions.penaltyAreaHeight
      const rightPenaltySpotX = halfWidth - dimensions.penaltySpotDistance
      const rightArcAngle = Math.acos(
        (rightPenaltySpotX - rightPenaltyAreaBoundary) /
          dimensions.penaltyArcRadius,
      )

      const rightPenaltyArc = new THREE.EllipseCurve(
        rightPenaltySpotX,
        0,
        dimensions.penaltyArcRadius,
        dimensions.penaltyArcRadius,
        Math.PI - rightArcAngle,
        Math.PI + rightArcAngle,
        false,
        0,
      )

      const rightArcPoints = rightPenaltyArc.getPoints(32)
      markings.push(
        <Line
          key="right-penalty-arc"
          points={rightArcPoints.map((point) => [point.x, 0.05, point.y])}
          color={lineColor}
          lineWidth={2}
        />,
      )
    }

    if (showCornerArcs) {
      const cornerRadius = 1
      const corners = [
        [-halfWidth, -halfHeight],
        [halfWidth, -halfHeight],
        [halfWidth, halfHeight],
        [-halfWidth, halfHeight],
      ]

      corners.forEach((corner, index) => {
        const [cx, cz] = corner as [number, number]
        const cornerArc = new THREE.EllipseCurve(
          cx + (cx > 0 ? -cornerRadius : cornerRadius),
          cz + (cz > 0 ? -cornerRadius : cornerRadius),
          cornerRadius,
          cornerRadius,
          0,
          Math.PI / 2,
          false,
          (index * Math.PI) / 2,
        )

        const cornerPoints = cornerArc.getPoints(8)
        markings.push(
          <Line
            key={`corner-arc-${index}`}
            points={cornerPoints.map((point) => [point.x, 0.05, point.y])}
            color={lineColor}
            lineWidth={2}
          />,
        )
      })
    }

    return markings
  }, [
    width,
    height,
    showMarkings,
    lineColor,
    pitchMode,
    showCornerArcs,
    showPenaltyArcs,
  ])

  // グリッドを生成
  const gridLines = useMemo(() => {
    if (!showGrid) return []

    const lines: JSX.Element[] = []
    const gridSize = 5
    const halfWidth = width / 2
    const halfHeight = height / 2

    // 11人制の場合、グリッド線が中心を通るように調整
    if (pitchMode === '11v11') {
      // 縦線（中心から開始）
      for (let i = 0; i <= halfWidth / gridSize; i++) {
        const x = i * gridSize
        // 右側
        lines.push(
          <Line
            key={`vertical-right-${x}`}
            points={[
              [x, 0.02, -halfHeight],
              [x, 0.02, halfHeight],
            ]}
            color={gridColor}
            lineWidth={1}
            transparent
            opacity={0.3}
          />,
        )
        // 左側（0以外の場合のみ）
        if (i > 0) {
          lines.push(
            <Line
              key={`vertical-left-${x}`}
              points={[
                [-x, 0.02, -halfHeight],
                [-x, 0.02, halfHeight],
              ]}
              color={gridColor}
              lineWidth={1}
              transparent
              opacity={0.3}
            />,
          )
        }
      }

      // 横線（中心から開始）
      for (let i = 0; i <= halfHeight / gridSize; i++) {
        const z = i * gridSize
        // 上側
        lines.push(
          <Line
            key={`horizontal-up-${z}`}
            points={[
              [-halfWidth, 0.02, z],
              [halfWidth, 0.02, z],
            ]}
            color={gridColor}
            lineWidth={1}
            transparent
            opacity={0.3}
          />,
        )
        // 下側（0以外の場合のみ）
        if (i > 0) {
          lines.push(
            <Line
              key={`horizontal-down-${z}`}
              points={[
                [-halfWidth, 0.02, -z],
                [halfWidth, 0.02, -z],
              ]}
              color={gridColor}
              lineWidth={1}
              transparent
              opacity={0.3}
            />,
          )
        }
      }
    } else {
      // 8人制・フットサルの場合は従来通り
      // 縦線
      for (let x = -halfWidth; x <= halfWidth; x += gridSize) {
        lines.push(
          <Line
            key={`vertical-${x}`}
            points={[
              [x, 0.02, -halfHeight],
              [x, 0.02, halfHeight],
            ]}
            color={gridColor}
            lineWidth={1}
            transparent
            opacity={0.3}
          />,
        )
      }

      // 横線
      for (let z = -halfHeight; z <= halfHeight; z += gridSize) {
        lines.push(
          <Line
            key={`horizontal-${z}`}
            points={[
              [-halfWidth, 0.02, z],
              [halfWidth, 0.02, z],
            ]}
            color={gridColor}
            lineWidth={1}
            transparent
            opacity={0.3}
          />,
        )
      }
    }

    return lines
  }, [width, height, showGrid, gridColor, pitchMode])

  return (
    <group ref={fieldRef}>
      {/* フィールドの地面 */}
      <Plane
        args={[width, height]}
        position={[0, 0, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
        onClick={onClick ?? (() => {})}
        onPointerDown={onPointerDown ?? (() => {})}
        onPointerMove={onPointerMove ?? (() => {})}
        onPointerUp={onPointerUp ?? (() => {})}
      >
        <meshStandardMaterial color={pitchColor || fieldColor} />
      </Plane>

      {/* グリッド */}
      {gridLines}

      {/* フィールドマーキング */}
      {fieldMarkings}

      {/* === 左右ゴール（FIFA公式規格準拠）
          showGoals が有効な場合に描画 */}
      {showGoals && (
        <>
          {/* --- 左ゴール --- */}
          <group position={[-width / 2, 0, 0]}>
            {/* 前面 */}
            <mesh
              position={[
                0,
                dimensions.goalHeight / 2,
                -dimensions.goalWidth / 2,
              ]}
              castShadow
            >
              <cylinderGeometry
                args={[0.06, 0.06, dimensions.goalHeight, 16]}
              />
              <meshStandardMaterial color="#ffffff" />
            </mesh>
            <mesh
              position={[
                0,
                dimensions.goalHeight / 2,
                dimensions.goalWidth / 2,
              ]}
              castShadow
            >
              <cylinderGeometry
                args={[0.06, 0.06, dimensions.goalHeight, 16]}
              />
              <meshStandardMaterial color="#ffffff" />
            </mesh>
            <mesh
              position={[0, dimensions.goalHeight, 0]}
              rotation={[Math.PI / 2, 0, 0]}
              castShadow
            >
              <cylinderGeometry args={[0.06, 0.06, dimensions.goalWidth, 16]} />
              <meshStandardMaterial color="#ffffff" />
            </mesh>

            {/* 背面 */}
            <mesh
              position={[
                -1.5,
                dimensions.goalHeight / 2,
                -dimensions.goalWidth / 2 + 0.15,
              ]}
              castShadow
            >
              <cylinderGeometry
                args={[0.06, 0.06, dimensions.goalHeight, 16]}
              />
              <meshStandardMaterial color="#ffffff" />
            </mesh>
            <mesh
              position={[
                -1.5,
                dimensions.goalHeight / 2,
                dimensions.goalWidth / 2 - 0.15,
              ]}
              castShadow
            >
              <cylinderGeometry
                args={[0.06, 0.06, dimensions.goalHeight, 16]}
              />
              <meshStandardMaterial color="#ffffff" />
            </mesh>
            <mesh
              position={[-1.5, dimensions.goalHeight, 0]}
              rotation={[Math.PI / 2, 0, 0]}
              castShadow
            >
              <cylinderGeometry
                args={[0.06, 0.06, dimensions.goalWidth - 0.3, 16]}
              />
              <meshStandardMaterial color="#ffffff" />
            </mesh>

            {/* 天井バー */}
            <mesh
              position={[
                -0.75,
                dimensions.goalHeight,
                -dimensions.goalWidth / 2 + 0.075,
              ]}
              rotation={[0, 0, Math.PI / 2]}
              castShadow
            >
              <cylinderGeometry args={[0.06, 0.06, 1.5, 16]} />
              <meshStandardMaterial color="#ffffff" />
            </mesh>
            <mesh
              position={[
                -0.75,
                dimensions.goalHeight,
                dimensions.goalWidth / 2 - 0.075,
              ]}
              rotation={[0, 0, Math.PI / 2]}
              castShadow
            >
              <cylinderGeometry args={[0.06, 0.06, 1.5, 16]} />
              <meshStandardMaterial color="#ffffff" />
            </mesh>
          </group>

          {/* --- 右ゴール --- */}
          <group position={[width / 2, 0, 0]}>
            {/* 前面 */}
            <mesh
              position={[
                0,
                dimensions.goalHeight / 2,
                -dimensions.goalWidth / 2,
              ]}
              castShadow
            >
              <cylinderGeometry
                args={[0.06, 0.06, dimensions.goalHeight, 16]}
              />
              <meshStandardMaterial color="#ffffff" />
            </mesh>
            <mesh
              position={[
                0,
                dimensions.goalHeight / 2,
                dimensions.goalWidth / 2,
              ]}
              castShadow
            >
              <cylinderGeometry
                args={[0.06, 0.06, dimensions.goalHeight, 16]}
              />
              <meshStandardMaterial color="#ffffff" />
            </mesh>
            <mesh
              position={[0, dimensions.goalHeight, 0]}
              rotation={[Math.PI / 2, 0, 0]}
              castShadow
            >
              <cylinderGeometry args={[0.06, 0.06, dimensions.goalWidth, 16]} />
              <meshStandardMaterial color="#ffffff" />
            </mesh>

            {/* 背面 */}
            <mesh
              position={[
                1.5,
                dimensions.goalHeight / 2,
                -dimensions.goalWidth / 2 + 0.15,
              ]}
              castShadow
            >
              <cylinderGeometry
                args={[0.06, 0.06, dimensions.goalHeight, 16]}
              />
              <meshStandardMaterial color="#ffffff" />
            </mesh>
            <mesh
              position={[
                1.5,
                dimensions.goalHeight / 2,
                dimensions.goalWidth / 2 - 0.15,
              ]}
              castShadow
            >
              <cylinderGeometry
                args={[0.06, 0.06, dimensions.goalHeight, 16]}
              />
              <meshStandardMaterial color="#ffffff" />
            </mesh>
            <mesh
              position={[1.5, dimensions.goalHeight, 0]}
              rotation={[Math.PI / 2, 0, 0]}
              castShadow
            >
              <cylinderGeometry
                args={[0.06, 0.06, dimensions.goalWidth - 0.3, 16]}
              />
              <meshStandardMaterial color="#ffffff" />
            </mesh>

            {/* 天井バー */}
            <mesh
              position={[
                0.75,
                dimensions.goalHeight,
                -dimensions.goalWidth / 2 + 0.075,
              ]}
              rotation={[0, 0, Math.PI / 2]}
              castShadow
            >
              <cylinderGeometry args={[0.06, 0.06, 1.5, 16]} />
              <meshStandardMaterial color="#ffffff" />
            </mesh>
            <mesh
              position={[
                0.75,
                dimensions.goalHeight,
                dimensions.goalWidth / 2 - 0.075,
              ]}
              rotation={[0, 0, Math.PI / 2]}
              castShadow
            >
              <cylinderGeometry args={[0.06, 0.06, 1.5, 16]} />
              <meshStandardMaterial color="#ffffff" />
            </mesh>
          </group>
        </>
      )}
    </group>
  )
}

// フットサル用のマーキングを生成する関数
function generateFutsalMarkings(
  width: number,
  height: number,
  lineColor: string,
  options: { showCornerArcs?: boolean } = {},
): JSX.Element[] {
  const { showCornerArcs = false } = options
  const markings: JSX.Element[] = []
  const halfWidth = width / 2
  const halfHeight = height / 2

  // フットサルコート寸法
  const GOAL_WIDTH = 3.0
  const PENALTY_ARC_RADIUS = 6.0
  const FIRST_PENALTY_MARK = 6.0
  const PENALTY_MARK_RADIUS = 0.06
  const SECOND_PENALTY_MARK = 10.0
  const CENTER_CIRCLE_RADIUS = 3.0
  const CORNER_ARC_RADIUS = 0.25
  const SUBSTITUTION_ZONE_LENGTH = 5.0
  const SUBSTITUTION_ZONE_MARK_LENGTH = 0.8

  // 外周ライン
  markings.push(
    <Line
      key="outline"
      points={[
        [-halfWidth, 0.05, -halfHeight],
        [halfWidth, 0.05, -halfHeight],
        [halfWidth, 0.05, halfHeight],
        [-halfWidth, 0.05, halfHeight],
        [-halfWidth, 0.05, -halfHeight],
      ]}
      color={lineColor}
      lineWidth={2}
    />,
  )

  // ハーフウェーライン
  markings.push(
    <Line
      key="center-line"
      points={[
        [0, 0.05, -halfHeight],
        [0, 0.05, halfHeight],
      ]}
      color={lineColor}
      lineWidth={2}
    />,
  )

  // センターサークル
  const centerCirclePoints: [number, number, number][] = []
  for (let i = 0; i <= 64; i++) {
    const angle = (i / 64) * Math.PI * 2
    const x = Math.cos(angle) * CENTER_CIRCLE_RADIUS
    const z = Math.sin(angle) * CENTER_CIRCLE_RADIUS
    centerCirclePoints.push([x, 0.05, z])
  }
  markings.push(
    <Line
      key="center-circle"
      points={centerCirclePoints}
      color={lineColor}
      lineWidth={2}
    />,
  )

  // センタースポット
  const centerSpotPoints: [number, number, number][] = []
  for (let i = 0; i <= 64; i++) {
    const angle = (i / 64) * Math.PI * 2
    const x = Math.cos(angle) * PENALTY_MARK_RADIUS
    const z = Math.sin(angle) * PENALTY_MARK_RADIUS
    centerSpotPoints.push([x, 0.05, z])
  }
  markings.push(
    <Line
      key="center-spot"
      points={centerSpotPoints}
      color={lineColor}
      lineWidth={2}
    />,
  )

  // ペナルティエリア（左ゴール側）
  const halfGoalWidth = GOAL_WIDTH / 2
  const arcSegments = 32

  // 左上の1/4円
  const leftTopArcPoints: [number, number, number][] = []
  for (let i = 0; i <= arcSegments; i++) {
    const angle = (i / arcSegments) * (Math.PI / 2)
    const x = -halfWidth + Math.cos(angle) * PENALTY_ARC_RADIUS
    const z = halfGoalWidth + Math.sin(angle) * PENALTY_ARC_RADIUS
    leftTopArcPoints.push([x, 0.05, z])
  }
  markings.push(
    <Line
      key="left-penalty-top-arc"
      points={leftTopArcPoints}
      color={lineColor}
      lineWidth={2}
    />,
  )

  // 左下の1/4円
  const leftBottomArcPoints: [number, number, number][] = []
  for (let i = 0; i <= arcSegments; i++) {
    const angle = -Math.PI / 2 + (i / arcSegments) * (Math.PI / 2)
    const x = -halfWidth + Math.cos(angle) * PENALTY_ARC_RADIUS
    const z = -halfGoalWidth + Math.sin(angle) * PENALTY_ARC_RADIUS
    leftBottomArcPoints.push([x, 0.05, z])
  }
  markings.push(
    <Line
      key="left-penalty-bottom-arc"
      points={leftBottomArcPoints}
      color={lineColor}
      lineWidth={2}
    />,
  )

  // 左ペナルティエリア横線（3m）
  const leftArcEndX = -halfWidth + PENALTY_ARC_RADIUS
  const connectingLineHalfLength = 1.5 // 3mの半分
  markings.push(
    <Line
      key="left-penalty-connecting-line"
      points={[
        [leftArcEndX, 0.05, connectingLineHalfLength],
        [leftArcEndX, 0.05, -connectingLineHalfLength],
      ]}
      color={lineColor}
      lineWidth={2}
    />,
  )

  // ペナルティエリア（右ゴール側）
  // 右上の1/4円
  const rightTopArcPoints: [number, number, number][] = []
  for (let i = 0; i <= arcSegments; i++) {
    const angle = Math.PI - (i / arcSegments) * (Math.PI / 2)
    const x = halfWidth + Math.cos(angle) * PENALTY_ARC_RADIUS
    const z = halfGoalWidth + Math.sin(angle) * PENALTY_ARC_RADIUS
    rightTopArcPoints.push([x, 0.05, z])
  }
  markings.push(
    <Line
      key="right-penalty-top-arc"
      points={rightTopArcPoints}
      color={lineColor}
      lineWidth={2}
    />,
  )

  // 右下の1/4円
  const rightBottomArcPoints: [number, number, number][] = []
  for (let i = 0; i <= arcSegments; i++) {
    const angle = -Math.PI / 2 - (i / arcSegments) * (Math.PI / 2)
    const x = halfWidth + Math.cos(angle) * PENALTY_ARC_RADIUS
    const z = -halfGoalWidth + Math.sin(angle) * PENALTY_ARC_RADIUS
    rightBottomArcPoints.push([x, 0.05, z])
  }
  markings.push(
    <Line
      key="right-penalty-bottom-arc"
      points={rightBottomArcPoints}
      color={lineColor}
      lineWidth={2}
    />,
  )

  // 右ペナルティエリア横線（3m）
  const rightArcEndX = halfWidth - PENALTY_ARC_RADIUS
  markings.push(
    <Line
      key="right-penalty-connecting-line"
      points={[
        [rightArcEndX, 0.05, connectingLineHalfLength],
        [rightArcEndX, 0.05, -connectingLineHalfLength],
      ]}
      color={lineColor}
      lineWidth={2}
    />,
  )

  // 第1ペナルティマーク（左）
  const leftPenalty1Points: [number, number, number][] = []
  for (let i = 0; i <= 64; i++) {
    const angle = (i / 64) * Math.PI * 2
    const x =
      -halfWidth + FIRST_PENALTY_MARK + Math.cos(angle) * PENALTY_MARK_RADIUS
    const z = Math.sin(angle) * PENALTY_MARK_RADIUS
    leftPenalty1Points.push([x, 0.05, z])
  }
  markings.push(
    <Line
      key="left-penalty-mark-1"
      points={leftPenalty1Points}
      color={lineColor}
      lineWidth={2}
    />,
  )

  // 第1ペナルティマーク（右）
  const rightPenalty1Points: [number, number, number][] = []
  for (let i = 0; i <= 64; i++) {
    const angle = (i / 64) * Math.PI * 2
    const x =
      halfWidth - FIRST_PENALTY_MARK + Math.cos(angle) * PENALTY_MARK_RADIUS
    const z = Math.sin(angle) * PENALTY_MARK_RADIUS
    rightPenalty1Points.push([x, 0.05, z])
  }
  markings.push(
    <Line
      key="right-penalty-mark-1"
      points={rightPenalty1Points}
      color={lineColor}
      lineWidth={2}
    />,
  )

  // 第2ペナルティマーク（左）
  const leftPenalty2Points: [number, number, number][] = []
  for (let i = 0; i <= 64; i++) {
    const angle = (i / 64) * Math.PI * 2
    const x =
      -halfWidth + SECOND_PENALTY_MARK + Math.cos(angle) * PENALTY_MARK_RADIUS
    const z = Math.sin(angle) * PENALTY_MARK_RADIUS
    leftPenalty2Points.push([x, 0.05, z])
  }
  markings.push(
    <Line
      key="left-penalty-mark-2"
      points={leftPenalty2Points}
      color={lineColor}
      lineWidth={2}
    />,
  )

  // 第2ペナルティマーク（右）
  const rightPenalty2Points: [number, number, number][] = []
  for (let i = 0; i <= 64; i++) {
    const angle = (i / 64) * Math.PI * 2
    const x =
      halfWidth - SECOND_PENALTY_MARK + Math.cos(angle) * PENALTY_MARK_RADIUS
    const z = Math.sin(angle) * PENALTY_MARK_RADIUS
    rightPenalty2Points.push([x, 0.05, z])
  }
  markings.push(
    <Line
      key="right-penalty-mark-2"
      points={rightPenalty2Points}
      color={lineColor}
      lineWidth={2}
    />,
  )

  if (showCornerArcs) {
    const corners = [
      { x: -halfWidth, z: -halfHeight, startAngle: 0, endAngle: Math.PI / 2 },
      { x: -halfWidth, z: halfHeight, startAngle: -Math.PI / 2, endAngle: 0 },
      {
        x: halfWidth,
        z: -halfHeight,
        startAngle: Math.PI / 2,
        endAngle: Math.PI,
      },
      {
        x: halfWidth,
        z: halfHeight,
        startAngle: Math.PI,
        endAngle: Math.PI * 1.5,
      },
    ]

    corners.forEach((corner, index) => {
      const arcPoints: [number, number, number][] = []
      const cornerArcSegments = 16
      for (let i = 0; i <= cornerArcSegments; i++) {
        const angle =
          corner.startAngle +
          (i / cornerArcSegments) * (corner.endAngle - corner.startAngle)
        const x = corner.x + Math.cos(angle) * CORNER_ARC_RADIUS
        const z = corner.z + Math.sin(angle) * CORNER_ARC_RADIUS
        arcPoints.push([x, 0.05, z])
      }
      markings.push(
        <Line
          key={`corner-arc-${index}`}
          points={arcPoints}
          color={lineColor}
          lineWidth={2}
        />,
      )
    })
  }

  // 交代ゾーン標識線
  const subZoneHalfLength = SUBSTITUTION_ZONE_LENGTH / 2
  const subMarkInside = SUBSTITUTION_ZONE_MARK_LENGTH / 2
  const subMarkOutside = SUBSTITUTION_ZONE_MARK_LENGTH / 2

  // 左標識
  markings.push(
    <Line
      key="substitution-zone-left"
      points={[
        [-subZoneHalfLength, 0.05, -halfHeight + subMarkInside],
        [-subZoneHalfLength, 0.05, -halfHeight - subMarkOutside],
      ]}
      color={lineColor}
      lineWidth={2}
    />,
  )

  // 右標識
  markings.push(
    <Line
      key="substitution-zone-right"
      points={[
        [subZoneHalfLength, 0.05, -halfHeight + subMarkInside],
        [subZoneHalfLength, 0.05, -halfHeight - subMarkOutside],
      ]}
      color={lineColor}
      lineWidth={2}
    />,
  )

  return markings
}

// ソサイチ用のマーキングを生成する関数
function generateSocietyMarkings(
  width: number,
  height: number,
  lineColor: string,
  dimensions: any,
  options: { showCornerArcs?: boolean } = {},
): JSX.Element[] {
  const { showCornerArcs = false } = options
  const markings: JSX.Element[] = []
  const halfWidth = width / 2
  const halfHeight = height / 2

  // ソサイチコート寸法
  const GOAL_AREA_WIDTH = dimensions.goalAreaWidth // 15m
  const GOAL_AREA_HEIGHT = dimensions.goalAreaHeight // 8m
  const CORNER_ARC_RADIUS = dimensions.cornerArcRadius // 1m

  // 外周ライン
  markings.push(
    <Line
      key="outline"
      points={[
        [-halfWidth, 0.05, -halfHeight],
        [halfWidth, 0.05, -halfHeight],
        [halfWidth, 0.05, halfHeight],
        [-halfWidth, 0.05, halfHeight],
        [-halfWidth, 0.05, -halfHeight],
      ]}
      color={lineColor}
      lineWidth={2}
    />,
  )

  // ハーフウェーライン
  markings.push(
    <Line
      key="center-line"
      points={[
        [0, 0.05, -halfHeight],
        [0, 0.05, halfHeight],
      ]}
      color={lineColor}
      lineWidth={2}
    />,
  )

  // センターマーク
  markings.push(
    <Circle
      key="center-mark"
      args={[0.5, 16]}
      position={[0, 0.02, 0]}
      rotation={[-Math.PI / 2, 0, 0]}
    >
      <meshBasicMaterial color={lineColor} />
    </Circle>,
  )

  // シュートアウトライン（左側）
  // センターラインから5mの位置に、5mの長さの線を描画
  const SHOOTOUT_LINE_DISTANCE = 5.0 // センターラインから5m
  const SHOOTOUT_LINE_LENGTH = 5.0 // 線の長さ5m
  const leftShootoutLineX = -SHOOTOUT_LINE_DISTANCE // センターラインから5m左側
  markings.push(
    <Line
      key="left-shootout-line"
      points={[
        [leftShootoutLineX, 0.05, -SHOOTOUT_LINE_LENGTH / 2],
        [leftShootoutLineX, 0.05, SHOOTOUT_LINE_LENGTH / 2],
      ]}
      color={lineColor}
      lineWidth={2}
    />,
  )

  // シュートアウトライン（右側）
  const rightShootoutLineX = SHOOTOUT_LINE_DISTANCE // センターラインから5m右側
  markings.push(
    <Line
      key="right-shootout-line"
      points={[
        [rightShootoutLineX, 0.05, -SHOOTOUT_LINE_LENGTH / 2],
        [rightShootoutLineX, 0.05, SHOOTOUT_LINE_LENGTH / 2],
      ]}
      color={lineColor}
      lineWidth={2}
    />,
  )

  // ゴールエリア（左）
  const leftGoalArea = {
    x: -halfWidth,
    z: -GOAL_AREA_WIDTH / 2,
    width: GOAL_AREA_HEIGHT,
    height: GOAL_AREA_WIDTH,
  }
  markings.push(
    <Line
      key="left-goal-area"
      points={[
        [leftGoalArea.x, 0.05, leftGoalArea.z],
        [leftGoalArea.x + leftGoalArea.width, 0.05, leftGoalArea.z],
        [
          leftGoalArea.x + leftGoalArea.width,
          0.05,
          leftGoalArea.z + leftGoalArea.height,
        ],
        [leftGoalArea.x, 0.05, leftGoalArea.z + leftGoalArea.height],
        [leftGoalArea.x, 0.05, leftGoalArea.z],
      ]}
      color={lineColor}
      lineWidth={2}
    />,
  )

  // ゴールエリア（右）
  const rightGoalArea = {
    x: halfWidth - GOAL_AREA_HEIGHT,
    z: -GOAL_AREA_WIDTH / 2,
    width: GOAL_AREA_HEIGHT,
    height: GOAL_AREA_WIDTH,
  }
  markings.push(
    <Line
      key="right-goal-area"
      points={[
        [rightGoalArea.x, 0.05, rightGoalArea.z],
        [rightGoalArea.x + rightGoalArea.width, 0.05, rightGoalArea.z],
        [
          rightGoalArea.x + rightGoalArea.width,
          0.05,
          rightGoalArea.z + rightGoalArea.height,
        ],
        [rightGoalArea.x, 0.05, rightGoalArea.z + rightGoalArea.height],
        [rightGoalArea.x, 0.05, rightGoalArea.z],
      ]}
      color={lineColor}
      lineWidth={2}
    />,
  )

  // PKマーク（左）- ゴールエリアの境界線上（前方の線）に配置
  markings.push(
    <Circle
      key="left-pk-mark"
      args={[0.14, 16]}
      position={[-halfWidth + GOAL_AREA_HEIGHT, 0.02, 0]}
      rotation={[-Math.PI / 2, 0, 0]}
    >
      <meshBasicMaterial color={lineColor} />
    </Circle>,
  )

  // PKマーク（右）- ゴールエリアの境界線上（前方の線）に配置
  markings.push(
    <Circle
      key="right-pk-mark"
      args={[0.14, 16]}
      position={[halfWidth - GOAL_AREA_HEIGHT, 0.02, 0]}
      rotation={[-Math.PI / 2, 0, 0]}
    >
      <meshBasicMaterial color={lineColor} />
    </Circle>,
  )

  if (showCornerArcs) {
    const corners = [
      [-halfWidth, -halfHeight],
      [halfWidth, -halfHeight],
      [halfWidth, halfHeight],
      [-halfWidth, halfHeight],
    ]

    corners.forEach((corner, index) => {
      const [cx, cz] = corner as [number, number]
      const cornerArc = new THREE.EllipseCurve(
        cx + (cx > 0 ? -CORNER_ARC_RADIUS : CORNER_ARC_RADIUS),
        cz + (cz > 0 ? -CORNER_ARC_RADIUS : CORNER_ARC_RADIUS),
        CORNER_ARC_RADIUS,
        CORNER_ARC_RADIUS,
        0,
        Math.PI / 2,
        false,
        (index * Math.PI) / 2,
      )

      const cornerPoints = cornerArc.getPoints(8)
      markings.push(
        <Line
          key={`corner-arc-${index}`}
          points={cornerPoints.map((point) => [point.x, 0.05, point.y])}
          color={lineColor}
          lineWidth={2}
        />,
      )
    })
  }

  return markings
}

// ビーチサッカー用のマーキングを生成する関数
function generateBeachMarkings(
  width: number,
  height: number,
  lineColor: string,
  dimensions: any,
  _options: { showCornerArcs?: boolean } = {},
): JSX.Element[] {
  const markings: JSX.Element[] = []
  const halfWidth = width / 2
  const halfHeight = height / 2

  // ビーチサッカーコート寸法
  const GOAL_AREA_RADIUS = dimensions.goalAreaHeight // 9m（半円形）
  const CENTER_CIRCLE_RADIUS = dimensions.centerCircleRadius // 3m
  const PENALTY_SPOT_DISTANCE = dimensions.penaltySpotDistance // 9m
  const IMAGINARY_PENALTY_LINE_DISTANCE = 9 // ゴールラインから9mのイマジナリーペナルティライン

  // 外周ライン
  markings.push(
    <Line
      key="outline"
      points={[
        [-halfWidth, 0.05, -halfHeight],
        [halfWidth, 0.05, -halfHeight],
        [halfWidth, 0.05, halfHeight],
        [-halfWidth, 0.05, halfHeight],
        [-halfWidth, 0.05, -halfHeight],
      ]}
      color={lineColor}
      lineWidth={2}
    />,
  )

  // ハーフウェーライン（点線）
  markings.push(
    <Line
      key="center-line"
      points={[
        [0, 0.05, -halfHeight],
        [0, 0.05, halfHeight],
      ]}
      color={lineColor}
      lineWidth={2}
      dashed
      dashSize={1.0}
      gapSize={0.5}
    />,
  )

  // センタースポット
  markings.push(
    <Circle
      key="center-spot"
      args={[0.3, 16]}
      position={[0, 0.02, 0]}
      rotation={[-Math.PI / 2, 0, 0]}
    >
      <meshBasicMaterial color={lineColor} />
    </Circle>,
  )

  // ペナルティスポット（左）
  markings.push(
    <Circle
      key="left-penalty-spot"
      args={[0.15, 16]}
      position={[-halfWidth + PENALTY_SPOT_DISTANCE, 0.02, 0]}
      rotation={[-Math.PI / 2, 0, 0]}
    >
      <meshBasicMaterial color={lineColor} />
    </Circle>,
  )

  // ペナルティスポット（右）
  markings.push(
    <Circle
      key="right-penalty-spot"
      args={[0.15, 16]}
      position={[halfWidth - PENALTY_SPOT_DISTANCE, 0.02, 0]}
      rotation={[-Math.PI / 2, 0, 0]}
    >
      <meshBasicMaterial color={lineColor} />
    </Circle>,
  )

  // イマジナリーペナルティライン（左）- 点線
  const imaginaryLineY = 0.05
  const leftImaginaryX = -halfWidth + IMAGINARY_PENALTY_LINE_DISTANCE
  markings.push(
    <Line
      key="left-imaginary-line"
      points={[
        [leftImaginaryX, imaginaryLineY, -halfHeight],
        [leftImaginaryX, imaginaryLineY, halfHeight],
      ]}
      color={lineColor}
      lineWidth={2}
      dashed
      dashSize={1.0}
      gapSize={0.5}
    />,
  )

  // イマジナリーペナルティライン（右）- 点線
  const rightImaginaryX = halfWidth - IMAGINARY_PENALTY_LINE_DISTANCE
  markings.push(
    <Line
      key="right-imaginary-line"
      points={[
        [rightImaginaryX, imaginaryLineY, -halfHeight],
        [rightImaginaryX, imaginaryLineY, halfHeight],
      ]}
      color={lineColor}
      lineWidth={2}
      dashed
      dashSize={1.0}
      gapSize={0.5}
    />,
  )

  // 交代ゾーンの印（手前側、センターラインから左右2.5m）
  const substitutionZoneDistance = 2.5
  const substitutionSpotColor = '#3b82f6' // 青色

  // 交代ゾーン左側の点
  markings.push(
    <mesh
      key="substitution-spot-left"
      position={[-substitutionZoneDistance, 0.1, halfHeight]}
      rotation={[-Math.PI / 2, 0, 0]}
      renderOrder={100}
    >
      <circleGeometry args={[0.15, 16]} />
      <meshBasicMaterial color={substitutionSpotColor} depthTest={false} />
    </mesh>,
  )

  // 交代ゾーン右側の点
  markings.push(
    <mesh
      key="substitution-spot-right"
      position={[substitutionZoneDistance, 0.1, halfHeight]}
      rotation={[-Math.PI / 2, 0, 0]}
      renderOrder={100}
    >
      <circleGeometry args={[0.15, 16]} />
      <meshBasicMaterial color={substitutionSpotColor} depthTest={false} />
    </mesh>,
  )

  // センターライン脇のフラッグ（赤）
  const flagColor = '#ef4444' // 赤色
  const poleColor = '#fbbf24' // 黄色（ポール）
  const poleHeight = 1.5
  const poleRadius = 0.03
  const flagWidth = 0.4
  const flagHeight = 0.3
  const flagOffset = 1.0 // ピッチからの距離

  // 手前側のフラッグ
  markings.push(
    <group key="center-flag-front" position={[0, 0, halfHeight + flagOffset]}>
      {/* ポール */}
      <mesh position={[0, poleHeight / 2, 0]}>
        <cylinderGeometry args={[poleRadius, poleRadius, poleHeight, 8]} />
        <meshBasicMaterial color={poleColor} />
      </mesh>
      {/* 旗 */}
      <mesh
        position={[flagWidth / 2, poleHeight - flagHeight / 2, 0]}
        rotation={[0, 0, 0]}
      >
        <planeGeometry args={[flagWidth, flagHeight]} />
        <meshBasicMaterial color={flagColor} side={THREE.DoubleSide} />
      </mesh>
    </group>,
  )

  // 奥側のフラッグ
  markings.push(
    <group key="center-flag-back" position={[0, 0, -halfHeight - flagOffset]}>
      {/* ポール */}
      <mesh position={[0, poleHeight / 2, 0]}>
        <cylinderGeometry args={[poleRadius, poleRadius, poleHeight, 8]} />
        <meshBasicMaterial color={poleColor} />
      </mesh>
      {/* 旗 */}
      <mesh
        position={[flagWidth / 2, poleHeight - flagHeight / 2, 0]}
        rotation={[0, 0, 0]}
      >
        <planeGeometry args={[flagWidth, flagHeight]} />
        <meshBasicMaterial color={flagColor} side={THREE.DoubleSide} />
      </mesh>
    </group>,
  )

  // イマジナリーライン用の黄色いフラッグ
  const yellowFlagColor = '#fbbf24' // 黄色

  // 左イマジナリーライン - 手前側
  markings.push(
    <group
      key="left-imaginary-flag-front"
      position={[leftImaginaryX, 0, halfHeight + flagOffset]}
    >
      <mesh position={[0, poleHeight / 2, 0]}>
        <cylinderGeometry args={[poleRadius, poleRadius, poleHeight, 8]} />
        <meshBasicMaterial color={poleColor} />
      </mesh>
      <mesh position={[flagWidth / 2, poleHeight - flagHeight / 2, 0]}>
        <planeGeometry args={[flagWidth, flagHeight]} />
        <meshBasicMaterial color={yellowFlagColor} side={THREE.DoubleSide} />
      </mesh>
    </group>,
  )

  // 左イマジナリーライン - 奥側
  markings.push(
    <group
      key="left-imaginary-flag-back"
      position={[leftImaginaryX, 0, -halfHeight - flagOffset]}
    >
      <mesh position={[0, poleHeight / 2, 0]}>
        <cylinderGeometry args={[poleRadius, poleRadius, poleHeight, 8]} />
        <meshBasicMaterial color={poleColor} />
      </mesh>
      <mesh position={[flagWidth / 2, poleHeight - flagHeight / 2, 0]}>
        <planeGeometry args={[flagWidth, flagHeight]} />
        <meshBasicMaterial color={yellowFlagColor} side={THREE.DoubleSide} />
      </mesh>
    </group>,
  )

  // 右イマジナリーライン - 手前側
  markings.push(
    <group
      key="right-imaginary-flag-front"
      position={[rightImaginaryX, 0, halfHeight + flagOffset]}
    >
      <mesh position={[0, poleHeight / 2, 0]}>
        <cylinderGeometry args={[poleRadius, poleRadius, poleHeight, 8]} />
        <meshBasicMaterial color={poleColor} />
      </mesh>
      <mesh position={[flagWidth / 2, poleHeight - flagHeight / 2, 0]}>
        <planeGeometry args={[flagWidth, flagHeight]} />
        <meshBasicMaterial color={yellowFlagColor} side={THREE.DoubleSide} />
      </mesh>
    </group>,
  )

  // 右イマジナリーライン - 奥側
  markings.push(
    <group
      key="right-imaginary-flag-back"
      position={[rightImaginaryX, 0, -halfHeight - flagOffset]}
    >
      <mesh position={[0, poleHeight / 2, 0]}>
        <cylinderGeometry args={[poleRadius, poleRadius, poleHeight, 8]} />
        <meshBasicMaterial color={poleColor} />
      </mesh>
      <mesh position={[flagWidth / 2, poleHeight - flagHeight / 2, 0]}>
        <planeGeometry args={[flagWidth, flagHeight]} />
        <meshBasicMaterial color={yellowFlagColor} side={THREE.DoubleSide} />
      </mesh>
    </group>,
  )

  // コーナーフラッグ（4つ角）- ピッチにぴったり
  const cornerFlagColor = '#ef4444' // 赤色

  // 左手前コーナー
  markings.push(
    <group key="corner-flag-left-front" position={[-halfWidth, 0, halfHeight]}>
      <mesh position={[0, poleHeight / 2, 0]}>
        <cylinderGeometry args={[poleRadius, poleRadius, poleHeight, 8]} />
        <meshBasicMaterial color={poleColor} />
      </mesh>
      <mesh position={[flagWidth / 2, poleHeight - flagHeight / 2, 0]}>
        <planeGeometry args={[flagWidth, flagHeight]} />
        <meshBasicMaterial color={cornerFlagColor} side={THREE.DoubleSide} />
      </mesh>
    </group>,
  )

  // 右手前コーナー
  markings.push(
    <group key="corner-flag-right-front" position={[halfWidth, 0, halfHeight]}>
      <mesh position={[0, poleHeight / 2, 0]}>
        <cylinderGeometry args={[poleRadius, poleRadius, poleHeight, 8]} />
        <meshBasicMaterial color={poleColor} />
      </mesh>
      <mesh position={[-flagWidth / 2, poleHeight - flagHeight / 2, 0]}>
        <planeGeometry args={[flagWidth, flagHeight]} />
        <meshBasicMaterial color={cornerFlagColor} side={THREE.DoubleSide} />
      </mesh>
    </group>,
  )

  // 左奥コーナー
  markings.push(
    <group key="corner-flag-left-back" position={[-halfWidth, 0, -halfHeight]}>
      <mesh position={[0, poleHeight / 2, 0]}>
        <cylinderGeometry args={[poleRadius, poleRadius, poleHeight, 8]} />
        <meshBasicMaterial color={poleColor} />
      </mesh>
      <mesh position={[flagWidth / 2, poleHeight - flagHeight / 2, 0]}>
        <planeGeometry args={[flagWidth, flagHeight]} />
        <meshBasicMaterial color={cornerFlagColor} side={THREE.DoubleSide} />
      </mesh>
    </group>,
  )

  // 右奥コーナー
  markings.push(
    <group key="corner-flag-right-back" position={[halfWidth, 0, -halfHeight]}>
      <mesh position={[0, poleHeight / 2, 0]}>
        <cylinderGeometry args={[poleRadius, poleRadius, poleHeight, 8]} />
        <meshBasicMaterial color={poleColor} />
      </mesh>
      <mesh position={[-flagWidth / 2, poleHeight - flagHeight / 2, 0]}>
        <planeGeometry args={[flagWidth, flagHeight]} />
        <meshBasicMaterial color={cornerFlagColor} side={THREE.DoubleSide} />
      </mesh>
    </group>,
  )

  return markings
}
