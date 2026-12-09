import type { PlayerRole } from '../types'

export const societyPositions: { role: PlayerRole; x: number; z: number }[] = [
  { role: 'goalkeeper', x: -20.5, z: 0 },
  { role: 'defender', x: -18.5, z: -12 },
  { role: 'defender', x: -18.5, z: 12 },
  { role: 'midfielder', x: -6.5, z: -15 },
  { role: 'midfielder', x: -6.5, z: 15 },
  { role: 'forward', x: -2.5, z: -7 },
  { role: 'forward', x: -2.5, z: 7 },
]
