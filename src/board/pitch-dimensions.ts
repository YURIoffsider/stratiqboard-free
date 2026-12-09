// ピッチの寸法定義

export interface PitchDimensions {
  length: number // ピッチの長さ（縦）
  width: number // ピッチの横幅
  goalAreaHeight: number
  goalAreaWidth: number
  penaltyAreaHeight: number
  penaltyAreaWidth: number
  centerCircleRadius: number
  penaltySpotDistance: number
  penaltyArcRadius: number
  cornerArcRadius: number
  goalWidth: number
  goalHeight: number
}

// 11人制サッカーのピッチ寸法（標準サイズ）
export const pitchDimensions11v11: PitchDimensions = {
  length: 105,
  width: 68,
  goalAreaHeight: 5.5,
  goalAreaWidth: 18.32,
  penaltyAreaHeight: 16.5,
  penaltyAreaWidth: 40.32,
  centerCircleRadius: 9.15,
  penaltySpotDistance: 11,
  penaltyArcRadius: 9.15,
  cornerArcRadius: 1,
  goalWidth: 7.32,
  goalHeight: 2.44,
}

// 8人制サッカーのピッチ寸法（日本のU12の8人制ver図参照）
export const pitchDimensions8v8: PitchDimensions = {
  length: 68, // 図参照：縦68m
  width: 50, // 図参照：横幅（標準的な8人制サイズ）
  goalAreaHeight: 4, // 図参照：4m
  goalAreaWidth: 13, // 図参照：ゴール幅8m + 左右4mずつ
  penaltyAreaHeight: 12, // 図参照：12m
  penaltyAreaWidth: 29, // 図参照：ゴール幅8m + 左右12mずつ
  centerCircleRadius: 7, // 図参照：直径14mなので半径7m
  penaltySpotDistance: 8, // 図参照：7m（左側）、9m（右側）- 平均値を使用
  penaltyArcRadius: 7, // 図参照：7m (センターサークル半径と同じ)
  cornerArcRadius: 1, // 図参照：1m
  goalWidth: 5.0, // 図参照：8m
  goalHeight: 2.15, // 図参照：高さ2.15m
}

// フットサルコートの寸法（国内一般規格に合わせた既定値）
export const pitchDimensionsFutsal: PitchDimensions = {
  length: 40, // 国際試合規格：40m
  width: 20, // 国際試合規格：20m
  goalAreaHeight: 3, // ゴールエリア：ゴールから前方3m
  goalAreaWidth: 6, // ゴールエリア：幅6m (ゴール幅3m + 左右1.5mずつ)
  penaltyAreaHeight: 0, // フットサルにはペナルティエリアなし
  penaltyAreaWidth: 0, // フットサルにはペナルティエリアなし
  centerCircleRadius: 3, // センターサークル：半径3m
  penaltySpotDistance: 6, // ペナルティマーク：ゴールラインから6m
  penaltyArcRadius: 0, // ペナルティアークなし（マークのみ）
  cornerArcRadius: 0.25, // コーナーアーク：25cm
  goalWidth: 3.0, // ゴール幅：3m
  goalHeight: 2.0, // ゴール高さ：2m
}

// ソサイチ（7人制）のピッチ寸法（最大サイズ）
export const pitchDimensionsSociety: PitchDimensions = {
  length: 55, // 最大サイズ：55m
  width: 35, // 最大サイズ：35m
  goalAreaHeight: 8, // ゴールエリア：前方8m
  goalAreaWidth: 15, // ゴールエリア幅：15m
  penaltyAreaHeight: 0, // ペナルティエリアなし（ソサイチにはペナルティエリアがない）
  penaltyAreaWidth: 0, // ペナルティエリアなし
  centerCircleRadius: 6, // センターサークル：半径6m（推測値）
  penaltySpotDistance: 6, // PKマーク：ゴールラインから6m（ゴールエリア内）
  penaltyArcRadius: 0, // ペナルティアークなし（マークのみ）
  cornerArcRadius: 1, // コーナーアーク：1m
  goalWidth: 5.0, // ゴール幅：5m
  goalHeight: 2.0, // ゴール高さ：2m
}

// ビーチサッカーのピッチ寸法（FIFA/BSWW規則）
export const pitchDimensionsBeach: PitchDimensions = {
  length: 37, // 縦37m（推奨サイズ）
  width: 28, // 横28m（推奨サイズ）
  goalAreaHeight: 9, // ゴールエリア：半径9m（半円形）
  goalAreaWidth: 9, // ゴールエリア：半径9m（半円形）
  penaltyAreaHeight: 0, // ペナルティエリアなし
  penaltyAreaWidth: 0, // ペナルティエリアなし
  centerCircleRadius: 3, // センターサークル：半径3m
  penaltySpotDistance: 9, // ペナルティマーク：ゴールラインから9m
  penaltyArcRadius: 0, // ペナルティアークなし
  cornerArcRadius: 0, // コーナーアークなし（砂地のため）
  goalWidth: 5.5, // ゴール幅：5.5m
  goalHeight: 2.2, // ゴール高さ：2.2m
}

// ピッチモードに応じた寸法を取得
export const getPitchDimensions = (
  mode: '11v11' | '8v8' | 'futsal' | 'society' | 'beach',
): PitchDimensions => {
  if (mode === '8v8') return pitchDimensions8v8
  if (mode === 'futsal') return pitchDimensionsFutsal
  if (mode === 'society') return pitchDimensionsSociety
  if (mode === 'beach') return pitchDimensionsBeach
  return pitchDimensions11v11
}
