import { useReducer, useState } from 'react'
import { BoardView } from './scene/BoardView'
import {
  changeShape,
  formats,
  getFormations,
  initialDisplay,
  makeBoard,
} from './board/board'
import type {
  Board,
  CameraView,
  Display,
  GroundPoint,
  Piece,
  Side,
  Tool,
} from './board/board'
import { cornerKickFormations } from './board/formations'
import type { LineStyle, LocalDrawing, PitchMode, Point3D } from './types'

interface History {
  past: Board[]
  current: Board
  future: Board[]
}
type Action = { edit: (board: Board) => Board } | 'undo' | 'redo'
function history(state: History, action: Action): History {
  if (action === 'undo') {
    const previous = state.past.at(-1)
    return previous
      ? {
          past: state.past.slice(0, -1),
          current: previous,
          future: [state.current, ...state.future],
        }
      : state
  }
  if (action === 'redo') {
    const [next, ...future] = state.future
    return next
      ? { past: [...state.past, state.current], current: next, future }
      : state
  }
  const next = action.edit(state.current)
  return next === state.current
    ? state
    : {
        past: [...state.past.slice(-39), state.current],
        current: next,
        future: [],
      }
}
const tools: Record<Tool, string> = {
  select: '選択・移動',
  pen: 'ペン',
  arrow: '矢印',
  circle: '円',
  ellipse: '楕円',
  triangle: '三角',
  square: '四角',
  text: '文字',
}
const views: Record<CameraView, string> = {
  orbit: '立体',
  top: '俯瞰',
  player: '選手目線',
}
const toggleLabels = {
  grid: 'グリッド',
  markings: 'ライン',
  thirds: '3ゾーン',
  lanes: '5レーン',
  labels: '背番号・名前',
  directions: '選手の向き',
} as const

