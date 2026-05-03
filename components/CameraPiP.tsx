'use client'

import { forwardRef, useState } from 'react'

interface CameraPiPProps {
  videoRef: React.RefObject<HTMLVideoElement | null>
  canvasRef: React.RefObject<HTMLCanvasElement | null>
  onEnableCamera: () => void
  cameraActive: boolean
  onToggleCamera: () => void
}

export const CameraPiP = forwardRef<HTMLDivElement, CameraPiPProps>(
  function CameraPiP(
    { videoRef, canvasRef, onEnableCamera, cameraActive, onToggleCamera },
    ref,
  ) {
    const [expanded, setExpanded] = useState(false)

    return (
      <div
        ref={ref}
        className={`camera-section${expanded ? ' pip-expanded' : ''}`}
      >
        <div className="camera-wrapper">
          <video
            ref={videoRef}
            id="camera-video"
            autoPlay
            playsInline
            muted
          />
          <canvas ref={canvasRef} id="camera-canvas" />
          {!cameraActive && (
            <div className="camera-overlay">
              <div className="camera-placeholder">
                <div className="camera-icon">📷</div>
                <p>카메라 허용</p>
                <button
                  className="btn btn-primary btn-sm"
                  onClick={onEnableCamera}
                >
                  켜기
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="camera-controls">
          <button
            className="camera-pip-btn"
            title={cameraActive ? '카메라 끄기' : '카메라 켜기'}
            onClick={onToggleCamera}
          >
            ✕
          </button>
          <button
            className="camera-pip-btn"
            title="크기 조절"
            onClick={() => setExpanded((v) => !v)}
          >
            ⤢
          </button>
        </div>
      </div>
    )
  },
)
