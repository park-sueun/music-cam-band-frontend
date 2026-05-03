'use client'

import { useEffect, useRef, useState } from 'react'

let _showToast: ((msg: string, duration?: number) => void) | null = null

export function showToast(msg: string, duration = 3000) {
  _showToast?.(msg, duration)
}

export function Toast() {
  const [msg, setMsg] = useState('')
  const [visible, setVisible] = useState(false)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    _showToast = (text, duration = 3000) => {
      if (timerRef.current) clearTimeout(timerRef.current)
      setMsg(text)
      setVisible(true)
      timerRef.current = setTimeout(() => setVisible(false), duration)
    }
    return () => { _showToast = null }
  }, [])

  return (
    <div className={`toast${visible ? ' show' : ''}`}>{msg}</div>
  )
}
