'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAppStore } from '@/store/appStore'
import { LoginModal } from '@/components/LoginModal'
import { showToast } from '@/components/Toast'

const FAKE_USERS = [
  { name: 'Akira T.',  country: '🇯🇵 일본', instrument: '🎸 기타',     genre: '록',        level: '고급', avatar: '🎸', color: '#1e3a5f', compat: 94 },
  { name: 'Sarah M.',  country: '🇺🇸 미국', instrument: '🎸 베이스',   genre: '록/재즈',   level: '중급', avatar: '🎵', color: '#1a3d2e', compat: 88 },
  { name: 'Lucas B.',  country: '🇧🇷 브라질', instrument: '🎹 피아노', genre: '팝/보사노바', level: '고급', avatar: '🎹', color: '#3b1f5e', compat: 82 },
  { name: 'Mei L.',    country: '🇨🇳 중국', instrument: '🎤 보컬',     genre: '팝',        level: '중급', avatar: '🎤', color: '#5c1a1a', compat: 79 },
  { name: 'Hanna K.',  country: '🇩🇪 독일', instrument: '🎻 바이올린', genre: '클래식/록', level: '고급', avatar: '🎻', color: '#1a3a3a', compat: 75 },
]

type Stage = 'setup' | 'loading' | 'results'

export default function MatchPage() {
  const router = useRouter()
  const { isGuest, setPendingAction } = useAppStore()
  const [stage, setStage] = useState<Stage>('setup')
  const [loginModal, setLoginModal] = useState(false)

  const findMatch = () => {
    if (isGuest) {
      setPendingAction(() => startMatch())
      setLoginModal(true)
      return
    }
    startMatch()
  }

  const startMatch = () => {
    setStage('loading')
    setTimeout(() => setStage('results'), 1200)
  }

  return (
    <div className="screen active">
      <nav className="navbar">
        <button className="btn btn-ghost" onClick={() => router.push('/play')}>
          ← 뒤로
        </button>
        <div className="logo">밴드 매칭</div>
        <div />
      </nav>

      <div className="container">
        {stage === 'setup' && (
          <div className="match-profile-setup">
            <h2>음악 프로필 설정</h2>
            <p>취향에 맞는 밴드 멤버를 찾아드립니다</p>

            <div className="profile-form">
              <TagGroup
                label="내 악기"
                options={['🥁 드럼', '🎹 피아노', '🎸 기타', '🎸 베이스', '🎤 보컬', '🎻 바이올린']}
                defaultSelected={['🥁 드럼']}
              />
              <TagGroup
                label="선호 장르"
                options={['록', '재즈', '팝', '클래식', 'EDM', '힙합']}
                defaultSelected={['록']}
              />
              <LevelGroup />
              <button className="btn btn-primary btn-full" onClick={findMatch}>
                🔍 밴드 멤버 찾기
              </button>
            </div>
          </div>
        )}

        {stage === 'loading' && (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 80 }}>
            <div className="spinner" />
          </div>
        )}

        {stage === 'results' && (
          <div className="match-results">
            <div className="match-header">
              <h2>매칭된 밴드 멤버</h2>
              <p>당신의 프로필과 잘 맞는 음악가들이에요</p>
            </div>
            <div className="match-list">
              {FAKE_USERS.map((user) => (
                <div key={user.name} className="match-card">
                  <div className="match-avatar" style={{ background: user.color }}>
                    {user.avatar}
                  </div>
                  <div className="match-info">
                    <div className="match-name">{user.name}</div>
                    <div className="match-meta">
                      {user.country} · {user.instrument}
                    </div>
                    <div className="match-tags">
                      <span className="match-tag">{user.genre}</span>
                      <span className="match-tag">{user.level}</span>
                    </div>
                  </div>
                  <div className="match-compatibility">
                    <div className="compat-score">{user.compat}%</div>
                    <div className="compat-label">호환성</div>
                  </div>
                  <div className="match-actions">
                    <button
                      className="btn btn-primary btn-sm"
                      onClick={() => showToast(`${user.name}에게 밴드 초대를 보냈어요! 🎸`)}
                    >
                      밴드 초대
                    </button>
                    <button className="btn btn-ghost btn-sm">프로필</button>
                  </div>
                </div>
              ))}
            </div>
            <button
              className="btn btn-outline btn-full"
              onClick={() => setStage('setup')}
            >
              다시 찾기
            </button>
          </div>
        )}
      </div>

      <LoginModal
        open={loginModal}
        title="밴드 매칭하기"
        desc="전 세계 음악가와 밴드를 결성하려면 로그인이 필요합니다."
        onClose={() => setLoginModal(false)}
      />
    </div>
  )
}

function TagGroup({
  label,
  options,
  defaultSelected,
}: {
  label: string
  options: string[]
  defaultSelected: string[]
}) {
  const [selected, setSelected] = useState(new Set(defaultSelected))
  const toggle = (v: string) =>
    setSelected((s) => {
      const next = new Set(s)
      next.has(v) ? next.delete(v) : next.add(v)
      return next
    })

  return (
    <div className="form-group">
      <label>{label}</label>
      <div className="tag-select">
        {options.map((opt) => (
          <button
            key={opt}
            className={`tag${selected.has(opt) ? ' selected' : ''}`}
            onClick={() => toggle(opt)}
          >
            {opt}
          </button>
        ))}
      </div>
    </div>
  )
}

function LevelGroup() {
  const [level, setLevel] = useState('intermediate')
  return (
    <div className="form-group">
      <label>실력 수준</label>
      <div className="level-select">
        {[
          { val: 'beginner', label: '입문' },
          { val: 'intermediate', label: '중급' },
          { val: 'advanced', label: '고급' },
        ].map(({ val, label }) => (
          <button
            key={val}
            className={`level-btn${level === val ? ' selected' : ''}`}
            onClick={() => setLevel(val)}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  )
}
