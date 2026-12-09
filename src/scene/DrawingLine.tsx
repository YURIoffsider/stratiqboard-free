import React, { useRef, useMemo, useEffect, useState, useCallback } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import type { LocalDrawing } from '../types'

interface DrawingLineProps {
  drawing: LocalDrawing
  isSelected?: boolean
  onClick?: (drawingId: string, clickPoint?: THREE.Vector3) => boolean | void
  onHeightChange?: (drawingId: string, height: number) => void
  onRotationChange?: (
    drawingId: string,
    rotation: { x: number; y: number; z: number },
  ) => void
  onDragStart?: (drawingId: string) => void
  onDragEnd?: (drawingId: string, offset: { x: number; z: number }) => void
  isDragging?: boolean
  disableInteraction?: boolean
  // sceneRotation等を考慮して、ワールド座標→保存座標系へ変換する関数（tactics-board側の実装を再利用）
  toLocalPoint?: (point: THREE.Vector3) => THREE.Vector3
}

export const DrawingLine: React.FC<DrawingLineProps> = ({
  drawing,
  isSelected = false,
  onClick,
  onDragStart,
  onDragEnd,
  disableInteraction = false,
  toLocalPoint,
}) => {
  const meshRef = useRef<THREE.Mesh>(null)
  const groupRef = useRef<THREE.Group>(null)
  const dragStartWorldPoint = useRef<THREE.Vector3 | null>(null)
  const [isDraggingInternal, setIsDraggingInternal] = useState(false)
  const [dragOffset, setDragOffset] = useState<{ x: number; z: number }>({
    x: 0,
    z: 0,
  })
  const dragOffsetRef = useRef(dragOffset)
  const { camera, gl } = useThree()
  const raycasterRef = useRef(new THREE.Raycaster())
  const groundPlaneRef = useRef(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0))

  useEffect(() => {
    dragOffsetRef.current = dragOffset
  }, [dragOffset])

  const getGroundIntersection = useCallback(
    (clientX: number, clientY: number): THREE.Vector3 | null => {
      const rect = gl.domElement.getBoundingClientRect()
      const normalizedX = ((clientX - rect.left) / rect.width) * 2 - 1
      const normalizedY = -((clientY - rect.top) / rect.height) * 2 + 1
      raycasterRef.current.setFromCamera(
        new THREE.Vector2(normalizedX, normalizedY),
        camera,
      )
      const hit = raycasterRef.current.ray.intersectPlane(
        groundPlaneRef.current,
        new THREE.Vector3(),
      )
      if (!hit) return null
      return toLocalPoint ? toLocalPoint(hit) : hit
    },
    [camera, gl, toLocalPoint],
  )

  // ドラッグ開始ハンドラー
  const handlePointerDown = useCallback(
    (event: any) => {
      if (!isSelected) return
      event.stopPropagation()
      setIsDraggingInternal(true)
      // ドラッグ開始点（地面との交点）を保存
      const start = getGroundIntersection(event.clientX, event.clientY)
      dragStartWorldPoint.current = start
      onDragStart?.(drawing.id)
      document.body.style.cursor = 'grabbing'
    },
    [isSelected, onDragStart, drawing.id, getGroundIntersection],
  )

  // ドラッグ終了ハンドラー
  const handlePointerUp = useCallback(
    (event?: any) => {
      if (isDraggingInternal) {
        // mouseup時点の交点で最終オフセットを確定（最後のmousemoveとの差で「離した瞬間に少し動く」を防ぐ）
        if (
          dragStartWorldPoint.current &&
          event?.clientX != null &&
          event?.clientY != null
        ) {
          const current = getGroundIntersection(event.clientX, event.clientY)
          if (current) {
            const start = dragStartWorldPoint.current
            const finalOffset = {
              x: current.x - start.x,
              z: current.z - start.z,
            }
            dragOffsetRef.current = finalOffset
            setDragOffset(finalOffset)
          }
        }
        setIsDraggingInternal(false)
        onDragEnd?.(drawing.id, dragOffsetRef.current)
        dragStartWorldPoint.current = null
        dragOffsetRef.current = { x: 0, z: 0 }
        setDragOffset({ x: 0, z: 0 }) // オフセットをリセット
        document.body.style.cursor = isSelected ? 'grab' : 'pointer'
      }
    },
    [
      isDraggingInternal,
      onDragEnd,
      drawing.id,
      isSelected,
      getGroundIntersection,
    ],
  )

  // グローバルマウスムーブハンドラー
  useEffect(() => {
    const handleMouseMove = (event: MouseEvent) => {
      if (isDraggingInternal && dragStartWorldPoint.current) {
        const current = getGroundIntersection(event.clientX, event.clientY)
        if (!current) return
        const start = dragStartWorldPoint.current
        const newOffset = { x: current.x - start.x, z: current.z - start.z }
        // state更新より先にrefも更新して、mouseup時の確定ズレを減らす
        dragOffsetRef.current = newOffset
        setDragOffset(newOffset)
        // ドラッグ中はカーソルを変更
        document.body.style.cursor = 'grabbing'
      }
    }

    const handleMouseUp = (event: MouseEvent) => {
      handlePointerUp(event)
    }

    if (isDraggingInternal) {
      document.addEventListener('mousemove', handleMouseMove)
      document.addEventListener('mouseup', handleMouseUp)
      return () => {
        document.removeEventListener('mousemove', handleMouseMove)
        document.removeEventListener('mouseup', handleMouseUp)
      }
    }
    return undefined
  }, [isDraggingInternal, handlePointerUp, getGroundIntersection])

  // 点の配列から太い線のジオメトリを作成
  const geometry = useMemo(() => {
    if (drawing.points.length < 2) return null

    const points = drawing.points.map((p) => new THREE.Vector3(p.x, p.y, p.z))

    if (drawing.type === 'circle') {
      // 円の描画
      const center = points[0]
      if (!center || !points[1]) return null
      const radius = center.distanceTo(points[1])
      const circleType = drawing.circleType || 'full'
      const orientation = drawing.circleOrientation || 'space'

      let circleGeometry: THREE.BufferGeometry

      if (orientation === 'space') {
        // 空間方向の円（水平に配置）
        if (circleType === 'semicircle') {
          // 半円のジオメトリを作成
          circleGeometry = new THREE.CircleGeometry(radius, 16, 0, Math.PI)
        } else {
          // 完全な円のジオメトリを作成
          circleGeometry = new THREE.CircleGeometry(radius, 32)
        }
      } else {
        // 平面方向の円（垂直に配置）
        if (circleType === 'semicircle') {
          // 半円のジオメトリを作成
          circleGeometry = new THREE.RingGeometry(
            radius - drawing.thickness / 200, // 内側の半径
            radius + drawing.thickness / 200, // 外側の半径
            16, // セグメント数（半円なので半分）
            1, // シータセグメント数
            0, // 開始角度
            Math.PI, // 終了角度（πで半円）
          )
        } else {
          // 完全な円のジオメトリを作成
          circleGeometry = new THREE.RingGeometry(
            radius - drawing.thickness / 200, // 内側の半径
            radius + drawing.thickness / 200, // 外側の半径
            32, // セグメント数
            1, // シータセグメント数
          )
        }
      }

      // 円の向きを設定
      if (orientation === 'horizontal') {
        // 平面方向の円（垂直方向に回転）
        circleGeometry.rotateX(Math.PI / 2)
      }
      // spaceは水平方向、回転なし

      // 円を中心点に移動（ピッチの上に配置）
      if (orientation === 'space') {
        // 空間の円は高さ調整可能
        const height = drawing.height || 4.0
        circleGeometry.translate(center.x, height, center.z)
      } else {
        // 平面の円は0.05の高さに配置（他の図形と重ならないように）
        circleGeometry.translate(center.x, 0.05, center.z)
      }

      return circleGeometry
    } else if (drawing.type === 'ellipse') {
      // 楕円の描画
      const center = points[0]
      if (!center || !points[1]) return null

      // デフォルトの半径を計算（最初の2点から）
      const defaultRadius = center.distanceTo(points[1])

      // 楕円の横幅と縦幅（カスタム値がなければデフォルト値を使用）
      const radiusX = drawing.ellipseRadiusX ?? defaultRadius
      const radiusZ = drawing.ellipseRadiusZ ?? defaultRadius

      // 楕円のジオメトリを作成（EllipseCurveを使用）
      const ellipseCurve = new THREE.EllipseCurve(
        0,
        0, // 中心 (x, y)
        radiusX,
        radiusZ, // 半径 (xRadius, yRadius)
        0,
        2 * Math.PI, // 開始角度、終了角度
        false, // 時計回り
        0, // 回転角度
      )

      const ellipsePoints = ellipseCurve.getPoints(50)
      const ellipseGeometry = new THREE.BufferGeometry().setFromPoints(
        ellipsePoints,
      )

      // 平面に配置（X軸周りに90度回転）
      ellipseGeometry.rotateX(Math.PI / 2)
      // 中心点に移動（0.05の高さに配置）
      ellipseGeometry.translate(center.x, 0.05, center.z)

      return ellipseGeometry
    } else if (drawing.type === 'triangle') {
      // 三角形の描画は塗りつぶしのみで処理（輪郭線は描画しない）
      return null
    } else if (drawing.type === 'square') {
      // 四角形の描画は塗りつぶしのみで処理（輪郭線は描画しない）
      return null
    } else if (drawing.type === 'plane') {
      // 平面の描画（3点以上で平面を作成）
      if (points.length < 3) return null

      // 平面のジオメトリを作成
      const planeGeometry = new THREE.PlaneGeometry()

      // 3点から平面の中心を計算
      const center = new THREE.Vector3()

      // 中心点を計算
      points.forEach((point) => center.add(point))
      center.divideScalar(points.length)

      // 平面のサイズを計算（点の分布に基づく）
      const distances = points.map((p) => center.distanceTo(p))
      const maxDistance = Math.max(...distances)
      const size = maxDistance * 2

      // 平面のサイズを設定
      planeGeometry.scale(size, size, 1)

      // 平面を中心点に移動
      planeGeometry.translate(center.x, center.y, center.z)

      return planeGeometry
    } else if (drawing.type === 'arrow') {
      // 矢印の描画（最もシンプルな実装）
      if (points.length < 2) return null

      const start = points[0]!
      const end = points[1]!

      // 単純な線として矢印を描画
      const arrowPoints = [start, end]

      // カーブを作成
      const curve = new THREE.CatmullRomCurve3(arrowPoints)

      // 太さを適用したTubeGeometryを作成
      const tubeGeometry = new THREE.TubeGeometry(
        curve,
        32, // 解像度
        drawing.thickness / 10, // 太さを調整（矢印なので少し太め）
        8, // 半径方向の分割数
        false, // 閉じていない
      )

      return tubeGeometry
    } else {
      // 線の描画 - 完全に平面に描画（太さを持つ2Dの線として）
      // - lineStyle: 'solid'(既定) / 'dashed' / 'dotted' / 'wavy' / 'zigzag'
      if (points.length < 2) return null

      // 基本的な検証のみ
      const validPoints = points
        .filter(
          (point) =>
            point &&
            typeof point.x === 'number' &&
            typeof point.y === 'number' &&
            typeof point.z === 'number' &&
            !isNaN(point.x) &&
            !isNaN(point.y) &&
            !isNaN(point.z),
        )
        .map((point) => new THREE.Vector3(point.x, 0.1, point.z)) // y座標を0.1に固定（図形の上に表示）

      if (validPoints.length < 2) return null

      // カーブを作成
      const curve = new THREE.CatmullRomCurve3(validPoints)

      // 解像度（ベース）
      const baseSegments = Math.max(60, Math.min(400, validPoints.length * 6))
      const curvePoints = curve.getPoints(baseSegments)

      const thickness = Math.max(0.04, drawing.thickness / 10)
      const lineStyle = (drawing as any).lineStyle as
        'solid' | 'dashed' | 'dotted' | 'wavy' | 'zigzag' | undefined

      // ヘルパー: 連続したポイント列から「太さを持つ線」のジオメトリを構築
      const buildStripGeometry = (
        pts: THREE.Vector3[],
      ): THREE.BufferGeometry | null => {
        if (pts.length < 2) return null
        const positions: number[] = []
        const normals: number[] = []
        const indices: number[] = []
        for (let i = 0; i < pts.length - 1; i++) {
          const current = pts[i]!
          const next = pts[i + 1]!
          const dx = next.x - current.x
          const dz = next.z - current.z
          const len = Math.hypot(dx, dz)
          if (len < 1e-5) continue
          const dirX = dx / len
          const dirZ = dz / len
          // 平面上の右ベクトル(垂直)
          const perpX = -dirZ * (thickness / 2)
          const perpZ = dirX * (thickness / 2)
          const baseIndex = positions.length / 3
          positions.push(current.x + perpX, current.y, current.z + perpZ)
          positions.push(current.x - perpX, current.y, current.z - perpZ)
          positions.push(next.x + perpX, next.y, next.z + perpZ)
          positions.push(next.x - perpX, next.y, next.z - perpZ)
          for (let n = 0; n < 4; n++) normals.push(0, 1, 0)
          indices.push(baseIndex, baseIndex + 1, baseIndex + 2)
          indices.push(baseIndex + 1, baseIndex + 3, baseIndex + 2)
        }
        if (positions.length === 0) return null
        const g = new THREE.BufferGeometry()
        g.setAttribute(
          'position',
          new THREE.Float32BufferAttribute(positions, 3),
        )
        g.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3))
        g.setIndex(indices)
        return g
      }

      // ヘルパー: 累積長さの配列を作る
      const cumulativeLengths = (pts: THREE.Vector3[]): number[] => {
        const lens: number[] = [0]
        for (let i = 1; i < pts.length; i++) {
          const dx = pts[i]!.x - pts[i - 1]!.x
          const dz = pts[i]!.z - pts[i - 1]!.z
          lens.push(lens[i - 1]! + Math.hypot(dx, dz))
        }
        return lens
      }

      // ヘルパー: 弧長 s でのカーブ上の点を返す
      const pointAtArcLength = (
        pts: THREE.Vector3[],
        lens: number[],
        s: number,
      ): THREE.Vector3 => {
        const total = lens[lens.length - 1] || 0
        const target = Math.max(0, Math.min(total, s))
        // 二分探索
        let lo = 0,
          hi = lens.length - 1
        while (lo < hi) {
          const mid = (lo + hi) >> 1
          if (lens[mid]! < target) lo = mid + 1
          else hi = mid
        }
        const idx = Math.max(1, lo)
        const segLen = lens[idx]! - lens[idx - 1]! || 1
        const t = (target - lens[idx - 1]!) / segLen
        const a = pts[idx - 1]!
        const b = pts[idx]!
        return new THREE.Vector3(
          a.x + (b.x - a.x) * t,
          a.y + (b.y - a.y) * t,
          a.z + (b.z - a.z) * t,
        )
      }

      // ヘルパー: 法線方向に変位させた波形/ギザギザ用の補助
      const offsetAlong = (
        pts: THREE.Vector3[],
        lens: number[],
        s: number,
        amp: number,
      ): THREE.Vector3 => {
        const eps = Math.min(0.01, lens[lens.length - 1]! / 200 || 0.01)
        const p0 = pointAtArcLength(pts, lens, s - eps)
        const p1 = pointAtArcLength(pts, lens, s + eps)
        const dx = p1.x - p0.x
        const dz = p1.z - p0.z
        const len = Math.hypot(dx, dz) || 1
        const nx = -dz / len
        const nz = dx / len
        const c = pointAtArcLength(pts, lens, s)
        return new THREE.Vector3(c.x + nx * amp, c.y, c.z + nz * amp)
      }

      // dashed / dotted: 一定間隔の dash + gap でストリップを生成
      const buildDashedGeometry = (
        dashLen: number,
        gapLen: number,
      ): THREE.BufferGeometry | null => {
        const lens = cumulativeLengths(curvePoints)
        const total = lens[lens.length - 1] || 0
        if (total <= 0) return null
        const positions: number[] = []
        const normals: number[] = []
        const indices: number[] = []
        let s = 0
        // dash 内のサンプル間隔
        const sampleStep = Math.max(0.05, dashLen / 4)
        while (s < total) {
          const dEnd = Math.min(total, s + dashLen)
          // dash 区間のポイントをサンプリング
          const dashPts: THREE.Vector3[] = []
          for (let cs = s; cs <= dEnd; cs += sampleStep) {
            dashPts.push(pointAtArcLength(curvePoints, lens, cs))
          }
          if (dashPts.length < 2) {
            dashPts.push(pointAtArcLength(curvePoints, lens, dEnd))
          }
          // 既存ストリップ作成ロジックをインライン化
          for (let i = 0; i < dashPts.length - 1; i++) {
            const current = dashPts[i]!
            const next = dashPts[i + 1]!
            const dx = next.x - current.x
            const dz = next.z - current.z
            const segLen = Math.hypot(dx, dz)
            if (segLen < 1e-5) continue
            const dirX = dx / segLen
            const dirZ = dz / segLen
            const perpX = -dirZ * (thickness / 2)
            const perpZ = dirX * (thickness / 2)
            const baseIndex = positions.length / 3
            positions.push(current.x + perpX, current.y, current.z + perpZ)
            positions.push(current.x - perpX, current.y, current.z - perpZ)
            positions.push(next.x + perpX, next.y, next.z + perpZ)
            positions.push(next.x - perpX, next.y, next.z - perpZ)
            for (let n = 0; n < 4; n++) normals.push(0, 1, 0)
            indices.push(baseIndex, baseIndex + 1, baseIndex + 2)
            indices.push(baseIndex + 1, baseIndex + 3, baseIndex + 2)
          }
          s = dEnd + gapLen
        }
        if (positions.length === 0) return null
        const g = new THREE.BufferGeometry()
        g.setAttribute(
          'position',
          new THREE.Float32BufferAttribute(positions, 3),
        )
        g.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3))
        g.setIndex(indices)
        return g
      }

      // wavy / zigzag: 元のカーブ上の点を法線方向にオフセットして新たな点列を作る
      const buildModulatedPoints = (
        kind: 'wavy' | 'zigzag',
      ): THREE.Vector3[] => {
        const lens = cumulativeLengths(curvePoints)
        const total = lens[lens.length - 1] || 0
        if (total <= 0) return curvePoints
        // 太さに比例した振幅・周期にして見た目を破綻させない
        const amp = Math.max(0.18, thickness * 1.2)
        const wavelen = Math.max(0.6, thickness * 8)
        const samples = Math.max(
          40,
          Math.floor(total / Math.max(0.05, wavelen / 16)),
        )
        const out: THREE.Vector3[] = []
        for (let i = 0; i <= samples; i++) {
          const s = (i / samples) * total
          const phase = (s / wavelen) * Math.PI * 2
          let off = 0
          if (kind === 'wavy') {
            off = Math.sin(phase) * amp
          } else {
            // 三角波（−amp〜amp）
            const m = (((s / wavelen) % 1) + 1) % 1
            const tri = m < 0.5 ? m * 4 - 1 : 3 - m * 4
            off = tri * amp
          }
          out.push(offsetAlong(curvePoints, lens, s, off))
        }
        return out
      }

      if (lineStyle === 'dashed') {
        // 太さ基準で dash/gap を決定
        const dash = Math.max(0.6, thickness * 6)
        const gap = Math.max(0.35, thickness * 3)
        return buildDashedGeometry(dash, gap)
      }
      if (lineStyle === 'dotted') {
        const dot = Math.max(0.18, thickness * 1.2)
        const gap = Math.max(0.3, thickness * 2.2)
        return buildDashedGeometry(dot, gap)
      }
      if (lineStyle === 'wavy') {
        return buildStripGeometry(buildModulatedPoints('wavy'))
      }
      if (lineStyle === 'zigzag') {
        return buildStripGeometry(buildModulatedPoints('zigzag'))
      }
      // 既定: solid
      return buildStripGeometry(curvePoints)
    }
  }, [
    drawing.points,
    drawing.thickness,
    drawing.type,
    drawing.ellipseRadiusX,
    drawing.ellipseRadiusZ,
    (drawing as any).lineStyle,
  ])

  // マテリアルを作成
  const material = useMemo(() => {
    const color = new THREE.Color(drawing.color)
    // 図形（円、三角形、四角形、楕円）の輪郭線は30%の不透明度を使用
    // 線の場合は不透明度を高くして見やすくする
    const opacity =
      drawing.type === 'circle' ||
      drawing.type === 'triangle' ||
      drawing.type === 'square' ||
      drawing.type === 'ellipse'
        ? 0.3
        : drawing.type === 'line' || drawing.type === 'arrow'
          ? Math.max(drawing.opacity, 0.8)
          : drawing.opacity

    return new THREE.MeshBasicMaterial({
      color: color,
      transparent: true,
      opacity: opacity,
      side: THREE.DoubleSide, // 両面描画
      depthTest: true, // 深度テストを有効化して正しい前後関係を表示
      depthWrite: false, // 深度バッファへの書き込みは無効化（透明度のため）
    })
  }, [drawing.color, drawing.opacity, drawing.type])

  // 図形の中心を計算
  const drawingCenter = useMemo(() => {
    if (drawing.points.length === 0) return { x: 0, y: 0, z: 0 }

    // 円、三角形、四角形、楕円の場合は最初のポイントが中心
    if (
      drawing.type === 'circle' ||
      drawing.type === 'triangle' ||
      drawing.type === 'square' ||
      drawing.type === 'ellipse'
    ) {
      return drawing.points[0]!
    }

    // その他の図形は全ポイントの平均を中心とする
    const sum = drawing.points.reduce(
      (acc, point) => ({
        x: acc.x + point.x,
        y: acc.y + point.y,
        z: acc.z + point.z,
      }),
      { x: 0, y: 0, z: 0 },
    )

    return {
      x: sum.x / drawing.points.length,
      y: sum.y / drawing.points.length,
      z: sum.z / drawing.points.length,
    }
  }, [drawing.points, drawing.type])

  // 回転の適用（中心を軸に回転）
  // ※ drawing.rotation は UI 側（ツールバー）で「度」単位で保持されているため、
  //   three.js に渡す時点でラジアンへ変換する必要がある。
  useEffect(() => {
    if (groupRef.current && drawing.rotation) {
      const D2R = Math.PI / 180
      groupRef.current.rotation.set(
        (drawing.rotation.x || 0) * D2R,
        (drawing.rotation.y || 0) * D2R,
        (drawing.rotation.z || 0) * D2R,
      )
    }
  }, [drawing.rotation])

  // アニメーション
  useFrame((state) => {
    if (
      meshRef.current &&
      isSelected &&
      meshRef.current.material &&
      !Array.isArray(meshRef.current.material)
    ) {
      // 選択時のアニメーション
      const time = state.clock.getElapsedTime()
      if ('opacity' in meshRef.current.material) {
        meshRef.current.material.opacity =
          drawing.opacity + Math.sin(time * 2) * 0.2
      }
    }
  })

  // 塗りつぶし用のマテリアル（透明度30%）
  const fillMaterial = useMemo(() => {
    const color = new THREE.Color(drawing.color)
    return new THREE.MeshBasicMaterial({
      color: color,
      transparent: true,
      opacity: 0.3,
      side: THREE.DoubleSide,
      depthTest: true, // 深度テストを有効化して正しい前後関係を表示
      depthWrite: false, // 深度バッファへの書き込みは無効化（透明度のため）
    })
  }, [drawing.color])

  // 円、三角形、四角形、楕円の場合は塗りつぶしを描画
  if (
    (drawing.type === 'circle' ||
      drawing.type === 'triangle' ||
      drawing.type === 'square' ||
      drawing.type === 'ellipse') &&
    drawing.points.length >= 2
  ) {
    const points = drawing.points.map((p) => new THREE.Vector3(p.x, p.y, p.z))
    const center = points[0]
    if (!center || !points[1]) return null
    const radius = center.distanceTo(points[1])
    const circleType = drawing.circleType || 'full'

    let fillGeometry: THREE.BufferGeometry | null = null

    // 円の場合は空間と平面の両方に対応
    if (drawing.type === 'circle') {
      const is3D = drawing.drawingMode === '3d'

      if (circleType === 'semicircle') {
        // 半円の塗りつぶしジオメトリ
        fillGeometry = new THREE.CircleGeometry(radius, 16, 0, Math.PI)
      } else {
        // 完全な円の塗りつぶしジオメトリ
        fillGeometry = new THREE.CircleGeometry(radius, 32)
      }

      if (is3D) {
        // 空間モード：図形を立たせる（垂直に配置）
        // 回転なし（垂直に立っている状態）
        const height = drawing.height ?? radius
        fillGeometry.translate(center.x, height, center.z)
      } else {
        // 平面モード：X軸方向に90度回転して平面に描画
        fillGeometry.rotateX(Math.PI / 2)
        fillGeometry.translate(center.x, 0.05, center.z)
      }
    } else if (drawing.type === 'triangle') {
      const is3D = drawing.drawingMode === '3d'

      // 三角形の形状を作成（頂点が上に来るように0度、つまりオフセットなし）
      const angle120 = (2 * Math.PI) / 3
      const angleOffset = 0 // 0度（頂点を上に）
      const triangleShape = new THREE.Shape()
      // 中心を原点として三角形を作成
      triangleShape.moveTo(
        radius * Math.cos(angleOffset),
        radius * Math.sin(angleOffset),
      )
      triangleShape.lineTo(
        radius * Math.cos(angle120 + angleOffset),
        radius * Math.sin(angle120 + angleOffset),
      )
      triangleShape.lineTo(
        radius * Math.cos(2 * angle120 + angleOffset),
        radius * Math.sin(2 * angle120 + angleOffset),
      )
      triangleShape.lineTo(
        radius * Math.cos(angleOffset),
        radius * Math.sin(angleOffset),
      )

      fillGeometry = new THREE.ShapeGeometry(triangleShape)

      if (is3D) {
        // 空間モード：Z軸周りに90度回転して底辺を下に、その後X軸周りに90度回転して立たせる
        fillGeometry.rotateZ(Math.PI / 2) // Z軸周りに90度回転（底辺を下に）
        fillGeometry.rotateY(Math.PI / 2) // Y軸周りに90度回転して立たせる
        const height = drawing.height ?? radius
        fillGeometry.translate(center.x, height, center.z)
      } else {
        // 平面モード：X軸方向に90度回転して平面に描画
        fillGeometry.rotateX(Math.PI / 2)
        fillGeometry.translate(center.x, 0.04, center.z)
      }
    } else if (drawing.type === 'square') {
      const is3D = drawing.drawingMode === '3d'

      // 四角形の形状を作成（縦横別々に調整可能）
      const halfSizeX = drawing.ellipseRadiusX ?? radius
      const halfSizeZ = drawing.ellipseRadiusZ ?? radius
      const squareShape = new THREE.Shape()
      // 中心を原点として四角形を作成
      squareShape.moveTo(-halfSizeX, -halfSizeZ)
      squareShape.lineTo(halfSizeX, -halfSizeZ)
      squareShape.lineTo(halfSizeX, halfSizeZ)
      squareShape.lineTo(-halfSizeX, halfSizeZ)
      squareShape.lineTo(-halfSizeX, -halfSizeZ)

      fillGeometry = new THREE.ShapeGeometry(squareShape)

      if (is3D) {
        // 空間モード：図形を立たせる（垂直に配置）
        const height = drawing.height ?? radius
        fillGeometry.translate(center.x, height, center.z)
      } else {
        // 平面モード：X軸方向に90度回転して平面に描画
        fillGeometry.rotateX(Math.PI / 2)
        fillGeometry.translate(center.x, 0.04, center.z)
      }
    } else if (drawing.type === 'ellipse') {
      const defaultRadius = center.distanceTo(points[1]!)
      const radiusX = drawing.ellipseRadiusX ?? defaultRadius
      const radiusZ = drawing.ellipseRadiusZ ?? defaultRadius
      const is3D = drawing.drawingMode === '3d'

      // 楕円の形状を作成
      const ellipseShape = new THREE.Shape()
      const ellipseCurve = new THREE.EllipseCurve(
        0,
        0, // 中心を原点に
        radiusX,
        radiusZ, // 半径 (xRadius, yRadius)
        0,
        2 * Math.PI, // 開始角度、終了角度
        false, // 時計回り
        0, // 回転角度
      )
      const shapePoints = ellipseCurve.getPoints(50)
      ellipseShape.setFromPoints(shapePoints)

      fillGeometry = new THREE.ShapeGeometry(ellipseShape)

      if (is3D) {
        // 空間モード：図形を立たせる（垂直に配置）
        const height = drawing.height ?? Math.max(radiusX, radiusZ)
        fillGeometry.translate(center.x, height, center.z)
      } else {
        // 平面モード：X軸方向に90度回転して平面に描画
        fillGeometry.rotateX(Math.PI / 2)
        fillGeometry.translate(center.x, 0.04, center.z)
      }
    }

    if (!fillGeometry) return null

    // 回転を適用（drawing.rotationの全軸を使用）
    // ※ drawing.rotation はツールバー側で「度」で保持しているのでラジアンに変換する。
    const D2R = Math.PI / 180
    const rotationX = (drawing.rotation?.x ?? 0) * D2R
    const rotationY = (drawing.rotation?.y ?? 0) * D2R
    const rotationZ = (drawing.rotation?.z ?? 0) * D2R

    return (
      <group
        ref={groupRef}
        position={[
          drawingCenter.x + dragOffset.x,
          drawingCenter.y,
          drawingCenter.z + dragOffset.z,
        ]}
        rotation={[rotationX, rotationY, rotationZ]}
      >
        {/* 塗りつぶし */}
        <mesh
          geometry={fillGeometry}
          material={fillMaterial}
          position={[-drawingCenter.x, -drawingCenter.y, -drawingCenter.z]}
          renderOrder={drawing.zIndex ?? 50}
          {...(!disableInteraction && {
            onClick: (event: any) => {
              const clickPoint = event.point
                ? new THREE.Vector3(event.point.x, event.point.y, event.point.z)
                : undefined
              // クリック位置をonClickに渡す（戻り値で判定結果を取得）
              const shouldStopPropagation = onClick?.(drawing.id, clickPoint)
              // onClickがtrueを返した場合のみstopPropagationを呼ぶ
              if (shouldStopPropagation) {
                event.stopPropagation()
              }
            },
            onPointerDown: handlePointerDown,
            onPointerUp: handlePointerUp,
            onPointerOver: () => {
              if (!disableInteraction) {
                document.body.style.cursor = isSelected ? 'grab' : 'pointer'
              }
            },
            onPointerOut: () => {
              if (!disableInteraction) {
                document.body.style.cursor = 'default'
              }
            },
          })}
        />
      </group>
    )
  }

  // 平面の場合は特別な処理（水平に配置）
  if (drawing.type === 'plane' && drawing.points.length >= 3 && geometry) {
    return (
      <group
        ref={groupRef}
        position={[
          drawingCenter.x + dragOffset.x,
          drawingCenter.y,
          drawingCenter.z + dragOffset.z,
        ]}
      >
        <mesh
          ref={meshRef}
          geometry={geometry}
          material={material}
          position={[-drawingCenter.x, -drawingCenter.y, -drawingCenter.z]}
          renderOrder={(drawing.zIndex ?? 50) + 1}
          {...(!disableInteraction && {
            onClick: (event: any) => {
              const clickPoint = event.point
                ? new THREE.Vector3(event.point.x, event.point.y, event.point.z)
                : undefined
              // クリック位置をonClickに渡す（戻り値で判定結果を取得）
              const shouldStopPropagation = onClick?.(drawing.id, clickPoint)
              // onClickがtrueを返した場合のみstopPropagationを呼ぶ
              if (shouldStopPropagation) {
                event.stopPropagation()
              }
            },
            onPointerDown: handlePointerDown,
            onPointerUp: handlePointerUp,
            onPointerOver: () => {
              if (!disableInteraction) {
                document.body.style.cursor = isSelected ? 'grab' : 'pointer'
              }
            },
            onPointerOut: () => {
              if (!disableInteraction) {
                document.body.style.cursor = 'default'
              }
            },
          })}
        />
      </group>
    )
  }

  // geometryがない場合（三角形、四角形）は何も描画しない
  if (!geometry) return null

  return (
    <group
      ref={groupRef}
      position={[
        drawingCenter.x + dragOffset.x,
        drawingCenter.y,
        drawingCenter.z + dragOffset.z,
      ]}
    >
      <mesh
        ref={meshRef}
        geometry={geometry}
        material={material}
        position={[-drawingCenter.x, -drawingCenter.y, -drawingCenter.z]}
        renderOrder={drawing.type === 'line' ? 100 : (drawing.zIndex ?? 50) + 1}
        {...(!disableInteraction && {
          onClick: (event: any) => {
            const clickPoint = event.point
              ? new THREE.Vector3(event.point.x, event.point.y, event.point.z)
              : undefined
            // クリック位置をonClickに渡す
            onClick?.(drawing.id, clickPoint)
            // onClick内で判定された場合は早期リターンされるため、ここでstopPropagationを呼ぶ
            if (clickPoint) {
              event.stopPropagation()
            }
          },
          onPointerDown: handlePointerDown,
          onPointerUp: handlePointerUp,
          onPointerOver: () => {
            if (!disableInteraction) {
              document.body.style.cursor = isSelected ? 'grab' : 'pointer'
            }
          },
          onPointerOut: () => {
            if (!disableInteraction) {
              document.body.style.cursor = 'default'
            }
          },
        })}
      />
    </group>
  )
}
