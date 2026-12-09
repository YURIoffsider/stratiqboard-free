import { useEffect, useMemo } from 'react'
import { Cylinder } from '@react-three/drei'
import * as THREE from 'three'

export function PlayerPiece({
  playerColor,
  playerSize,
}: {
  playerColor: string
  playerSize: number
}) {
  const wingGeometry = useMemo(() => {
    const shape = new THREE.Shape()

    // 腕の形状パラメータ（大きく湾曲させる）
    const length = playerSize * 0.9 // 長さ
    const widthAtBase = playerSize * 0.5 // 付け根の太さ
    const widthAtTip = playerSize * 0.3 // 先端の太さ

    // Shape座標系: X+が右、Y+が前（回転後）
    // 原点(0,0)からスタート

    // 内側のライン（体側）：右に出てから前に強くカーブ
    shape.moveTo(0, widthAtBase * 0.3)
    shape.quadraticCurveTo(
      length * 0.5,
      widthAtBase * 0.3,
      length * 0.8,
      length * 0.8,
    )

    // 先端（丸みを持たせる）
    // 法線方向に厚みを持たせる
    const tipCx = length * 0.8
    const tipCy = length * 0.8
    // 少し外側に点を取る
    shape.lineTo(tipCx + widthAtTip, tipCy - widthAtTip * 0.2)

    // 外側のライン：先端から付け根の外側へ
    // 大きく膨らませる
    shape.quadraticCurveTo(length * 0.8, 0, 0, -widthAtBase * 0.7)

    shape.closePath()

    const geometry = new THREE.ExtrudeGeometry(shape, {
      depth: playerSize * 0.35,
      bevelEnabled: true,
      bevelThickness: playerSize * 0.05,
      bevelSize: playerSize * 0.05,
      bevelSegments: 3,
      steps: 4,
    })

    // 中心合わせ（厚み方向）
    geometry.translate(0, 0, (-playerSize * 0.35) / 2)

    // X軸回転で寝かせる
    // ShapeのY+（前）を、3D空間の-Z（前）に向けたい
    // Extrude方向はZ軸。
    // rotateX(-Math.PI/2) で、元のY軸が-Z軸、元のZ軸がY軸になる。
    geometry.rotateX(-Math.PI / 2)

    return geometry
  }, [playerSize])

  useEffect(() => {
    return () => {
      wingGeometry.dispose()
    }
  }, [wingGeometry])
  return (
    <group>
      {/* ベース（下の広がっている部分） */}
      <Cylinder
        args={[playerSize * 1.0, playerSize * 1.1, playerSize * 0.25, 32]}
        position={[0, playerSize * 0.125, 0]}
        castShadow
        receiveShadow
        renderOrder={2000}
      >
        <meshStandardMaterial color={playerColor} />
      </Cylinder>

      {/* 胴体（メインの円筒） */}
      <Cylinder
        args={[playerSize * 0.75, playerSize * 0.8, playerSize * 0.6, 32]}
        position={[0, playerSize * 0.55, 0]}
        castShadow
        receiveShadow
        renderOrder={2000}
      >
        <meshStandardMaterial color={playerColor} />
      </Cylinder>

      {/* トップ（蓋のような部分） */}
      <Cylinder
        args={[playerSize * 0.7, playerSize * 0.7, playerSize * 0.1, 32]}
        position={[0, playerSize * 0.9, 0]}
        castShadow
        renderOrder={2001}
      >
        <meshStandardMaterial color={playerColor} />
      </Cylinder>

      {/* 内部の少し凹んだ部分（ディテール） */}
      <Cylinder
        args={[playerSize * 0.5, playerSize * 0.5, playerSize * 0.05, 32]}
        position={[0, playerSize * 0.96, 0]}
        castShadow
        renderOrder={2002}
      >
        {/* プレイヤー色より少し暗い色、または白ならグレー */}
        <meshStandardMaterial
          color={playerColor === '#ffffff' ? '#dddddd' : playerColor}
          transparent
          opacity={0.8}
        />
      </Cylinder>

      {/* 左手（湾曲した形状） - X軸反転して左側に配置 */}
      <mesh
        geometry={wingGeometry}
        position={[-playerSize * 0.55, playerSize * 0.35, 0]}
        scale={[-1, 1, 1]}
        castShadow
        renderOrder={2003}
      >
        <meshStandardMaterial color={playerColor} />
      </mesh>

      {/* 右手（湾曲した形状） - そのまま右側に配置 */}
      <mesh
        geometry={wingGeometry}
        position={[playerSize * 0.55, playerSize * 0.35, 0]}
        castShadow
        renderOrder={2003}
      >
        <meshStandardMaterial color={playerColor} />
      </mesh>
    </group>
  )
}
