'use client'

import { useEffect, useRef, useState } from 'react'
import { useAppStore } from '@/store/appStore'
import { audioManager } from '@/features/audio/audioManager'

export function Metronome() {
  const { bpm, setBpm } = useAppStore()
  const [on, setOn] = useState(false)
  const [beat, setBeat] = useState(0)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const beatIndexRef = useRef(0)

  const stop = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
    setBeat(-1)
  }

  const start = (currentBpm: number) => {
    stop()
    const ms = (60 / currentBpm) * 1000
    beatIndexRef.current = 0
    intervalRef.current = setInterval(() => {
      const idx = beatIndexRef.current
      setBeat(idx)
      audioManager.playDrum('metronome', idx === 0)
      beatIndexRef.current = (idx + 1) % 4
    }, ms)
  }

  useEffect(() => {
    if (on) start(bpm)
    return stop
  }, [on, bpm]) // restart when BPM changes while on

  useEffect(() => () => stop(), [])

  return (
    <div className="metronome-bar">
      <button
        className="btn btn-ghost btn-sm"
        style={on ? { color: 'var(--accent2)' } : undefined}
        onClick={() => setOn((v) => !v)}
      >
        🎵 메트로놈
      </button>

      <div className="bpm-control">
        <button className="bpm-adj" onClick={() => setBpm(bpm - 5)}>−</button>
        <span id="bpm-display">{bpm} BPM</span>
        <button className="bpm-adj" onClick={() => setBpm(bpm + 5)}>+</button>
      </div>

      <div className="metro-beats">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className={`beat${beat === i ? (i === 0 ? ' accent' : ' active') : ''}`}
          />
        ))}
      </div>
    </div>
  )
}
