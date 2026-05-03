'use client'

import { useEffect, useRef, useCallback } from 'react'
import type { Instrument } from '@/store/appStore'
import {
  createTrackers,
  updateTracker,
  checkDrumHit,
  checkPianoHit,
} from './hitDetection'

export interface HandCursor {
  x: number
  y: number
  color: string
  label: string
  hitting: boolean
  hitRadius: number
}

const FINGER_TIPS = [4, 8, 12, 16, 20]
const FINGER_COLORS = ['#f59e0b', '#a855f7', '#10b981', '#3b82f6', '#ef4444']
const FINGER_LABELS = ['엄지', '검지', '중지', '약지', '새끼']

// ── Wait until CDN globals are available ──────────────────────────────────────
// MediaPipe is loaded as a CDN <Script> tag. We poll until window.Hands exists.
function waitForMediaPipe(): Promise<void> {
  return new Promise((resolve, reject) => {
    let attempts = 0
    const check = () => {
      if ((globalThis as any).Hands) {
        resolve()
        return
      }
      if (attempts++ > 100) {         // 10s timeout (100 × 100ms)
        reject(new Error('MediaPipe CDN 로드 실패'))
        return
      }
      setTimeout(check, 100)
    }
    check()
  })
}

interface UseHandTrackingOptions {
  instrument: Instrument
  videoRef: React.RefObject<HTMLVideoElement | null>
  cameraCanvasRef: React.RefObject<HTMLCanvasElement | null>
  cursorCanvasRef: React.RefObject<HTMLCanvasElement | null>
  instrumentSectionRef: React.RefObject<HTMLElement | null>
  onDrumHit: (sound: string, pad: Element) => void
  onPianoHit: (key: Element) => void
}

