'use client';
import { Modal } from '../ui/Modal';
import Button from '../ui/Button';
import { AlertTriangle, AlertCircle } from 'lucide-react';

export default function ConfirmModal({ 
  isOpen, 
  onClose, 
  onConfirm, 
  title = "Are you sure?", 
  message, 
  confirmText = "Confirm", 
  variant = "danger",
  loading = false 
}) {
  const icons = {
    danger: <AlertTriangle className="h-12 w-12 text-red-500 mb-4" />,
    warning: <AlertCircle className="h-12 w-12 text-yellow-500 mb-4" />,
    info: <AlertCircle className="h-12 w-12 text-primary-500 mb-4" />
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} size="sm">
      <div className="flex flex-col items-center text-center">
        {icons[variant]}
        <p className="text-gray-600 dark:text-gray-400 mb-8">
          {message}
        </p>
        <div className="flex space-x-3 w-full">
          <Button 
            variant="outline" 
            className="flex-1" 
            onClick={onClose}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button 
            variant={variant === 'danger' ? 'danger' : 'primary'} 
            className="flex-1" 
            onClick={onConfirm}
            isLoading={loading}
          >
            {confirmText}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
