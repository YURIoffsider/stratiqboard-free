import type { PlayerRole } from '../types'

// ビーチサッカー用フォーメーション（5人制）
// コートサイズ: 37m × 28m

export type BeachFormationType = 'Diamond' | 'Box' | 'Y'

export interface BeachFormationTemplate {
  id: BeachFormationType
  name: string
  description: string
  positions: {
    role: PlayerRole
    x: number
    z: number
  }[]
}

export const beachFormations: BeachFormationTemplate[] = [
  {
    id: 'Diamond',
    name: 'ダイヤモンド',
    description: 'ビーチサッカーの基本形。1-2-1のダイヤモンド型配置',
    positions: [
      // GK
      { role: 'goalkeeper', x: -18, z: 0 },

      // 左ウィング
      { role: 'defender', x: -8, z: -8 },

      // 右ウィング
      { role: 'defender', x: -8, z: 8 },

      // ピヴォ（中央後方）
      { role: 'midfielder', x: -5, z: 0 },

      // アラ（前方中央）
      { role: 'forward', x: -2, z: 0 },
    ],
  },
  {
    id: 'Box',
    name: 'ボックス',
    description: 'ボックス型2-2フォーメーション（四角形配置）',
    positions: [
      // GK
      { role: 'goalkeeper', x: -18, z: 0 },

      // 左ディフェンダー（後方左）
      { role: 'defender', x: -10, z: -8 },

      // 右ディフェンダー（後方右）
      { role: 'defender', x: -10, z: 8 },

      // 左フォワード（前方左）
      { role: 'forward', x: -4, z: -6 },

      // 右フォワード（前方右）
      { role: 'forward', x: -4, z: 6 },
    ],
  },
  {
    id: 'Y',
    name: 'Y型',
    description: 'Y型配置。1-1-2のバランス型',
    positions: [
      // GK
      { role: 'goalkeeper', x: -18, z: 0 },

      // ディフェンダー（中央後方）
      { role: 'defender', x: -10, z: 0 },

      // ミッドフィールダー（中央）
      { role: 'midfielder', x: -6, z: 0 },

      // 左フォワード
      { role: 'forward', x: -3, z: -7 },

      // 右フォワード
      { role: 'forward', x: -3, z: 7 },
    ],
  },
]

export function getBeachFormation(
  formationType: BeachFormationType,
): BeachFormationTemplate {
  const formation = beachFormations.find((f) => f.id === formationType)
  return formation || beachFormations[0]! // デフォルトはダイヤモンド
}
