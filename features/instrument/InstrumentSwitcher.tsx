'use client'

import { useEffect } from 'react'
import { useAppStore, type Instrument } from '@/store/appStore'
import { audioManager } from '@/features/audio/audioManager'

const INSTRUMENTS: { id: Instrument; label: string; emoji: string }[] = [
  { id: 'drums', label: '드럼', emoji: '🥁' },
  { id: 'piano', label: '피아노', emoji: '🎹' },
]

export function InstrumentSwitcher() {
  const { selectedInstrument, setInstrument } = useAppStore()

  // Keep the audio manager in sync with the Zustand store.
  // AudioContext is NOT recreated — only routing logic changes.
  useEffect(() => {
    audioManager.setInstrument(selectedInstrument)
  }, [selectedInstrument])

  return (
    <div className="instrument-switcher">
      {INSTRUMENTS.map(({ id, label, emoji }) => (
        <button
          key={id}
          className={`switcher-btn${selectedInstrument === id ? ' active' : ''}`}
          onClick={() => setInstrument(id)}
          aria-pressed={selectedInstrument === id}
        >
          <span className="switcher-emoji">{emoji}</span>
          <span>{label}</span>
        </button>
      ))}

      <style jsx>{`
        .instrument-switcher {
          display: flex;
          gap: 8px;
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: var(--radius);
          padding: 4px;
        }
        .switcher-btn {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 8px 16px;
          border: none;
          border-radius: calc(var(--radius) - 4px);
          background: transparent;
          color: var(--text-muted);
          font-size: 0.875rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.15s ease;
        }
        .switcher-btn:hover {
          color: var(--text);
          background: var(--surface2);
        }
        .switcher-btn.active {
          background: var(--accent);
          color: white;
          box-shadow: 0 0 12px var(--accent-glow);
        }
        .switcher-emoji {
          font-size: 1rem;
        }
      `}</style>
    </div>
  )
}
