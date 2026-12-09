// 8人制サッカーのフォーメーション定義
export type FormationType8v8 = '3-3-1' | '2-3-2' | '2-4-1' | '3-2-2' | '1-3-3'

export interface FormationTemplate8v8 {
  name: string
  description: string
  positions: Array<{
    x: number
    z: number
    role: 'goalkeeper' | 'defender' | 'midfielder' | 'forward'
  }>
}

// 8人制フォーメーションのテンプレート（コンパクト配置）
export const formationTemplates8v8: Record<
  FormationType8v8,
  FormationTemplate8v8
> = {
  '3-3-1': {
    name: '3-3-1',
    description: '守備重視の安定したフォーメーション',
    positions: [
      { x: -33, z: 0, role: 'goalkeeper' }, // GK（ゴールライン上）
      { x: -18, z: -8, role: 'defender' }, // CB
      { x: -18, z: 0, role: 'defender' }, // CB
      { x: -18, z: 8, role: 'defender' }, // CB
      { x: -6, z: -12, role: 'midfielder' }, // MF
      { x: -6, z: 0, role: 'midfielder' }, // MF
      { x: -6, z: 12, role: 'midfielder' }, // MF
      { x: 3, z: 0, role: 'forward' }, // FW（自陣方面に1.5マス下げ）
    ],
  },
  '2-3-2': {
    name: '2-3-2',
    description: '攻撃的なバランス型フォーメーション',
    positions: [
      { x: -33, z: 0, role: 'goalkeeper' }, // GK（ゴールライン上）
      { x: -18, z: -6, role: 'defender' }, // CB
      { x: -18, z: 6, role: 'defender' }, // CB
      { x: -6, z: -14, role: 'midfielder' }, // MF
      { x: -6, z: 0, role: 'midfielder' }, // MF
      { x: -6, z: 14, role: 'midfielder' }, // MF
      { x: 3, z: -8, role: 'forward' }, // FW（自陣方面に1.5マス下げ）
      { x: 3, z: 8, role: 'forward' }, // FW（自陣方面に1.5マス下げ）
    ],
  },
  '2-4-1': {
    name: '2-4-1',
    description: '中盤厚みを活かした攻撃的フォーメーション',
    positions: [
      { x: -33, z: 0, role: 'goalkeeper' }, // GK（ゴールライン上）
      { x: -18, z: -6, role: 'defender' }, // CB
      { x: -18, z: 6, role: 'defender' }, // CB
      { x: -8, z: -16, role: 'midfielder' }, // MF
      { x: -8, z: -6, role: 'midfielder' }, // MF
      { x: -8, z: 6, role: 'midfielder' }, // MF
      { x: -8, z: 16, role: 'midfielder' }, // MF
      { x: 3, z: 0, role: 'forward' }, // FW（自陣方面に1.5マス下げ）
    ],
  },
  '3-2-2': {
    name: '3-2-2',
    description: '流動的で個性を活かせるフォーメーション',
    positions: [
      { x: -33, z: 0, role: 'goalkeeper' }, // GK（ゴールライン上）
      { x: -18, z: -8, role: 'defender' }, // CB
      { x: -18, z: 0, role: 'defender' }, // CB
      { x: -18, z: 8, role: 'defender' }, // CB
      { x: -6, z: -8, role: 'midfielder' }, // MF
      { x: -6, z: 8, role: 'midfielder' }, // MF
      { x: 3, z: -6, role: 'forward' }, // FW（自陣方面に1.5マス下げ）
      { x: 3, z: 6, role: 'forward' }, // FW（自陣方面に1.5マス下げ）
    ],
  },
  '1-3-3': {
    name: '1-3-3',
    description: '攻撃重視のチャレンジングフォーメーション',
    positions: [
      { x: -33, z: 0, role: 'goalkeeper' }, // GK（ゴールライン上）
      { x: -18, z: 0, role: 'defender' }, // CB
      { x: -6, z: -12, role: 'midfielder' }, // MF
      { x: -6, z: 0, role: 'midfielder' }, // MF
      { x: -6, z: 12, role: 'midfielder' }, // MF
      { x: 3, z: -8, role: 'forward' }, // FW（自陣方面に1.5マス下げ）
      { x: 3, z: 0, role: 'forward' }, // FW（自陣方面に1.5マス下げ）
      { x: 3, z: 8, role: 'forward' }, // FW（自陣方面に1.5マス下げ）
    ],
  },
}

// 利用可能な8人制フォーメーションリストを取得
export const getFormationList8v8 = (): FormationType8v8[] => {
  return Object.keys(formationTemplates8v8) as FormationType8v8[]
}
