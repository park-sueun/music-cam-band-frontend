'use client'

import { useCallback } from 'react'
import { useAppStore } from '@/store/appStore'
import { audioManager } from '@/features/audio/audioManager'
import type { DrumType } from '@/features/audio/drumEngine'

interface Pad {
  sound: DrumType
  label: string
  shortcut: string
  className: string
}

const PADS: Pad[] = [
  { sound: 'crash', label: '크래시', shortcut: 'Q', className: 'crash-pad' },
  { sound: 'hihat', label: '하이햇', shortcut: 'W', className: 'hi-hat-pad' },
  { sound: 'ride',  label: '라이드', shortcut: 'E', className: 'ride-pad'  },
  { sound: 'tom1',  label: '탐1',    shortcut: 'A', className: 'tom1-pad'  },
  { sound: 'snare', label: '스네어', shortcut: 'S', className: 'snare-pad' },
  { sound: 'tom2',  label: '탐2',    shortcut: 'D', className: 'tom2-pad'  },
  { sound: 'kick',  label: '킥',     shortcut: 'Space', className: 'kick-pad' },
]

export function DrumPad() {
  const bpm = useAppStore((s) => s.bpm)

  const triggerHit = useCallback((pad: HTMLElement, sound: DrumType) => {
    audioManager.playDrum(sound)
    pad.classList.add('hit')
    setTimeout(() => pad.classList.remove('hit'), 100)
  }, [])

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>, sound: DrumType) => {
      e.preventDefault()
      triggerHit(e.currentTarget, sound)
    },
    [triggerHit],
  )

  return (
    <div className="play-instrument" id="drum-kit">
      <div className="drum-stage">
        {PADS.map((pad) => (
          <div
            key={pad.sound}
            className={`drum-pad ${pad.className}`}
            data-sound={pad.sound}
            onPointerDown={(e) => handlePointerDown(e, pad.sound)}
          >
            <span>{pad.label}</span>
            <span className="pad-shortcut">{pad.shortcut}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

/** Returns the drum keymap: key → DrumType */
export const DRUM_KEYMAP: Record<string, DrumType> = {
  q: 'crash', w: 'hihat', e: 'ride',
  a: 'tom1',  s: 'snare', d: 'tom2',
  ' ': 'kick',
}
