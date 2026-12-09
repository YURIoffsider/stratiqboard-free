import type { PlayerRole } from '../types'

// フットサル用フォーメーション（5人制）
// コートサイズ: 40m × 20m

export type FutsalFormationType = 'Square' | 'Box'

export interface FutsalFormationTemplate {
  id: FutsalFormationType
  name: string
  description: string
  positions: {
    role: PlayerRole
    x: number
    z: number
  }[]
}

export const futsalFormations: FutsalFormationTemplate[] = [
  {
    id: 'Square',
    name: 'スクエア',
    description: 'フットサルの基本形。1-2-1のダイヤモンド型配置',
    positions: [
      // GK（右に90度回転、ピッチ半分に収める）
      { role: 'goalkeeper', x: -19, z: 0 },

      // ピヴォ（中央後方）
      { role: 'defender', x: -8, z: 0 },

      // 左ウィング
      { role: 'midfielder', x: -3, z: -5 },

      // 右ウィング
      { role: 'midfielder', x: -3, z: 5 },

      // アラ（前方中央）
      { role: 'forward', x: 0, z: 0 },
    ],
  },
  {
    id: 'Box',
    name: 'ボックス',
    description: 'ボックス型2-2フォーメーション（四角形配置）',
    positions: [
      // GK
      { role: 'goalkeeper', x: -19, z: 0 },

      // 左ディフェンダー（後方左）
      { role: 'defender', x: -8, z: -5 },

      // 右ディフェンダー（後方右）
      { role: 'defender', x: -8, z: 5 },

      // 左フォワード（前方左）
      { role: 'forward', x: -2, z: -5 },

      // 右フォワード（前方右）
      { role: 'forward', x: -2, z: 5 },
    ],
  },
]

export function getFutsalFormation(
  formationType: FutsalFormationType,
): FutsalFormationTemplate {
  const formation = futsalFormations.find((f) => f.id === formationType)
  return formation || futsalFormations[0]! // デフォルトはスクエア
}
