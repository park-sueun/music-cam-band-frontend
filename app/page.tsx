'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { useAppStore } from '@/store/appStore'
import { LoginModal } from '@/components/LoginModal'

export default function LandingPage() {
  const router = useRouter()
  const { setPendingAction } = useAppStore()
  const [modalOpen, setModalOpen] = useState(false)

  const goToPlay = () => router.push('/play')

  return (
    <div className="screen active">
      <nav className="navbar">
        <div className="logo">🎵 MusicCam Band</div>
        <button className="btn btn-outline" onClick={() => setModalOpen(true)}>
          로그인
        </button>
      </nav>

      <section className="hero">
        <div className="hero-badge">웹캠만 있으면 OK</div>
        <h1 className="hero-title">
          악기 없이도
          <br />
          <span className="gradient-text">세계와 함께 연주</span>
        </h1>
        <p className="hero-desc">
          카메라로 손동작을 인식해 드럼, 피아노를 연주하세요.
          <br />
          전 세계 음악가들과 실시간 합주, 밴드 결성까지 — 가입 없이 바로 시작.
        </p>

        <div className="hero-actions">
          <button className="btn btn-primary btn-lg" onClick={goToPlay}>
            🎸 게스트로 바로 시작
          </button>
          <button
            className="btn btn-ghost btn-lg"
            onClick={() => {
              setPendingAction(goToPlay)
              setModalOpen(true)
            }}
          >
            구글로 로그인
          </button>
        </div>
        <p className="hero-note">* 합주·저장·공유는 로그인 후 이용 가능</p>

        <div className="feature-cards">
          {[
            { icon: '📷', title: '카메라 연주', desc: '웹캠 손동작 인식으로 드럼, 피아노 연주' },
            { icon: '🌍', title: '글로벌 밴드 매칭', desc: '취향·악기·실력 기반으로 전 세계 밴드 결성' },
            { icon: '🎙️', title: '실시간 합주', desc: '동기화 상태 안내와 함께 원격 합주 경험' },
            { icon: '🎞️', title: '녹음 & 공유', desc: '합주 결과를 저장하고 커뮤니티에 공유' },
          ].map((f) => (
            <div key={f.title} className="feature-card">
              <div className="feature-icon">{f.icon}</div>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <LoginModal
        open={modalOpen}
        title="Google로 시작하기"
        desc="로그인 후 합주, 저장, 공유 기능을 모두 이용할 수 있어요."
        onClose={() => setModalOpen(false)}
      />
    </div>
  )
}
