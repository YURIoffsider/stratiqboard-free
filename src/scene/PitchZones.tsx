import React, { useMemo } from 'react'
import { Plane } from '@react-three/drei'
import * as THREE from 'three'

interface PitchZonesProps {
  isVisible: boolean
  colors: {
    attacking: string
    middle: string
    defensive: string
  }
  mode?: '3zones' | '5lanes' // 3ゾーンまたは5レーン
  pitchWidth?: number
  pitchLength?: number
  pitchMode?: 'standard' | 'futsal' | '8v8' | '11v11' | 'society' | 'beach' // ピッチモードを追加
}

const PitchZones: React.FC<PitchZonesProps> = ({
  isVisible,
  colors,
  mode = '3zones',
  pitchWidth = 68,
  pitchLength = 105,
  pitchMode = 'standard',
}) => {
  const halfPitchWidth = pitchWidth / 2

  // 3分割と5レーンを同時表示する際の色設定（元の色に戻す）
  const zoneColors = useMemo(():
    | { outer: string; inner: string; center: string }
    | { attacking: string; middle: string; defensive: string } => {
    if (mode === '3zones') {
      // 3分割用の色（元の色）
      return {
        attacking: '#ef4444', // 赤色 - アタッキングサード
        middle: '#f59e0b', // オレンジ色 - ミドルサード
        defensive: '#3b82f6', // 青色 - デンジャラスサード
      }
    } else {
      // 5レーン用の色（元の色）
      return {
        outer: '#FF6B6B', // 明るい赤（外側レーン）
        inner: '#4ECDC4', // 明るい青緑（内側レーン）
        center: '#FFE66D', // 明るい黄色（中央レーン）
      }
    }
  }, [mode])

  // 5レーンのレンダリングをuseMemoで最適化
  const fiveLanesRender = useMemo(() => {
    if (mode !== '5lanes') return null

    // 5レーン分割（縦方向）- ピッチモードに応じて調整
    let outerLaneWidth: number
    let innerLaneWidth: number
    let centerLaneWidth: number

    if (pitchMode === 'futsal') {
      // フットサル: 20m幅を5レーンに分割（均等）
      outerLaneWidth = pitchWidth / 5 // 4m
      innerLaneWidth = pitchWidth / 5 // 4m
      centerLaneWidth = pitchWidth / 5 // 4m
    } else if (pitchMode === '8v8') {
      // 8人制: 40m幅を5レーンに分割（中央13m、インナーレーン8m、残りをアウトレーンに）
      centerLaneWidth = 13 // ゴールエリア幅と同じ
      const remainingWidth = (pitchWidth - centerLaneWidth) / 2 // 片側の残り幅 = (40 - 13) / 2 = 13.5m
      // ゴールエリアの端からペナルティエリアの端まで8mに合わせてインナーレーンを8mに設定
      innerLaneWidth = 8 // インナーレーンを8m（ゴールエリア端からペナ端までの距離）
      outerLaneWidth = remainingWidth - innerLaneWidth // 5.5m（残りをアウトレーンに）
    } else if (pitchMode === 'society') {
      centerLaneWidth = 15 // ゴールエリア幅と同じ
      innerLaneWidth = 7
      const remainingWidth = pitchWidth - (centerLaneWidth + innerLaneWidth * 2)
      outerLaneWidth = Math.max(remainingWidth / 2, 3)
    } else if (pitchMode === '11v11' || pitchMode === 'standard') {
      // 11人制: 68m幅を5レーンに分割（従来の設定）
      outerLaneWidth = pitchWidth / 5 // 13.6m
      innerLaneWidth = pitchWidth / 5 - 2.36 // 11.24m
      centerLaneWidth = 18.32 // ゴールエリア幅と同じ
    } else {
      // デフォルト: 均等に5分割
      outerLaneWidth = pitchWidth / 5
      innerLaneWidth = pitchWidth / 5
      centerLaneWidth = pitchWidth / 5
    }

    // 5レーン専用の見やすい色設定（同時表示用に調整）
    const laneColors = zoneColors as {
      outer: string
      inner: string
      center: string
    }

    return (
      <group>
        {/* 左外側レーン */}
        <Plane
          args={[pitchLength, outerLaneWidth]}
          position={[0, 0.03, halfPitchWidth - outerLaneWidth / 2]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <meshBasicMaterial
            color={laneColors.outer}
            transparent
            opacity={0.6}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </Plane>

        {/* 左内側レーン */}
        <Plane
          args={[pitchLength, innerLaneWidth]}
          position={[
            0,
            0.03,
            halfPitchWidth - outerLaneWidth - innerLaneWidth / 2,
          ]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <meshBasicMaterial
            color={laneColors.inner}
            transparent
            opacity={0.6}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </Plane>

        {/* 中央レーン */}
        <Plane
          args={[pitchLength, centerLaneWidth]}
          position={[0, 0.03, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <meshBasicMaterial
            color={laneColors.center}
            transparent
            opacity={0.6}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </Plane>

        {/* 右内側レーン */}
        <Plane
          args={[pitchLength, innerLaneWidth]}
          position={[
            0,
            0.03,
            -halfPitchWidth + outerLaneWidth + innerLaneWidth / 2,
          ]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <meshBasicMaterial
            color={laneColors.inner}
            transparent
            opacity={0.6}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </Plane>

        {/* 右外側レーン */}
        <Plane
          args={[pitchLength, outerLaneWidth]}
          position={[0, 0.03, -halfPitchWidth + outerLaneWidth / 2]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <meshBasicMaterial
            color={laneColors.outer}
            transparent
            opacity={0.6}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </Plane>
      </group>
    )
  }, [mode, pitchMode, pitchWidth, pitchLength, zoneColors, halfPitchWidth])

  // 3分割のレンダリングをuseMemoで最適化
  const threeZonesRender = useMemo(() => {
    if (mode !== '3zones') return null

    // 3ゾーン分割（横方向）
    const zoneLength = pitchLength / 3 // 各ゾーンの長さ（35メートル）
    const halfPitchLength = pitchLength / 2 // ピッチの半分の長さ（52.5メートル）
    const threeZoneColors = zoneColors as {
      attacking: string
      middle: string
      defensive: string
    }

    return (
      <group>
        {/* アタッキングサード（相手ゴール側） */}
        <Plane
          args={[zoneLength, pitchWidth]}
          position={[halfPitchLength - zoneLength / 2, 0.015, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <meshBasicMaterial
            color={threeZoneColors.attacking}
            transparent
            opacity={0.7}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </Plane>

        {/* ミドルサード（中央） */}
        <Plane
          args={[zoneLength, pitchWidth]}
          position={[0, 0.015, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <meshBasicMaterial
            color={threeZoneColors.middle}
            transparent
            opacity={0.7}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </Plane>

        {/* デンジャラスサード（自陣ゴール側） */}
        <Plane
          args={[zoneLength, pitchWidth]}
          position={[-halfPitchLength + zoneLength / 2, 0.015, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <meshBasicMaterial
            color={threeZoneColors.defensive}
            transparent
            opacity={0.7}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </Plane>
      </group>
    )
  }, [mode, pitchWidth, pitchLength, zoneColors])

  if (!isVisible) return null

  return (
    <group>
      {fiveLanesRender}
      {threeZonesRender}
    </group>
  )
}

export default PitchZones
