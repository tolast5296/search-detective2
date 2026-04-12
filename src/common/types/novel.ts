/** ノベルパート台詞行（novel_screens.md §1） */
export interface DialogueLine {
  speaker: string
  text: string
  emotion?: string
}

/** 選択肢（novel_screens.md §3） */
export interface Choice {
  id: string
  label: string
  nextSceneId: string
  isSpecial?: boolean
}

/** キャラクター出現情報（component_tree.md §3.2） */
export interface CharacterAppearance {
  characterId: string
  position: 'left' | 'center' | 'right'
  expression: string
}

/** シーンデータ（novel_screens.md §1-§3） */
export interface SceneData {
  id: string
  lines: DialogueLine[]
  nextSceneId?: string
  choices?: Choice[]
  characterAppearance?: CharacterAppearance
}

/** フェーズ遷移トリガー（phase_transitions.md §2-§3） */
export interface PhaseTransitionTriggers {
  toPhase2: string
  toPhase2_5?: string
  toEnding: string
}