export function useHandTracking({
  instrument,
  videoRef,
  cameraCanvasRef,
  cursorCanvasRef,
  instrumentSectionRef,
  onDrumHit,
  onPianoHit,
}: UseHandTrackingOptions) {
  // Always-current instrument ref — onResults reads this, never a stale closure value
  const instrumentRef = useRef<Instrument>(instrument)
  useEffect(() => { instrumentRef.current = instrument }, [instrument])

  const trackersRef = useRef(createTrackers())
  const cursorsRef  = useRef<HandCursor[]>([])
  const animFrameRef = useRef<number>(0)
  const activeRef   = useRef(false)

  // ── Draw hand cursors on overlay canvas (runs every rAF) ────────────────────
  const renderCursors = useCallback(() => {
    const canvas = cursorCanvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')!
    ctx.clearRect(0, 0, canvas.width, canvas.height)

    cursorsRef.current.forEach((cursor) => {
      const x = cursor.x * canvas.width
      const y = cursor.y * canvas.height

      if (cursor.hitting) {
        ctx.beginPath()
        ctx.arc(x, y, cursor.hitRadius, 0, Math.PI * 2)
        ctx.strokeStyle = cursor.color
        ctx.globalAlpha = Math.max(0, 1 - cursor.hitRadius / 70)
        ctx.lineWidth = 2.5
        ctx.stroke()
        cursor.hitRadius += 5
        if (cursor.hitRadius > 70) { cursor.hitting = false; cursor.hitRadius = 10 }
        ctx.globalAlpha = 1
      }

      ctx.beginPath()
      ctx.arc(x, y, 16, 0, Math.PI * 2)
      ctx.strokeStyle = cursor.color
      ctx.globalAlpha = 0.55
      ctx.lineWidth = 2
      ctx.stroke()
      ctx.globalAlpha = 1

      ctx.beginPath()
      ctx.arc(x, y, 5, 0, Math.PI * 2)
      ctx.fillStyle = cursor.color
      ctx.fill()

      ctx.fillStyle = cursor.color
      ctx.font = 'bold 10px sans-serif'
      ctx.fillText(cursor.label, x + 10, y - 10)
    })

    animFrameRef.current = requestAnimationFrame(renderCursors)
  }, [cursorCanvasRef])

  useEffect(() => {
    animFrameRef.current = requestAnimationFrame(renderCursors)
    return () => cancelAnimationFrame(animFrameRef.current)
  }, [renderCursors])

  // ── Resize overlay canvas ────────────────────────────────────────────────────
  useEffect(() => {
    const section = instrumentSectionRef.current
    const canvas  = cursorCanvasRef.current
    if (!section || !canvas) return
    const resize = () => {
      canvas.width  = section.clientWidth
      canvas.height = section.clientHeight
    }
    resize()
    window.addEventListener('resize', resize)
    return () => window.removeEventListener('resize', resize)
  }, [instrumentSectionRef, cursorCanvasRef])

  // ── setup ────────────────────────────────────────────────────────────────────
  // Called once after getUserMedia succeeds. Waits for CDN globals, then starts
  // the MediaPipe loop. instrument is read via instrumentRef — never stale.
  const setup = useCallback(async () => {
    const video     = videoRef.current
    const camCanvas = cameraCanvasRef.current
    if (!video || !camCanvas) return

    activeRef.current = true

    // Sync camera canvas size with actual video dimensions
    const syncSize = () => {
      camCanvas.width  = video.videoWidth  || 640
      camCanvas.height = video.videoHeight || 480
    }
    video.addEventListener('loadedmetadata', syncSize)
    syncSize()

    // Wait until CDN scripts have defined window.Hands
    try {
      await waitForMediaPipe()
    } catch (err) {
      console.warn(err)
      return
    }

    const g = globalThis as any
    const Hands           = g.Hands
    const HAND_CONNECTIONS = g.HAND_CONNECTIONS
    // Cache drawing helpers once — do NOT import inside onResults (fires 30fps)
    const drawConnectors  = g.drawConnectors  ?? null
    const drawLandmarks   = g.drawLandmarks   ?? null

    const camCtx  = camCanvas.getContext('2d')!
    const trackers = trackersRef.current

    const hands = new Hands({
      locateFile: (file: string) =>
        `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`,
    })
    hands.setOptions({
      maxNumHands: 2,
      modelComplexity: 0,
      minDetectionConfidence: 0.7,
      minTrackingConfidence: 0.5,
    })

    hands.onResults((results: any) => {
      camCtx.clearRect(0, 0, camCanvas.width, camCanvas.height)
      cursorsRef.current = []

      if (!results.multiHandLandmarks?.length) return

      const section = instrumentSectionRef.current
      if (!section) return
      const rect = section.getBoundingClientRect()

      // Always read current instrument — never a stale closure value
      const currentInstrument = instrumentRef.current

      results.multiHandLandmarks.forEach((landmarks: any[], hi: number) => {
        const handKey = hi === 0 ? 'L' : 'R'

        // Draw skeleton once per hand (cached fns, no import)
        if (drawConnectors && HAND_CONNECTIONS) {
          drawConnectors(camCtx, landmarks, HAND_CONNECTIONS, {
            color: 'rgba(124,58,237,0.4)',
            lineWidth: 1.5,
          })
        }
        if (drawLandmarks) {
          drawLandmarks(camCtx, landmarks, {
            color: 'rgba(168,85,247,0.7)',
            lineWidth: 1,
            radius: 2,
          })
        }

        // Drums: index finger only. Piano: all 5 fingertips.
        const fingerIndices = currentInstrument === 'piano' ? [0, 1, 2, 3, 4] : [1]

        fingerIndices.forEach((fi) => {
          const tip     = landmarks[FINGER_TIPS[fi]]
          const screenX = (1 - tip.x) * window.innerWidth   // mirror
          const screenY = tip.y * window.innerHeight

          const tracker = trackers[handKey + fi]
          const deltaY  = updateTracker(tracker, screenY)

          const cursor: HandCursor = {
            x: (screenX - rect.left) / rect.width,
            y: (screenY - rect.top)  / rect.height,
            color: FINGER_COLORS[fi],
            label: FINGER_LABELS[fi],
            hitting: false,
            hitRadius: 10,
          }
          cursorsRef.current.push(cursor)

          if (currentInstrument === 'drums') {
            document.querySelectorAll('.drum-pad').forEach((pad) => {
              if (checkDrumHit(pad, screenX, screenY, deltaY, tracker)) {
                onDrumHit((pad as HTMLElement).dataset.sound ?? '', pad)
                cursor.hitting = true
                cursor.hitRadius = 10
              }
              const r = pad.getBoundingClientRect()
              pad.classList.toggle(
                'hover-glow',
                screenX >= r.left && screenX <= r.right &&
                screenY >= r.top  && screenY <= r.bottom,
              )
            })
          } else {
            document.querySelectorAll('.piano-key').forEach((key) => {
              if (checkPianoHit(key, screenX, screenY, deltaY, tracker)) {
                onPianoHit(key)
                cursor.hitting = true
                cursor.hitRadius = 10
              }
            })
          }
        })
      })
    })

    // Frame-send loop — avoids getUserMedia conflict from MediaPipe Camera utility
    const sendFrame = async () => {
      if (!activeRef.current) return
      if (video.readyState >= 2) {
        await hands.send({ image: video }).catch(() => {})
      }
      requestAnimationFrame(sendFrame)
    }
    requestAnimationFrame(sendFrame)

  // instrument intentionally omitted — read via instrumentRef inside onResults
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [videoRef, cameraCanvasRef, instrumentSectionRef, onDrumHit, onPianoHit])

  const stop = useCallback(() => {
    activeRef.current = false
    cursorsRef.current = []
  }, [])

  return { setup, stop }
}
