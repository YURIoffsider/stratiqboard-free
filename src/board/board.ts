import type { LocalDrawing, PitchMode, PlayerRole, Point3D } from '../types'
import { formationTemplates } from './formations'
import { formationTemplates8v8 } from './formations-8v8'
import { futsalFormations } from './formations-futsal'
import { beachFormations } from './formations-beach'
import { societyPositions } from './society'

export type Side = 'home' | 'away'
export type GroundPoint = Pick<Point3D, 'x' | 'z'>
export interface Piece extends GroundPoint {
  id: string
  side: Side
  name: string
  number: number
  role: string
  heading: number
  height: number
}

interface Formation {
  name: string
  positions: (GroundPoint & { role: PlayerRole | string })[]
}

const formations: Record<PitchMode, Formation[]> = {
  '11v11': Object.values(formationTemplates),
  '8v8': Object.values(formationTemplates8v8),
  futsal: futsalFormations,
  beach: beachFormations,
  society: [{ name: '2-3-1', positions: societyPositions }],
}

export const formats: Record<PitchMode, string> = {
  '11v11': '11人制',
  '8v8': '8人制',
  society: 'ソサイチ',
  futsal: 'フットサル',
  beach: 'ビーチサッカー',
}
export const getFormations = (mode: PitchMode) => formations[mode]
export interface Board {
  mode: PitchMode
  shape: Record<Side, string>
  colors: Record<Side, string>
  players: Piece[]
  ball: GroundPoint
  drawings: LocalDrawing[]
}

export function lineup(side: Side, formation: Formation): Piece[] {
  return formation.positions.map(({ x, z, role }, index) => ({
    id: side + '-' + (index + 1),
    side,
    number: index + 1,
    role,
    name: '',
    x: side === 'home' ? x : -x,
    z: side === 'home' ? z : -z,
    heading: side === 'home' ? 90 : 270,
    height: 175,
  }))
}

export function makeBoard(mode: PitchMode): Board {
  const options = formations[mode]
  const formation = options.find((item) => item.name === '2-3-2') ?? options[0]
  return {
    mode,
    shape: { home: formation.name, away: formation.name },
    colors: { home: '#2871d6', away: '#d74743' },
    players: [...lineup('home', formation), ...lineup('away', formation)],
    ball: { x: 0, z: 0 },
    drawings: [],
  }
}

export function changeShape(board: Board, side: Side, name: string): Board {
  const formation = formations[board.mode].find((item) => item.name === name)
  if (!formation) return board
  const old = new Map(board.players.map((player) => [player.id, player]))
  const changed = lineup(side, formation).map((player) => {
    const previous = old.get(player.id)
    return {
      ...player,
      name: previous?.name ?? '',
      number: previous?.number ?? player.number,
      height: previous?.height ?? 175,
    }
  })
  return {
    ...board,
    shape: { ...board.shape, [side]: name },
    players: [...board.players.filter((p) => p.side !== side), ...changed],
  }
}

export type Tool =
  | 'select'
  | 'pen'
  | 'arrow'
  | 'circle'
  | 'ellipse'
  | 'triangle'
  | 'square'
  | 'text'
export type CameraView = 'orbit' | 'top' | 'player'
export interface Display {
  grid: boolean
  markings: boolean
  thirds: boolean
  lanes: boolean
  labels: boolean
  directions: boolean
  pitchColor: string
}
export const initialDisplay: Display = {
  grid: false,
  markings: true,
  thirds: false,
  lanes: false,
  labels: true,
  directions: false,
  pitchColor: '#277343',
}
