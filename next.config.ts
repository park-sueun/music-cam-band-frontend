import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // MediaPipe packages are CommonJS and need transpiling
  transpilePackages: [
    '@mediapipe/hands',
    '@mediapipe/camera_utils',
    '@mediapipe/drawing_utils',
  ],
}

export default nextConfig
