import { useState, useEffect } from 'react';
import { Calendar, Clock } from 'lucide-react';
import Button from '../ui/Button';
import Input from '../ui/Input';
import { formatCurrency } from '../../lib/utils';
import useBookings from '../../hooks/useBookings';
import { useToast } from '../../context/ToastContext';
import { useRouter } from 'next/navigation';

export default function BookingForm({ guide, profile, onClose }) {
  const toast = useToast();
  const router = useRouter();
  const { createBooking } = useBookings();
  
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('09:00');
  const [duration, setDuration] = useState(2);
  const [meetingAddress, setMeetingAddress] = useState('');
  const [requirements, setRequirements] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [totalPrice, setTotalPrice] = useState(0);

  // Example hours range generator 09:00 -> 18:00
  const timeSlots = [];
  for(let i = 8; i <= 20; i++) {
    timeSlots.push(`${i < 10 ? '0'+i : i}:00`);
    timeSlots.push(`${i < 10 ? '0'+i : i}:30`);
  }

  useEffect(() => {
    if (profile?.pricing?.hourlyRate && duration) {
      setTotalPrice(profile.pricing.hourlyRate * duration);
    }
  }, [duration, profile]);

  const calculateEndTime = (start, dur) => {
    const [hours, mins] = start.split(':').map(Number);
    const endMins = mins + (dur * 60);
    const endHours = hours + Math.floor(endMins / 60);
    const remainingMins = endMins % 60;
    return `${endHours < 10 ? '0'+endHours : endHours}:${remainingMins === 0 ? '00' : remainingMins}`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!date) {
      toast.error('Please select a date');
      return;
    }

    if (!meetingAddress) {
      toast.error('Please specify a meeting point');
      return;
    }

    setLoading(true);
    try {
      const endTime = calculateEndTime(startTime, duration);
      
      const payload = {
        guideId: guide._id,
        guideProfileId: profile._id,
        date,
        startTime,
        endTime,
        meetingPoint: {
          address: meetingAddress
        },
        specialRequests: requirements
      };

      const data = await createBooking(payload);
      
      if (onClose) onClose();
      router.push(`/bookings/${data?._id}`);
      
    } catch (err) {
      // Error handled in hook
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-2">
      <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-100 dark:border-gray-700">
        <div>
          <h3 className="text-xl font-bold text-gray-900 dark:text-white">Book {guide?.name}</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">{formatCurrency(profile?.pricing?.hourlyRate)} / hour</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Select Date</label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400 dark:text-gray-500">
              <Calendar className="h-5 w-5" />
            </div>
            <input 
              type="date" 
              className="block w-full pl-10 rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm"
              min={new Date().toISOString().split('T')[0]}
              value={date}
              onChange={e => setDate(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Start Time</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400 dark:text-gray-500">
                <Clock className="h-5 w-5" />
              </div>
              <select 
                className="block w-full pl-10 rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm"
                value={startTime}
                onChange={e => setStartTime(e.target.value)}
              >
                {timeSlots.map(time => (
                  <option key={time} value={time}>{time}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Duration</label>
            <select 
              className="block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm"
              value={duration}
              onChange={e => setDuration(Number(e.target.value))}
            >
              {[1, 2, 3, 4, 5, 6, 7, 8].map(hrs => (
                <option key={hrs} value={hrs}>{hrs} hour{hrs > 1 ? 's' : ''}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
           <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Meeting Point Address</label>
           <Input 
             placeholder="Where should you meet? (e.g., Hotel Lobby, Specific Landmark)"
             value={meetingAddress}
             onChange={e => setMeetingAddress(e.target.value)}
             required
             className="p-3"
           />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Special Requirements (Optional)</label>
          <textarea
            rows={3}
            className="block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm p-3"
            placeholder="Any specific interests, dietary restrictions, or mobility needs?"
            value={requirements}
            onChange={e => setRequirements(e.target.value)}
          />
        </div>

        <div className="bg-gray-50 dark:bg-gray-700/50 p-4 rounded-lg flex items-center justify-between border border-gray-200 dark:border-gray-700">
          <span className="text-gray-700 dark:text-gray-300 font-medium">Total Price:</span>
          <span className="text-xl font-bold text-gray-900 dark:text-white">{formatCurrency(totalPrice)}</span>
        </div>

        <div className="pt-2">
          <Button type="submit" fullWidth isLoading={loading} size="lg">
            Request Booking
          </Button>
          <p className="text-center text-xs text-gray-500 dark:text-gray-400 mt-3">You won't be charged yet.</p>
        </div>
      </form>
    </div>
  );
}
