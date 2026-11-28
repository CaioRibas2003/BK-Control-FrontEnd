import { useEffect } from 'react'
import './FeedbackMessage.css'

type FeedbackMessageProps = {
  message: string
  onDismiss?: () => void
  type: 'error' | 'success'
}

export function FeedbackMessage({ message, onDismiss, type }: FeedbackMessageProps) {
  useEffect(() => {
    const timeoutId = window.setTimeout(() => onDismiss?.(), 4000)
    return () => window.clearTimeout(timeoutId)
  }, [message, onDismiss])

  return <div className={`feedback feedback--${type}`}>{message}</div>
}
