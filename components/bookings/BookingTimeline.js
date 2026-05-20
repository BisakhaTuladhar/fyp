import { CheckCircle2, Clock, PlayCircle, XCircle, AlertCircle } from 'lucide-react';
import { classNames } from '../../lib/utils';

export default function BookingTimeline({ currentStatus }) {
  const steps = [
    { id: 'pending', label: 'Pending', icon: Clock },
    { id: 'confirmed', label: 'Confirmed', icon: CheckCircle2 },
    { id: 'in_progress', label: 'In Progress', icon: PlayCircle },
    { id: 'completed', label: 'Completed', icon: CheckCircle2 },
  ];

  const statusOrder = ['pending', 'confirmed', 'in_progress', 'completed'];

  if (currentStatus === 'cancelled') {
    return (
      <div className="flex items-center text-red-600 dark:text-red-400 p-4 bg-red-50 dark:bg-red-900/30 rounded-lg">
        <XCircle className="w-6 h-6 mr-3" />
        <span className="font-medium">This booking has been cancelled.</span>
      </div>
    );
  }

  if (currentStatus === 'disputed') {
    return (
      <div className="flex items-center text-orange-600 dark:text-orange-400 p-4 bg-orange-50 dark:bg-orange-900/30 rounded-lg">
        <AlertCircle className="w-6 h-6 mr-3" />
        <span className="font-medium">This booking currently has an active dispute.</span>
      </div>
    );
  }

  const currentIndex = statusOrder.indexOf(currentStatus);

  return (
    <div className="py-6">
      <div className="max-w-xl mx-auto">
        <div className="relative">
          <div className="absolute inset-0 flex items-center" aria-hidden="true">
            <div className="w-full border-t border-gray-200 dark:border-gray-700" />
          </div>
          <div className="relative flex justify-between">
            {steps.map((step, stepIdx) => {
              const isCompleted = statusOrder.indexOf(step.id) < currentIndex;
              const isCurrent = step.id === currentStatus;

              return (
                <div key={step.id} className="flex flex-col items-center">
                  <div 
                    className={classNames(
                      'h-10 w-10 rounded-full flex items-center justify-center ring-4 ring-white dark:ring-gray-800',
                      isCompleted ? 'bg-primary-600' : isCurrent ? 'bg-primary-100 dark:bg-primary-900/50 border-2 border-primary-600 dark:border-primary-400' : 'bg-gray-100 dark:bg-gray-700 border-2 border-gray-300 dark:border-gray-600'
                    )}
                  >
                    <step.icon 
                      className={classNames(
                        'h-5 w-5',
                        isCompleted ? 'text-white' : isCurrent ? 'text-primary-600 dark:text-primary-400' : 'text-gray-400 dark:text-gray-500'
                      )} 
                    />
                  </div>
                  <span 
                    className={classNames(
                      'mt-2 text-xs font-medium',
                      isCurrent ? 'text-primary-800 dark:text-primary-300' : 'text-gray-500 dark:text-gray-400'
                    )}
                  >
                    {step.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
