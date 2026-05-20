'use client';
import { useState, useEffect } from 'react';
import { Modal } from '../ui/Modal';
import Button from '../ui/Button';
import Input from '../ui/Input';
import api from '../../lib/api';

export default function BookingFormModal({ 
  isOpen, 
  onClose, 
  onSave, 
  booking, 
  loading 
}) {
  const [formData, setFormData] = useState({
    travelerId: '',
    guideId: '',
    date: '',
    startTime: '',
    endTime: '',
    totalPrice: '',
    currency: 'USD',
    meetingPoint: { address: '' },
    specialRequests: '',
    status: 'pending',
    paymentStatus: 'unpaid'
  });

  const [users, setUsers] = useState({ travelers: [], guides: [] });
  const [fetchingUsers, setFetchingUsers] = useState(false);

  useEffect(() => {
    if (booking) {
      setFormData({
        travelerId: booking.travelerId?._id || booking.travelerId || '',
        guideId: booking.guideId?._id || booking.guideId || '',
        date: booking.date ? new Date(booking.date).toISOString().split('T')[0] : '',
        startTime: booking.startTime || '',
        endTime: booking.endTime || '',
        totalPrice: booking.totalPrice || '',
        currency: booking.currency || 'USD',
        meetingPoint: { 
          address: booking.meetingPoint?.address || '' 
        },
        specialRequests: booking.specialRequests || '',
        status: booking.status || 'pending',
        paymentStatus: booking.paymentStatus || 'unpaid'
      });
    } else {
      setFormData({
        travelerId: '',
        guideId: '',
        date: new Date().toISOString().split('T')[0],
        startTime: '09:00',
        endTime: '11:00',
        totalPrice: '',
        currency: 'USD',
        meetingPoint: { address: '' },
        specialRequests: '',
        status: 'pending',
        paymentStatus: 'unpaid'
      });
    }
  }, [booking, isOpen]);

  useEffect(() => {
    const fetchParticipants = async () => {
      if (!isOpen) return;
      setFetchingUsers(true);
      try {
        const [travelersRes, guidesRes] = await Promise.all([
          api.get('/admin/users?role=traveler&limit=100'),
          api.get('/admin/users?role=guide&limit=100')
        ]);
        setUsers({
          travelers: travelersRes.data.data,
          guides: guidesRes.data.data
        });
      } catch (err) {
        console.error('Failed to fetch participants', err);
      } finally {
        setFetchingUsers(false);
      }
    };
    fetchParticipants();
  }, [isOpen]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <Modal 
      isOpen={isOpen} 
      onClose={onClose} 
      title={booking ? 'Adjust Booking Schedule' : 'Manual Booking Override'} 
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* User Selection */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Traveler</label>
              <select
                required
                className="block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm py-2"
                value={formData.travelerId}
                onChange={(e) => setFormData({ ...formData, travelerId: e.target.value })}
                disabled={booking} // Suggest not allowing participant swaps on edit for stability, or keep it if admin needs fix
              >
                <option value="">Select Traveler</option>
                {users.travelers.map(u => <option key={u._id} value={u._id}>{u.name} ({u.email})</option>)}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Professional Guide</label>
              <select
                required
                className="block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm py-2"
                value={formData.guideId}
                onChange={(e) => setFormData({ ...formData, guideId: e.target.value })}
                disabled={booking}
              >
                <option value="">Select Guide</option>
                {users.guides.map(u => <option key={u._id} value={u._id}>{u.name} ({u.email})</option>)}
              </select>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
               <Input
                 label="Total Price"
                 type="number"
                 required
                 value={formData.totalPrice}
                 onChange={(e) => setFormData({ ...formData, totalPrice: e.target.value })}
               />
               <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Currency</label>
                  <select
                    className="block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm py-2"
                    value={formData.currency}
                    onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
                  >
                    <option value="USD">USD</option>
                    <option value="EUR">EUR</option>
                    <option value="GBP">GBP</option>
                    <option value="NPR">NPR</option>
                  </select>
               </div>
            </div>
          </div>

          {/* Schedule Selection */}
          <div className="space-y-4">
             <Input
               label="Booking Date"
               type="date"
               required
               value={formData.date}
               onChange={(e) => setFormData({ ...formData, date: e.target.value })}
             />
             <div className="grid grid-cols-2 gap-4">
                <Input
                  label="Start Time"
                  type="time"
                  required
                  value={formData.startTime}
                  onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                />
                <Input
                  label="End Time"
                  type="time"
                  required
                  value={formData.endTime}
                  onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                />
             </div>
             <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Global Status</label>
                <select
                  className="block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm py-2"
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                >
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="in_progress">In Progress</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
             </div>
          </div>
        </div>

        <Input
          label="Meeting Point Address"
          placeholder="e.g. Kathmandu Durbar Square Main Gate"
          required
          value={formData.meetingPoint.address}
          onChange={(e) => setFormData({ 
            ...formData, 
            meetingPoint: { ...formData.meetingPoint, address: e.target.value } 
          })}
        />

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Special Admin Notes / Requests</label>
          <textarea
            rows={3}
            className="block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm"
            value={formData.specialRequests}
            onChange={(e) => setFormData({ ...formData, specialRequests: e.target.value })}
          />
        </div>

        <div className="flex justify-end space-x-3 pt-4">
          <Button variant="ghost" type="button" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" isLoading={loading}>
            {booking ? 'Apply Changes' : 'Confirm Override'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
