'use client'

import { useCallback } from 'react'
import { useAppStore } from '@/store/appStore'
import { audioManager } from '@/features/audio/audioManager'

const WHITE_NOTES = ['C', 'D', 'E', 'F', 'G', 'A', 'B']
const BLACK_NOTES: Record<number, string> = {
  0: 'C#', 1: 'D#', 3: 'F#', 4: 'G#', 5: 'A#',
}
export const PIANO_SHORTCUTS: Record<string, string> = {
  a: 'C', s: 'D', d: 'E', f: 'F', g: 'G', h: 'A', j: 'B',
  w: 'C#', e: 'D#', t: 'F#', y: 'G#', u: 'A#',
}

interface PianoKey {
  note: string
  octave: number
  isBlack: boolean
  leftPercent?: number
  widthPercent: number
  shortcut?: string
}

function buildKeys(baseOctave: number, numOctaves = 2): PianoKey[] {
  const keys: PianoKey[] = []
  const numWhite = WHITE_NOTES.length * numOctaves
  const whiteWidth = 100 / numWhite
  let whiteIndex = 0

  for (let o = 0; o < numOctaves; o++) {
    const oct = baseOctave + o
    WHITE_NOTES.forEach((note, i) => {
      const shortcut =
        o === 0
          ? Object.entries(PIANO_SHORTCUTS).find(([, n]) => n === note)?.[0]
          : undefined
      keys.push({
        note,
        octave: oct,
        isBlack: false,
        widthPercent: whiteWidth,
        shortcut,
      })

      if (BLACK_NOTES[i] !== undefined) {
        const blackNote = BLACK_NOTES[i]
        const bShortcut =
          o === 0
            ? Object.entries(PIANO_SHORTCUTS).find(
                ([, n]) => n === blackNote,
              )?.[0]
            : undefined
        keys.push({
          note: blackNote,
          octave: oct,
          isBlack: true,
          leftPercent: (whiteIndex + 1) * whiteWidth - whiteWidth * 0.3,
          widthPercent: whiteWidth * 0.7,
          shortcut: bShortcut,
        })
      }
      whiteIndex++
    })
  }
  return keys
}

export function Piano() {
  const octave = useAppStore((s) => s.octave)
  const setOctave = useAppStore((s) => s.setOctave)
  const keys = buildKeys(octave)

  const activateKey = useCallback(
    (key: HTMLElement, note: string, keyOctave: number) => {
      audioManager.playPiano(note, keyOctave)
      key.classList.add('active')
      setTimeout(() => key.classList.remove('active'), 300)
    },
    [],
  )

  return (
    <div className="play-instrument" id="piano-kit">
      <div className="piano-stage">
        <div className="octave-nav">
          <button
            className="bpm-adj"
            onClick={() => setOctave(octave - 1)}
            disabled={octave <= 1}
          >
            −
          </button>
          <span className="bpm-display">옥타브 {octave}</span>
          <button
            className="bpm-adj"
            onClick={() => setOctave(octave + 1)}
            disabled={octave >= 7}
          >
            +
          </button>
        </div>

        <div className="piano-keyboard" id="piano-keyboard">
          {keys.map((k) => (
            <div
              key={`${k.note}${k.octave}`}
              className={`piano-key ${k.isBlack ? 'black-key' : 'white-key'}`}
              data-note={k.note}
              data-octave={k.octave}
              style={
                k.isBlack
                  ? { left: `${k.leftPercent}%`, width: `${k.widthPercent}%` }
                  : { width: `${k.widthPercent}%` }
              }
              onPointerDown={(e) => {
                e.preventDefault()
                activateKey(e.currentTarget, k.note, k.octave)
              }}
            >
              <span className="key-note">
                {k.note}
                {k.octave}
              </span>
              {k.shortcut && (
                <span className="key-shortcut">
                  {k.shortcut.toUpperCase()}
                </span>
              )}
            </div>
          ))}
        </div>
        <div className="piano-hint">
          키보드: A S D F G H J (흰 건반) | W E T Y U (검은 건반)
        </div>
      </div>
    </div>
  )
}
