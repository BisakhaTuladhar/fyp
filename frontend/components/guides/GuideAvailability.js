import { Check, X } from 'lucide-react';
import { classNames } from '../../lib/utils';

export default function GuideAvailability({ availability = [] }) {
  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  
  // Transform availability array into a quick lookup map
  const availMap = {};
  availability.forEach(a => {
    availMap[a.dayOfWeek] = {
      isAvailable: a.isAvailable,
      start: a.startTime,
      end: a.endTime
    };
  });

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-subtle dark:shadow-none border border-gray-100 dark:border-gray-700 overflow-hidden transition-colors">
      <div className="px-6 py-5 border-b border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white">Typical Weekly Availability</h3>
      </div>
      <div className="divide-y divide-gray-100 dark:divide-gray-700">
        {daysOfWeek.map((day) => {
          const slot = availMap[day] || { isAvailable: false };
          
          return (
            <div key={day} className="px-6 py-4 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
              <div className="flex items-center w-1/3">
                <span className="font-medium text-gray-900 dark:text-white">{day}</span>
              </div>
              
              <div className="flex-1 flex justify-end items-center">
                {slot.isAvailable ? (
                  <div className="flex items-center text-sm font-medium text-gray-800 dark:text-gray-200">
                    <Check className="w-4 h-4 text-green-500 mr-2" />
                    {slot.start} - {slot.end}
                  </div>
                ) : (
                  <div className="flex items-center text-sm text-gray-400 dark:text-gray-500">
                    <X className="w-4 h-4 mr-2" />
                    Unavailable
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
      <div className="p-4 bg-primary-50 dark:bg-primary-900/30 text-xs text-primary-700 dark:text-primary-300 text-center font-medium">
        Actual availability may vary. Please select your dates in the booking form.
      </div>
    </div>
  );
}
