import type { FormationTemplate, FormationType } from '../types'

// フォーメーションテンプレートの定義
// ピッチサイズ: 幅68m x 奥行き105m
// 座標系: 中央が(0, 0)、自チームゴールが(-52.5, 0)、敵チームゴールが(52.5, 0)

// コーナーキック専用フォーメーション
export interface CornerKickFormation {
  own: Array<{
    role: 'goalkeeper' | 'defender' | 'midfielder' | 'forward'
    x: number
    z: number
  }>
  opponent: Array<{
    role: 'goalkeeper' | 'defender' | 'midfielder' | 'forward'
    x: number
    z: number
  }>
}

export const cornerKickFormations: Record<string, CornerKickFormation> = {
  // 右CK守備（相手チームが右CKを攻撃する際の自チーム守備）
  'right-ck-defense': {
    own: [
      { role: 'goalkeeper', x: -51.5, z: 0 },
      { role: 'defender', x: -48.5, z: -3.2 },
      { role: 'defender', x: -44.5, z: -7.2 },
      { role: 'defender', x: -44.5, z: -3.2 },
      { role: 'defender', x: -44.5, z: 0 },
      { role: 'midfielder', x: -44.5, z: 3.2 },
      { role: 'midfielder', x: -40.5, z: 0 },
      { role: 'midfielder', x: -40.5, z: 2 },
      { role: 'forward', x: -40.5, z: -2 },
      { role: 'forward', x: -34.5, z: 0 },
      { role: 'forward', x: -7.5, z: 0 },
    ],
    opponent: [
      { role: 'goalkeeper', x: 51.5, z: 0 },
      { role: 'defender', x: 0, z: -0 },
      { role: 'defender', x: -32.5, z: 2 },
      { role: 'defender', x: -32.5, z: -2 },
      { role: 'defender', x: -54.5, z: -32 },
      { role: 'midfielder', x: -34.5, z: 10 },
      { role: 'midfielder', x: -34.5, z: 9 },
      { role: 'midfielder', x: -34.5, z: 8 },
      { role: 'midfielder', x: -36.5, z: 10 },
      { role: 'forward', x: -36.5, z: 9 },
      { role: 'forward', x: -36.5, z: 8 },
    ],
  },
  // 左CK守備（相手チームが左CKを攻撃する際の自チーム守備）- Z軸反転
  'left-ck-defense': {
    own: [
      { role: 'goalkeeper', x: -51.5, z: 0 },
      { role: 'defender', x: -48.5, z: 3.2 }, // Z軸反転
      { role: 'defender', x: -44.5, z: 7.2 }, // Z軸反転
      { role: 'defender', x: -44.5, z: 3.2 }, // Z軸反転
      { role: 'defender', x: -44.5, z: 0 },
      { role: 'midfielder', x: -44.5, z: -3.2 }, // Z軸反転
      { role: 'midfielder', x: -40.5, z: 0 },
      { role: 'midfielder', x: -40.5, z: -2 }, // Z軸反転
      { role: 'forward', x: -40.5, z: 2 }, // Z軸反転
      { role: 'forward', x: -34.5, z: 0 },
      { role: 'forward', x: -7.5, z: 0 },
    ],
    opponent: [
      { role: 'goalkeeper', x: 51.5, z: 0 },
      { role: 'defender', x: 0, z: 0 },
      { role: 'defender', x: -32.5, z: -2 }, // Z軸反転
      { role: 'defender', x: -32.5, z: 2 }, // Z軸反転
      { role: 'defender', x: -54.5, z: 32 }, // Z軸反転
      { role: 'midfielder', x: -34.5, z: -10 }, // Z軸反転
      { role: 'midfielder', x: -34.5, z: -9 }, // Z軸反転
      { role: 'midfielder', x: -34.5, z: -8 }, // Z軸反転
      { role: 'midfielder', x: -36.5, z: -10 }, // Z軸反転
      { role: 'forward', x: -36.5, z: -9 }, // Z軸反転
      { role: 'forward', x: -36.5, z: -8 }, // Z軸反転
    ],
  },
  // 右CK攻撃（自チームが右CKを攻撃）
  'right-ck-attack': {
    own: [
      { role: 'goalkeeper', x: -51.5, z: 0 },
      { role: 'defender', x: 0, z: 0 },
      { role: 'defender', x: 32.5, z: 2 },
      { role: 'defender', x: 32.5, z: -2 },
      { role: 'defender', x: 54.5, z: -32 },
      { role: 'midfielder', x: 34.5, z: 10 },
      { role: 'midfielder', x: 34.5, z: 9 },
      { role: 'midfielder', x: 34.5, z: 8 },
      { role: 'midfielder', x: 36.5, z: 10 },
      { role: 'forward', x: 36.5, z: 9 },
      { role: 'forward', x: 36.5, z: 8 },
    ],
    opponent: [
      { role: 'goalkeeper', x: 51.5, z: 0 },
      { role: 'defender', x: 48.5, z: -3.2 },
      { role: 'defender', x: 44.5, z: -7.2 },
      { role: 'defender', x: 44.5, z: -3.2 },
      { role: 'defender', x: 44.5, z: 0 },
      { role: 'midfielder', x: 44.5, z: 3.2 },
      { role: 'midfielder', x: 40.5, z: 0 },
      { role: 'midfielder', x: 40.5, z: 2 },
      { role: 'forward', x: 40.5, z: -2 },
      { role: 'forward', x: 34.5, z: 0 },
      { role: 'forward', x: 7.5, z: 0 },
    ],
  },
  // 左CK攻撃（自チームが左CKを攻撃）
  // 左CK守備の相手チーム（opponent）のX軸反転 = 自チームの攻撃配置
  // 左CK守備の自チーム（own）のX軸反転 = 相手チームの守備配置
  'left-ck-attack': {
    own: [
      { role: 'goalkeeper', x: -51.5, z: 0 }, // 右CK攻撃のZ軸反転
      { role: 'defender', x: 0, z: 0 },
      { role: 'defender', x: 32.5, z: -2 }, // Z軸反転
      { role: 'defender', x: 32.5, z: 2 }, // Z軸反転
      { role: 'defender', x: 54.5, z: 32 }, // Z軸反転
      { role: 'midfielder', x: 34.5, z: -10 }, // Z軸反転
      { role: 'midfielder', x: 34.5, z: -9 }, // Z軸反転
      { role: 'midfielder', x: 34.5, z: -8 }, // Z軸反転
      { role: 'midfielder', x: 36.5, z: -10 }, // Z軸反転
      { role: 'forward', x: 36.5, z: -9 }, // Z軸反転
      { role: 'forward', x: 36.5, z: -8 }, // Z軸反転
    ],
    opponent: [
      { role: 'goalkeeper', x: 51.5, z: 0 },
      { role: 'defender', x: 48.5, z: 3.2 }, // Z軸反転
      { role: 'defender', x: 44.5, z: 7.2 }, // Z軸反転
      { role: 'defender', x: 44.5, z: 3.2 }, // Z軸反転
      { role: 'defender', x: 44.5, z: 0 },
      { role: 'midfielder', x: 44.5, z: -3.2 }, // Z軸反転
      { role: 'midfielder', x: 40.5, z: 0 },
      { role: 'midfielder', x: 40.5, z: -2 }, // Z軸反転
      { role: 'forward', x: 40.5, z: 2 }, // Z軸反転
      { role: 'forward', x: 34.5, z: 0 },
      { role: 'forward', x: 7.5, z: 0 },
    ],
  },
}

