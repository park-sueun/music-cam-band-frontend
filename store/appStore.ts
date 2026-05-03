import { create } from 'zustand'

export type Instrument = 'drums' | 'piano'
export type PlayMode = 'keyboard' | 'hand'

interface AppState {
  // Auth
  isGuest: boolean
  userName: string | null

  // Instrument — the core dynamic state
  selectedInstrument: Instrument
  playMode: PlayMode

  // Audio
  bpm: number
  octave: number

  // Camera
  cameraActive: boolean

  // Recording
  isRecording: boolean

  // Pending action to resume after login
  pendingAction: (() => void) | null
}

interface AppActions {
  setInstrument: (instrument: Instrument) => void
  setPlayMode: (mode: PlayMode) => void
  setBpm: (bpm: number) => void
  setOctave: (octave: number) => void
  setCameraActive: (active: boolean) => void
  setRecording: (recording: boolean) => void
  login: (userName: string) => void
  logout: () => void
  setPendingAction: (action: (() => void) | null) => void
}

export const useAppStore = create<AppState & AppActions>((set) => ({
  // Initial state
  isGuest: true,
  userName: null,
  selectedInstrument: 'drums',
  playMode: 'keyboard',
  bpm: 90,
  octave: 4,
  cameraActive: false,
  isRecording: false,
  pendingAction: null,

  // Actions
  setInstrument: (instrument) => set({ selectedInstrument: instrument }),
  setPlayMode: (mode) => set({ playMode: mode }),
  setBpm: (bpm) => set({ bpm: Math.max(40, Math.min(240, bpm)) }),
  setOctave: (octave) => set({ octave: Math.max(1, Math.min(7, octave)) }),
  setCameraActive: (active) => set({ cameraActive: active }),
  setRecording: (recording) => set({ isRecording: recording }),
  login: (userName) => set({ isGuest: false, userName }),
  logout: () => set({ isGuest: true, userName: null }),
  setPendingAction: (action) => set({ pendingAction: action }),
}))
