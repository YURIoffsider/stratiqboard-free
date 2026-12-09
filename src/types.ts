export type PlayerRole =
  'goalkeeper' | 'defender' | 'midfielder' | 'forward' | 'substitute'

export type FormationType =
  | '4-4-2'
  | '4-3-3'
  | '3-5-2'
  | '4-2-3-1'
  | '3-4-3'
  | '5-3-2'
  | '4-1-4-1'
  | '5-2-3'
  | '5-4-1'
  | '4-5-1'

// ピッチモード
export type PitchMode = '11v11' | '8v8' | 'futsal' | 'society' | 'beach'

export interface FormationTemplate {
  id: FormationType
  name: string
  description: string
  positions: {
    role: PlayerRole
    x: number
    z: number
  }[]
}

export interface Point3D {
  x: number
  y: number
  z: number
}

export type LineStyle = 'solid' | 'dashed' | 'dotted' | 'wavy' | 'zigzag'

export interface LocalDrawing {
  id: string
  type:
    | 'line'
    | 'arrow'
    | 'circle'
    | 'rectangle'
    | 'text'
    | 'plane'
    | 'triangle'
    | 'square'
    | 'ellipse'
  points: Point3D[]
  color: string
  thickness: number
  opacity: number
  circleType?: 'full' | 'semicircle'
  circleOrientation?: 'horizontal' | 'space'
  drawingMode?: 'flat' | '3d' // 平面 or 空間描画
  height?: number
  rotation?: { x: number; y: number; z: number }
  ellipseRadiusX?: number // 楕円の横幅（半径）
  ellipseRadiusZ?: number // 楕円の縦幅（半径）
  zIndex?: number // 重ね順（大きいほど前面）
  // 線スタイル: 'solid'(直線/既定) / 'dashed'(破線) / 'dotted'(点線)
  //           / 'wavy'(波線) / 'zigzag'(ギザギザ)
  // type === 'line' のみ意味を持つ（他の図形・矢印は無視）
  lineStyle?: LineStyle
  // テキスト用のプロパティ
  text?: string // テキスト内容
  fontSize?: number // フォントサイズ
  fontWeight?: 'normal' | 'bold' // フォントの太さ
  createdAt: Date
  updatedAt: Date
}