export default function App() {
  const [state, dispatch] = useReducer(history, undefined, () => ({
    past: [],
    current: makeBoard('11v11'),
    future: [],
  }))
  const board = state.current
  const [settings, setSettings] = useState<Display>(initialDisplay)
  const [selected, setSelected] = useState<string | null>(null)
  const [tool, setTool] = useState<Tool>('select')
  const [drawColor, setDrawColor] = useState('#fff176')
  const [width, setWidth] = useState(4)
  const [lineStyle, setLineStyle] = useState<LineStyle>('solid')
  const [note, setNote] = useState('')
  const [view, setView] = useState<CameraView>('orbit')
  const [dual, setDual] = useState(false)
  const [locked, setLocked] = useState(false)
  const [reset, setReset] = useState(0)
  const [showPanel, setShowPanel] = useState(true)
  const selection = board.players.find((p) => p.id === selected)
  const drawing = board.drawings.find((d) => d.id === selected)
  const focus =
    selection ??
    board.players.find((p) => p.side === 'home' && p.role === 'midfielder') ??
    board.players[0]
  const edit = (fn: (b: Board) => Board) => dispatch({ edit: fn })
  function updatePlayer(patch: Partial<Piece>) {
    edit((b) => ({
      ...b,
      players: b.players.map((p) =>
        p.id === selected ? { ...p, ...patch } : p,
      ),
    }))
  }
  function newFormat(mode: PitchMode) {
    edit(() => makeBoard(mode))
    setSelected(null)
    setTool('select')
  }
  function move(point: GroundPoint) {
    if (selected === 'ball')
      edit((b) => ({ ...b, ball: { x: point.x, z: point.z } }))
    else if (selection) updatePlayer({ x: point.x, z: point.z })
    else if (drawing) setSelected(null)
  }
  function draw(points: Point3D[]) {
    if (tool === 'select' || (tool === 'text' && !note.trim())) return
    const now = new Date()
    const annotation: LocalDrawing = {
      id: crypto.randomUUID(),
      type: tool === 'pen' ? 'line' : tool,
      points,
      color: drawColor,
      thickness: width,
      opacity: 1,
      createdAt: now,
      updatedAt: now,
      circleOrientation: 'horizontal',
      lineStyle,
      text: tool === 'text' ? note.trim() : undefined,
    }
    if (tool === 'ellipse') {
      annotation.ellipseRadiusX = Math.max(
        0.25,
        Math.abs(points[1].x - points[0].x),
      )
      annotation.ellipseRadiusZ = Math.max(
        0.25,
        Math.abs(points[1].z - points[0].z),
      )
    }
    edit((b) => ({ ...b, drawings: [...b.drawings, annotation] }))
  }
  function shiftDrawing(id: string, offset: GroundPoint) {
    if (!offset.x && !offset.z) return
    edit((b) => ({
      ...b,
      drawings: b.drawings.map((d) =>
        d.id !== id
          ? d
          : {
              ...d,
              points: d.points.map((p) => ({
                ...p,
                x: p.x + offset.x,
                z: p.z + offset.z,
              })),
            },
      ),
    }))
  }
  function corner(key: string) {
    const preset = cornerKickFormations[key]
    if (!preset) return
    edit((b) => {
      const players = (['home', 'away'] as const).flatMap((side) => {
        const original = b.players.filter((p) => p.side === side)
        return (side === 'home' ? preset.own : preset.opponent).map(
          (point, i) => ({
            ...original[i],
            x: point.x,
            z: point.z,
            role: point.role,
          }),
        )
      })
      return {
        ...b,
        players,
        ball: {
          x: key.endsWith('defense') ? -52.2 : 52.2,
          z: key.startsWith('right') ? -33.7 : 33.7,
        },
      }
    })
  }
  const sceneProps = {
    board,
    display: settings,
    selected,
    tool,
    drawingColor: drawColor,
    cameraReset: reset,
    locked,
    eyePlayer: focus,
    onSelect: setSelected,
    onMove: move,
    onDraw: draw,
    onShiftDrawing: shiftDrawing,
  }
  const hint =
    tool === 'select'
      ? selection || selected === 'ball'
        ? 'ピッチをクリックして、選択した駒を移動'
        : '駒を選んでピッチをクリックすると移動できます'
      : tool === 'text'
        ? '文字を入力して、ピッチ上の配置先をクリック'
        : 'ピッチ上をドラッグして描画'
  return (
    <main>
      <header>
        <div className="brand">
          STRATIQ BOARD <span>Free</span>
        </div>
        <div className="actions">
          <button
            aria-expanded={showPanel}
            onClick={() => setShowPanel(!showPanel)}
          >
            操作パネル
          </button>
          <button
            disabled={!state.past.length}
            onClick={() => dispatch('undo')}
          >
            元に戻す
          </button>
          <button
            disabled={!state.future.length}
            onClick={() => dispatch('redo')}
          >
            やり直す
          </button>
        </div>
      </header>
      <div className={'workspace' + (showPanel ? '' : ' wide')}>
        {showPanel && (
          <aside aria-label="戦術ボードの設定">
            <section>
              <h2>ピッチ</h2>
              <label>
                競技・人数
                <select
                  value={board.mode}
                  onChange={(e) => newFormat(e.target.value as PitchMode)}
                >
                  {Object.entries(formats).map(([key, title]) => (
                    <option value={key} key={key}>
                      {title}
                    </option>
                  ))}
                </select>
              </label>
              {(['home', 'away'] as Side[]).map((side) => (
                <div className="team" key={side}>
                  <label>
                    {side === 'home' ? '自チーム' : '相手チーム'}
                    <select
                      value={board.shape[side]}
                      onChange={(e) =>
                        edit((b) => changeShape(b, side, e.target.value))
                      }
                    >
                      {getFormations(board.mode).map((f) => (
                        <option key={f.name}>{f.name}</option>
                      ))}
                    </select>
                  </label>
                  <input
                    type="color"
                    aria-label={
                      side === 'home' ? '自チームの色' : '相手チームの色'
                    }
                    value={board.colors[side]}
                    onChange={(e) =>
                      edit((b) => ({
                        ...b,
                        colors: { ...b.colors, [side]: e.target.value },
                      }))
                    }
                  />
                </div>
              ))}
              {board.mode === '11v11' && (
                <label>
                  コーナーキック
                  <select value="" onChange={(e) => corner(e.target.value)}>
                    <option value="">配置を選ぶ</option>
                    {Object.keys(cornerKickFormations).map((k) => (
                      <option key={k} value={k}>
                        {k.startsWith('right') ? '右' : '左'}CK・
                        {k.endsWith('defense') ? '守備' : '攻撃'}
                      </option>
                    ))}
                  </select>
                </label>
              )}
            </section>
            <section>
              <h2>選手・ボール</h2>
              <label>
                操作する駒
                <select
                  aria-label="操作する駒"
                  value={selection?.id ?? (selected === 'ball' ? 'ball' : '')}
                  onChange={(e) => {
                    setTool('select')
                    setSelected(e.target.value || null)
                  }}
                >
                  <option value="">未選択</option>
                  <option value="ball">ボール</option>
                  {board.players.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.side === 'home' ? '自' : '相手'} {p.number} {p.name}
                    </option>
                  ))}
                </select>
              </label>
              {selection && (
                <div className="player-edit">
                  <small>
                    位置 X {selection.x.toFixed(1)} m / Z{' '}
                    {selection.z.toFixed(1)} m
                  </small>
                  <label>
                    選手名
                    <input
                      value={selection.name}
                      maxLength={32}
                      onChange={(e) => updatePlayer({ name: e.target.value })}
                    />
                  </label>
                  <div className="pair">
                    <label>
                      背番号
                      <input
                        type="number"
                        min="0"
                        max="99"
                        value={selection.number}
                        onChange={(e) =>
                          updatePlayer({
                            number: Math.min(
                              99,
                              Math.max(0, Number(e.target.value)),
                            ),
                          })
                        }
                      />
                    </label>
                    <label>
                      身長 (cm)
                      <input
                        key={selection.id + ':' + selection.height}
                        type="number"
                        min="100"
                        max="210"
                        defaultValue={selection.height}
                        onBlur={(e) => {
                          const n = Math.min(
                            210,
                            Math.max(100, Number(e.target.value) || 175),
                          )
                          if (n !== selection.height)
                            updatePlayer({ height: n })
                          else e.target.value = String(n)
                        }}
                      />
                    </label>
                  </div>
                  <label>
                    向き {selection.heading}°
                    <input
                      type="range"
                      min="0"
                      max="359"
                      value={selection.heading}
                      onChange={(e) =>
                        updatePlayer({ heading: Number(e.target.value) })
                      }
                    />
                  </label>
                </div>
              )}
            </section>
            <section>
              <h2>描画</h2>
              <div className="tool-grid">
                {Object.entries(tools).map(([key, title]) => (
                  <button
                    key={key}
                    aria-pressed={tool === key}
                    onClick={() => {
                      setTool(key as Tool)
                      setSelected(null)
                    }}
                  >
                    {title}
                  </button>
                ))}
              </div>
              {tool !== 'select' && (
                <>
                  <label>
                    描画色
                    <input
                      type="color"
                      value={drawColor}
                      onChange={(e) => setDrawColor(e.target.value)}
                    />
                  </label>
                  {tool === 'text' ? (
                    <label>
                      文字
                      <input
                        value={note}
                        maxLength={90}
                        onChange={(e) => setNote(e.target.value)}
                      />
                    </label>
                  ) : (
                    <label>
                      線幅
                      <input
                        type="range"
                        min="1"
                        max="12"
                        value={width}
                        onChange={(e) => setWidth(Number(e.target.value))}
                      />
                    </label>
                  )}
                  {tool === 'pen' && (
                    <label>
                      線種
                      <select
                        value={lineStyle}
                        onChange={(e) =>
                          setLineStyle(e.target.value as LineStyle)
                        }
                      >
                        {Object.entries({
                          solid: '実線',
                          dashed: '破線',
                          dotted: '点線',
                          wavy: '波線',
                          zigzag: 'ジグザグ',
                        }).map(([v, n]) => (
                          <option key={v} value={v}>
                            {n}
                          </option>
                        ))}
                      </select>
                    </label>
                  )}
                </>
              )}
              {drawing && (
                <button
                  onClick={() => {
                    edit((b) => ({
                      ...b,
                      drawings: b.drawings.filter((d) => d.id !== selected),
                    }))
                    setSelected(null)
                  }}
                >
                  選択した描画を削除
                </button>
              )}
              <small>描画 {board.drawings.length} 件</small>
            </section>
            <section>
              <h2>表示</h2>
              <div className="checks">
                {(
                  Object.keys(toggleLabels) as (keyof typeof toggleLabels)[]
                ).map((key) => (
                  <label key={key}>
                    <input
                      type="checkbox"
                      checked={settings[key]}
                      onChange={(e) =>
                        setSettings({ ...settings, [key]: e.target.checked })
                      }
                    />
                    {toggleLabels[key]}
                  </label>
                ))}
              </div>
              <label>
                芝の色
                <input
                  type="color"
                  value={settings.pitchColor}
                  onChange={(e) =>
                    setSettings({ ...settings, pitchColor: e.target.value })
                  }
                />
              </label>
            </section>
          </aside>
        )}
        <div className="field-panel">
          <nav aria-label="視点">
            <div>
              {Object.entries(views).map(([key, title]) => (
                <button
                  key={key}
                  aria-pressed={view === key}
                  onClick={() => setView(key as CameraView)}
                >
                  {title}
                </button>
              ))}
            </div>
            <div>
              <button aria-pressed={dual} onClick={() => setDual(!dual)}>
                2画面
              </button>
              <button aria-pressed={locked} onClick={() => setLocked(!locked)}>
                視点固定
              </button>
              <button
                onClick={() => {
                  setReset(reset + 1)
                }}
              >
                視点リセット
              </button>
            </div>
          </nav>
          <div className={'views' + (dual ? ' split' : '')}>
            <div className="viewport" aria-label="戦術ボード">
              <BoardView {...sceneProps} view={view} />
            </div>
            {dual && (
              <div className="viewport" aria-label="比較用ボード">
                <BoardView
                  {...sceneProps}
                  view={view === 'top' ? 'orbit' : 'top'}
                />
              </div>
            )}
          </div>
          <footer aria-live="polite">
            {hint}
            <span>
              {formats[board.mode]} · 選手 {board.players.length} 人
            </span>
          </footer>
        </div>
      </div>
    </main>
  )
}
