import type { Metadata } from 'next'
import './globals.css'
import { Toast } from '@/components/Toast'

export const metadata: Metadata = {
  title: 'MusicCam Band - 가상 악기 밴드 플랫폼',
  description: '카메라로 손동작을 인식해 드럼, 피아노를 연주하세요.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ko">
      <body>
        {children}
        <Toast />
      </body>
    </html>
  )
}
