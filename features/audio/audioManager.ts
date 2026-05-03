/**
 * AudioManager — singleton that owns the AudioContext for the app's lifetime.
 *
 * Key constraint: do NOT recreate AudioContext on instrument switch.
 * Switching only changes the routing logic, not the context itself.
 */
import type { Instrument } from '@/store/appStore'
import { playDrumSound, type DrumType } from './drumEngine'
import { playPianoNote } from './pianoEngine'

export interface DrumInput {
  kind: 'drum'
  type: DrumType
  accent?: boolean
}

export interface PianoInput {
  kind: 'piano'
  note: string
  octave: number
}

export type AudioInput = DrumInput | PianoInput

class AudioManager {
  private static _instance: AudioManager
  private _ctx: AudioContext | null = null
  private _instrument: Instrument = 'drums'

  static getInstance(): AudioManager {
    if (!AudioManager._instance) {
      AudioManager._instance = new AudioManager()
    }
    return AudioManager._instance
  }

  /** Returns the shared AudioContext, resuming it if suspended. */
  getCtx(): AudioContext {
    if (!this._ctx) {
      this._ctx = new (
        window.AudioContext ||
        (window as Window & { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext!
      )()
    }
    if (this._ctx.state === 'suspended') {
      this._ctx.resume()
    }
    return this._ctx
  }

  /**
   * Switch the active instrument.
   * AudioContext is intentionally NOT recreated here — only the routing logic changes.
   */
  setInstrument(instrument: Instrument): void {
    this._instrument = instrument
  }

  get currentInstrument(): Instrument {
    return this._instrument
  }

  /** Route a play event to the correct engine based on current instrument. */
  play(input: AudioInput): void {
    const ctx = this.getCtx()
    if (input.kind === 'drum') {
      playDrumSound(ctx, input.type, input.accent)
    } else {
      playPianoNote(ctx, input.note, input.octave)
    }
  }

  /** Convenience: play a drum sound directly. */
  playDrum(type: DrumType, accent?: boolean): void {
    this.play({ kind: 'drum', type, accent })
  }

  /** Convenience: play a piano note directly. */
  playPiano(note: string, octave: number): void {
    this.play({ kind: 'piano', note, octave })
  }
}

export const audioManager = AudioManager.getInstance()
