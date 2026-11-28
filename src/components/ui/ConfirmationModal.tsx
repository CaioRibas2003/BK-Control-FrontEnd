import { Button } from './Button'
import { Modal } from './Modal'
import './ConfirmationModal.css'

type ConfirmationModalProps = {
  confirmLabel: string
  isLoading?: boolean
  isOpen: boolean
  message: string
  title: string
  variant?: 'primary' | 'danger'
  onCancel: () => void
  onConfirm: () => void
}

export function ConfirmationModal({
  confirmLabel,
  isLoading = false,
  isOpen,
  message,
  onCancel,
  onConfirm,
  title,
  variant = 'primary',
}: ConfirmationModalProps) {
  return (
    <Modal isOpen={isOpen} title={title} onClose={onCancel}>
      <div className="confirmation-modal">
        <p>{message}</p>
        <div className="confirmation-modal__actions">
          <Button type="button" disabled={isLoading} onClick={onCancel}>Cancelar</Button>
          <Button type="button" variant={variant} disabled={isLoading} onClick={onConfirm}>
            {isLoading ? 'Processando...' : confirmLabel}
          </Button>
        </div>
      </div>
    </Modal>
  )
}
