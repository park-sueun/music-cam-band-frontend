'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import Script from 'next/script'
import { useAppStore } from '@/store/appStore'
import { audioManager } from '@/features/audio/audioManager'
import { InstrumentSwitcher } from '@/features/instrument/InstrumentSwitcher'
import { DrumPad, DRUM_KEYMAP } from '@/features/instrument/DrumPad'
import { Piano, PIANO_SHORTCUTS } from '@/features/instrument/Piano'
import { useHandTracking } from '@/features/hand-tracking/useHandTracking'
import { CameraPiP } from '@/components/CameraPiP'
import { Metronome } from '@/components/Metronome'
import { LoginModal } from '@/components/LoginModal'
import { showToast } from '@/components/Toast'

export default function PlayPage() {
  const router = useRouter()
  const {
    selectedInstrument,
    playMode,
    isGuest,
    isRecording,
    setRecording,
    cameraActive,
    setCameraActive,
    octave,
    setPendingAction,
  } = useAppStore()

  const [loginModal, setLoginModal] = useState<{
    open: boolean
    title: string
    desc: string
  }>({ open: false, title: '', desc: '' })

  // Refs for camera/hand-tracking
  const videoRef = useRef<HTMLVideoElement>(null)
  const cameraCanvasRef = useRef<HTMLCanvasElement>(null)
  const cursorCanvasRef = useRef<HTMLCanvasElement>(null)
  const instrumentSectionRef = useRef<HTMLElement>(null)
  const videoStreamRef = useRef<MediaStream | null>(null)

  // ── Hand tracking callbacks ─────────────────────────────────────────────────
  const onDrumHit = useCallback((sound: string, pad: Element) => {
    audioManager.playDrum(sound as any)
    pad.classList.add('hit')
    setTimeout(() => pad.classList.remove('hit'), 100)
  }, [])

  const onPianoHit = useCallback((key: Element) => {
    const note = (key as HTMLElement).dataset.note!
    const keyOctave = parseInt((key as HTMLElement).dataset.octave!)
    audioManager.playPiano(note, keyOctave)
    key.classList.add('active')
    setTimeout(() => key.classList.remove('active'), 300)
  }, [])

  // Declare handTracking BEFORE enableCamera so setup/stop refs are always current
  const handTracking = useHandTracking({
    instrument: selectedInstrument,
    videoRef,
    cameraCanvasRef,
    cursorCanvasRef,
    instrumentSectionRef,
    onDrumHit,
    onPianoHit,
  })

  // Stable ref so enableCamera can always call the latest setup without being in deps
  const handTrackingSetupRef = useRef(handTracking.setup)
  const handTrackingStopRef = useRef(handTracking.stop)
  useEffect(() => {
    handTrackingSetupRef.current = handTracking.setup
    handTrackingStopRef.current = handTracking.stop
  }, [handTracking.setup, handTracking.stop])

  // ── Camera ──────────────────────────────────────────────────────────────────
  const enableCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: 'user' },
        audio: false,
      })
      videoStreamRef.current = stream
      const video = videoRef.current!
      video.srcObject = stream
      await video.play()
      setCameraActive(true)
      handTrackingSetupRef.current()   // always calls the latest setup
    } catch {
      showToast('카메라 접근에 실패했습니다.')
    }
  }, [setCameraActive])

  const disableCamera = useCallback(() => {
    handTrackingStopRef.current()    // halt frame loop
    videoStreamRef.current?.getTracks().forEach((t) => t.stop())
    videoStreamRef.current = null
    if (videoRef.current) videoRef.current.srcObject = null
    setCameraActive(false)
  }, [setCameraActive])

  // ── Keyboard shortcuts ──────────────────────────────────────────────────────
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.repeat) return
      if (selectedInstrument === 'drums') {
        const sound = DRUM_KEYMAP[e.key.toLowerCase()]
        if (sound) {
          audioManager.playDrum(sound)
          const pad = document.querySelector(`[data-sound="${sound}"]`)
          if (pad) {
            pad.classList.add('hit')
            setTimeout(() => pad.classList.remove('hit'), 100)
          }
        }
      } else {
        const note = PIANO_SHORTCUTS[e.key.toLowerCase()]
        if (note) {
          audioManager.playPiano(note, octave)
          const key = document.querySelector(
            `#piano-keyboard [data-note="${note}"][data-octave="${octave}"]`,
          )
          if (key) {
            key.classList.add('active')
            setTimeout(() => key.classList.remove('active'), 300)
          }
        }
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [selectedInstrument, octave])

  // ── Auto-enable camera in hand mode ────────────────────────────────────────
  useEffect(() => {
    if (playMode === 'hand') {
      setTimeout(enableCamera, 300)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // ── Cleanup on unmount ──────────────────────────────────────────────────────
  useEffect(() => () => disableCamera(), [disableCamera])

  const openLoginModal = (title: string, desc: string, action?: () => void) => {
    if (action) setPendingAction(action)
    setLoginModal({ open: true, title, desc })
  }

  return (
    <div className="screen active">
      {/* MediaPipe CDN — same as original index.html, loaded as global scripts */}
      <Script src="https://cdn.jsdelivr.net/npm/@mediapipe/hands/hands.js" strategy="afterInteractive" crossOrigin="anonymous" />
      <Script src="https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils/camera_utils.js" strategy="afterInteractive" crossOrigin="anonymous" />
      <Script src="https://cdn.jsdelivr.net/npm/@mediapipe/drawing_utils/drawing_utils.js" strategy="afterInteractive" crossOrigin="anonymous" />
      {/* Header */}
      <div className="play-header">
        <button
          className="btn btn-ghost"
          onClick={() => {
            disableCamera()
            router.push('/')
          }}
        >
          ← 뒤로
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div className="play-title">
            {selectedInstrument === 'drums' ? '🥁 드럼 연주' : '🎹 피아노 연주'}
          </div>
          {/* ── The core new feature: switch instrument without leaving the screen ── */}
          <InstrumentSwitcher />
        </div>

        <div className="play-header-right">
          <div className="latency-indicator">
            <span className={`latency-dot${cameraActive ? ' good' : ''}`} />
            <span>{cameraActive ? '카메라 활성' : '준비 중'}</span>
          </div>
          <button
            className="btn btn-outline btn-sm"
            style={isRecording ? { color: 'var(--red)' } : undefined}
            onClick={() => {
              if (!isRecording) {
                if (isGuest) {
                  openLoginModal(
                    '녹음하려면 로그인하세요',
                    '연주 결과를 저장하고 공유하려면 계정이 필요합니다.',
                  )
                  return
                }
                setRecording(true)
                showToast('녹음을 시작합니다 ⏺')
              } else {
                setRecording(false)
                showToast('녹음이 저장되었습니다 💾')
              }
            }}
          >
            {isRecording ? '⏹ 중지' : '⏺ 녹음'}
          </button>
          <button
            className="btn btn-primary btn-sm"
            onClick={() => {
              if (isGuest) {
                openLoginModal(
                  '합주 참여하기',
                  '전 세계 음악가들과 실시간 합주를 위해 로그인이 필요합니다.',
                  () => showToast('🎸 합주 방 찾는 중... (데모)'),
                )
              } else {
                showToast('🎸 합주 방 찾는 중... (데모)')
              }
            }}
          >
            🎸 합주 참여
          </button>
        </div>
      </div>

      {/* Play layout */}
      <div className="play-layout">
        <section
          className="instrument-section"
          ref={instrumentSectionRef}
          id="instrument-section"
        >
          {/* Hand cursor overlay */}
          <canvas ref={cursorCanvasRef} id="hand-cursor-canvas" />

          {/* Metronome bar */}
          <Metronome />

          {/* Instrument — swaps instantly based on Zustand state */}
          {selectedInstrument === 'drums' && <DrumPad />}
          {selectedInstrument === 'piano' && <Piano />}
        </section>
      </div>

      {/* Camera PiP */}
      <CameraPiP
        videoRef={videoRef}
        canvasRef={cameraCanvasRef}
        cameraActive={cameraActive}
        onEnableCamera={enableCamera}
        onToggleCamera={() => (cameraActive ? disableCamera() : enableCamera())}
      />

      {/* Recording banner */}
      {isRecording && (
        <div className="recording-banner">
          <span className="rec-dot" />
          녹음 중...
          <button
            className="btn btn-sm"
            onClick={() => {
              setRecording(false)
              showToast('녹음이 저장되었습니다 💾')
            }}
          >
            ⏹ 중지
          </button>
        </div>
      )}

      <LoginModal
        open={loginModal.open}
        title={loginModal.title}
        desc={loginModal.desc}
        onClose={() => setLoginModal((s) => ({ ...s, open: false }))}
      />
    </div>
  )
}
