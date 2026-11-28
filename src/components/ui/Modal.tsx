import type { ReactNode } from 'react'
import './Modal.css'

type ModalProps = {
  children: ReactNode
  isOpen: boolean
  title: string
  onClose: () => void
}

export function Modal({ children, isOpen, onClose, title }: ModalProps) {
  if (!isOpen) {
    return null
  }

  return (
    <div className="modal-backdrop" role="presentation">
      <section
        aria-labelledby="modal-title"
        aria-modal="true"
        className="modal-panel"
        role="dialog"
      >
        <header className="modal-header">
          <h2 id="modal-title">{title}</h2>
          <button
            className="modal-close-button"
            type="button"
            aria-label="Fechar"
            onClick={onClose}
          >
            x
          </button>
        </header>
        {children}
      </section>
    </div>
  )
}
