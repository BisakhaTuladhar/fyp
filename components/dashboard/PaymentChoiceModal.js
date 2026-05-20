'use client';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { AlertCircle, Loader } from 'lucide-react';

export default function PaymentChoiceModal({ 
  isOpen, 
  onClose, 
  booking, 
  onKhalti, 
  onEsewa, 
  isProcessing 
}) {
  if (!booking) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => !isProcessing && onClose()}
      title="Complete Your Payment"
      maxWidth="md"
    >
      <div className="space-y-6">
        <div className="bg-primary-50 dark:bg-primary-900/10 p-4 rounded-xl flex items-start space-x-3">
          <AlertCircle className="w-5 h-5 text-primary-600 mt-0.5" />
          <div className="text-sm text-primary-800 dark:text-primary-300">
            You're paying <strong>${booking.totalPrice}</strong> for your session with <strong>{booking.guideId.name}</strong>.
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <button
            onClick={onKhalti}
            disabled={isProcessing}
            className="group flex flex-col items-center justify-center p-6 border-2 border-gray-100 dark:border-gray-800 rounded-2xl hover:border-purple-600 hover:bg-purple-50 dark:hover:bg-purple-900/10 transition-all duration-300 disabled:opacity-50"
          >
            <div className="w-16 h-12 flex items-center justify-center mb-3 grayscale group-hover:grayscale-0 transition-all">
               <img src="https://khalti.com/static/img/logo1.png" alt="Khalti" className="w-full object-contain" />
            </div>
            <span className="font-bold text-gray-700 dark:text-gray-300 group-hover:text-purple-700">Khalti</span>
          </button>

          <button
            onClick={onEsewa}
            disabled={isProcessing}
            className="group flex flex-col items-center justify-center p-6 border-2 border-gray-100 dark:border-gray-800 rounded-2xl hover:border-green-600 hover:bg-green-50 dark:hover:bg-green-900/10 transition-all duration-300 disabled:opacity-50"
          >
            <div className="w-16 h-12 flex items-center justify-center mb-3 grayscale group-hover:grayscale-0 transition-all">
              <img src="https://esewa.com.np/common/images/esewa_logo.png" alt="eSewa" className="w-full object-contain" />
            </div>
            <span className="font-bold text-gray-700 dark:text-gray-300 group-hover:text-green-700">eSewa</span>
          </button>
        </div>

        {isProcessing && (
          <div className="flex items-center justify-center space-x-2 text-primary-600 font-medium pt-2">
            <Loader className="w-5 h-5 animate-spin" />
            <span>Initiating Gateway...</span>
          </div>
        )}
      </div>
    </Modal>
  );
}