export const formationTemplates: Record<FormationType, FormationTemplate> = {
  '4-4-2': {
    id: '4-4-2',
    name: '4-4-2',
    description: 'バランスの取れた基本フォーメーション',
    positions: [
      // GK
      { role: 'goalkeeper', x: -51.5, z: 0 },
      // DF (4人)
      { role: 'defender', x: -32, z: -12 },
      { role: 'defender', x: -32, z: -4 },
      { role: 'defender', x: -32, z: 4 },
      { role: 'defender', x: -32, z: 12 },
      // MF (4人)
      { role: 'midfielder', x: -16, z: -12 },
      { role: 'midfielder', x: -16, z: -4 },
      { role: 'midfielder', x: -16, z: 4 },
      { role: 'midfielder', x: -16, z: 12 },
      // FW (2人)
      { role: 'forward', x: -2, z: -6 },
      { role: 'forward', x: -2, z: 6 },
    ],
  },
  '4-3-3': {
    id: '4-3-3',
    name: '4-3-3',
    description: '攻撃的なフォーメーション',
    positions: [
      // GK
      { role: 'goalkeeper', x: -51.5, z: 0 },
      // DF (4人)
      { role: 'defender', x: -32, z: -12 },
      { role: 'defender', x: -32, z: -4 },
      { role: 'defender', x: -32, z: 4 },
      { role: 'defender', x: -32, z: 12 },
      // MF (3人)
      { role: 'midfielder', x: -16, z: -8 },
      { role: 'midfielder', x: -16, z: 0 },
      { role: 'midfielder', x: -16, z: 8 },
      // FW (3人)
      { role: 'forward', x: -2, z: -12 },
      { role: 'forward', x: -2, z: 0 },
      { role: 'forward', x: -2, z: 12 },
    ],
  },
  '3-5-2': {
    id: '3-5-2',
    name: '3-5-2',
    description: '中盤重視のフォーメーション',
    positions: [
      // GK
      { role: 'goalkeeper', x: -51.5, z: 0 },
      // DF (3人)
      { role: 'defender', x: -32, z: -10 },
      { role: 'defender', x: -32, z: 0 },
      { role: 'defender', x: -32, z: 10 },
      // MF (5人)
      { role: 'midfielder', x: -16, z: -14 },
      { role: 'midfielder', x: -16, z: -7 },
      { role: 'midfielder', x: -16, z: 0 },
      { role: 'midfielder', x: -16, z: 7 },
      { role: 'midfielder', x: -16, z: 14 },
      // FW (2人)
      { role: 'forward', x: -2, z: -6 },
      { role: 'forward', x: -2, z: 6 },
    ],
  },
  '4-2-3-1': {
    id: '4-2-3-1',
    name: '4-2-3-1',
    description: '守備的MFと攻撃的MFを分けた現代的フォーメーション',
    positions: [
      // GK
      { role: 'goalkeeper', x: -51.5, z: 0 },
      // DF (4人)
      { role: 'defender', x: -32, z: -12 },
      { role: 'defender', x: -32, z: -4 },
      { role: 'defender', x: -32, z: 4 },
      { role: 'defender', x: -32, z: 12 },
      // DMF (2人)
      { role: 'midfielder', x: -22, z: -6 },
      { role: 'midfielder', x: -22, z: 6 },
      // AMF (3人)
      { role: 'midfielder', x: -9, z: -10 },
      { role: 'midfielder', x: -9, z: 0 },
      { role: 'midfielder', x: -9, z: 10 },
      // FW (1人)
      { role: 'forward', x: -2, z: 0 },
    ],
  },
  '3-4-3': {
    id: '3-4-3',
    name: '3-4-3',
    description: '攻守のバランスを取った3バックシステム',
    positions: [
      // GK
      { role: 'goalkeeper', x: -51.5, z: 0 },
      // DF (3人)
      { role: 'defender', x: -32, z: -10 },
      { role: 'defender', x: -32, z: 0 },
      { role: 'defender', x: -32, z: 10 },
      // MF (4人)
      { role: 'midfielder', x: -16, z: -12 },
      { role: 'midfielder', x: -16, z: -4 },
      { role: 'midfielder', x: -16, z: 4 },
      { role: 'midfielder', x: -16, z: 12 },
      // FW (3人)
      { role: 'forward', x: -2, z: -10 },
      { role: 'forward', x: -2, z: 0 },
      { role: 'forward', x: -2, z: 10 },
    ],
  },
  '5-3-2': {
    id: '5-3-2',
    name: '5-3-2',
    description: '守備重視の5バックフォーメーション',
    positions: [
      // GK
      { role: 'goalkeeper', x: -51.5, z: 0 },
      // DF (5人)
      { role: 'defender', x: -32, z: -14 },
      { role: 'defender', x: -32, z: -7 },
      { role: 'defender', x: -32, z: 0 },
      { role: 'defender', x: -32, z: 7 },
      { role: 'defender', x: -32, z: 14 },
      // MF (3人)
      { role: 'midfielder', x: -16, z: -8 },
      { role: 'midfielder', x: -16, z: 0 },
      { role: 'midfielder', x: -16, z: 8 },
      // FW (2人)
      { role: 'forward', x: -2, z: -6 },
      { role: 'forward', x: -2, z: 6 },
    ],
  },
  '4-1-4-1': {
    id: '4-1-4-1',
    name: '4-1-4-1',
    description: 'アンカーを置いた守備的フォーメーション',
    positions: [
      // GK
      { role: 'goalkeeper', x: -51.5, z: 0 },
      // DF (4人)
      { role: 'defender', x: -32, z: -12 },
      { role: 'defender', x: -32, z: -4 },
      { role: 'defender', x: -32, z: 4 },
      { role: 'defender', x: -32, z: 12 },
      // アンカー (1人)
      { role: 'midfielder', x: -22, z: 0 },
      // MF (4人)
      { role: 'midfielder', x: -9, z: -12 },
      { role: 'midfielder', x: -9, z: -4 },
      { role: 'midfielder', x: -9, z: 4 },
      { role: 'midfielder', x: -9, z: 12 },
      // FW (1人)
      { role: 'forward', x: -2, z: 0 },
    ],
  },
  '4-5-1': {
    id: '4-5-1',
    name: '4-5-1',
    description: '守備的な1トップシステム',
    positions: [
      // GK
      { role: 'goalkeeper', x: -51.5, z: 0 },
      // DF (4人)
      { role: 'defender', x: -32, z: -12 },
      { role: 'defender', x: -32, z: -4 },
      { role: 'defender', x: -32, z: 4 },
      { role: 'defender', x: -32, z: 12 },
      // MF (5人)
      { role: 'midfielder', x: -16, z: -14 },
      { role: 'midfielder', x: -16, z: -7 },
      { role: 'midfielder', x: -16, z: 0 },
      { role: 'midfielder', x: -16, z: 7 },
      { role: 'midfielder', x: -16, z: 14 },
      // FW (1人)
      { role: 'forward', x: -2, z: 0 },
    ],
  },
  '5-2-3': {
    id: '5-2-3',
    name: '5-2-3',
    description: '守備重視の5バックフォーメーション',
    positions: [
      // GK
      { role: 'goalkeeper', x: -51.5, z: 0 },
      // DF (5人)
      { role: 'defender', x: -32, z: -14 },
      { role: 'defender', x: -32, z: -7 },
      { role: 'defender', x: -32, z: 0 },
      { role: 'defender', x: -32, z: 7 },
      { role: 'defender', x: -32, z: 14 },
      // MF (2人)
      { role: 'midfielder', x: -16, z: -6 },
      { role: 'midfielder', x: -16, z: 6 },
      // FW (3人)
      { role: 'forward', x: -2, z: -10 },
      { role: 'forward', x: -2, z: 0 },
      { role: 'forward', x: -2, z: 10 },
    ],
  },
  '5-4-1': {
    id: '5-4-1',
    name: '5-4-1',
    description: '守備重視の5バックフォーメーション',
    positions: [
      // GK
      { role: 'goalkeeper', x: -51.5, z: 0 },
      // DF (5人)
      { role: 'defender', x: -32, z: -14 },
      { role: 'defender', x: -32, z: -7 },
      { role: 'defender', x: -32, z: 0 },
      { role: 'defender', x: -32, z: 7 },
      { role: 'defender', x: -32, z: 14 },
      // MF (4人)
      { role: 'midfielder', x: -16, z: -12 },
      { role: 'midfielder', x: -16, z: -4 },
      { role: 'midfielder', x: -16, z: 4 },
      { role: 'midfielder', x: -16, z: 12 },
      // FW (1人)
      { role: 'forward', x: -2, z: 0 },
    ],
  },
}

// 相手チーム用のフォーメーション（座標を反転）
export const getOpponentFormation = (
  formationType: FormationType,
): FormationTemplate => {
  const template = formationTemplates[formationType]
  return {
    ...template,
    positions: template.positions.map((pos) => ({
      ...pos,
      x: -pos.x, // X座標を反転
    })),
  }
}

// フォーメーション一覧を取得
export const getFormationList = (): FormationType[] => {
  return Object.keys(formationTemplates) as FormationType[]
}
