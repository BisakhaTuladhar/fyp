'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent } from '../ui/Card';
import Button from '../ui/Button';
import Input from '../ui/Input';
import MediaUploader from './MediaUploader';
import TagInput from './TagInput';
import api from '../../lib/api';
import { useToast } from '../../context/ToastContext';

export default function EventForm() {
  const router = useRouter();
  const toast = useToast();

  const [title, setTitle] = useState('');
  const [type, setType] = useState('workshop'); // workshop, meetup, performance, virtual_tour
  const [description, setDescription] = useState('');
  
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('10:00');
  const [endTime, setEndTime] = useState('12:00');
  
  const [locationType, setLocationType] = useState('physical');
  const [location, setLocation] = useState({ city: '', country: '', address: '', link: '' });
  
  const [capacity, setCapacity] = useState(20);
  const [price, setPrice] = useState(0);
  const [isFree, setIsFree] = useState(true);
  
  const [tags, setTags] = useState([]);
  const [media, setMedia] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !description || !date) {
      toast.error('Please fill out all required fields.');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        title,
        type,
        description,
        date,
        startTime,
        endTime,
        location: {
          ...location,
          type: locationType
        },
        capacity,
        price: isFree ? 0 : Number(price),
        tags,
        media
      };

      const res = await api.post('/events', payload);
      toast.success('Event published successfully!');
      router.push(`/events/${res.data.data._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create event');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="border-gray-100 shadow-subtle">
      <CardContent className="p-6 sm:p-8">
        <form onSubmit={handleSubmit} className="space-y-8">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <Input
                id="title"
                label="Event Title"
                placeholder="e.g. Traditional Nepali Cooking Workshop"
                value={title}
                onChange={e => setTitle(e.target.value)}
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Event Type</label>
              <select 
                className="block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm p-2 transition-colors"
                value={type}
                onChange={e => setType(e.target.value)}
              >
                <option value="workshop">Workshop / Class</option>
                <option value="meetup">Cultural Meetup</option>
                <option value="performance">Performance / Show</option>
                <option value="virtual_tour">Virtual Tour</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description</label>
            <textarea
              rows={5}
              className="block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm p-3 transition-colors"
              placeholder="What will attendees learn or experience?"
              value={description}
              onChange={e => setDescription(e.target.value)}
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Input
              id="date"
              type="date"
              label="Date"
              value={date}
              min={new Date().toISOString().split('T')[0]}
              onChange={e => setDate(e.target.value)}
              required
            />
            <Input
              id="startTime"
              type="time"
              label="Start Time"
              value={startTime}
              onChange={e => setStartTime(e.target.value)}
              required
            />
            <Input
              id="endTime"
              type="time"
              label="End Time"
              value={endTime}
              onChange={e => setEndTime(e.target.value)}
              required
            />
          </div>

          <div className="bg-gray-50 dark:bg-gray-800 p-6 rounded-xl border border-gray-100 dark:border-gray-700 space-y-4 transition-colors">
            <h4 className="font-semibold text-gray-900 dark:text-white">Location Settings</h4>
            
            <div className="flex space-x-4 mb-4">
              <label className="flex items-center">
                <input 
                  type="radio" 
                  name="locType" 
                  value="physical" 
                  checked={locationType === 'physical'}
                  onChange={() => setLocationType('physical')}
                  className="mr-2 text-primary-600 focus:ring-primary-500 dark:bg-gray-700 dark:border-gray-600"
                /> <span className="text-gray-900 dark:text-gray-200">Physical Address</span>
              </label>
              <label className="flex items-center">
                <input 
                  type="radio" 
                  name="locType" 
                  value="virtual" 
                  checked={locationType === 'virtual'}
                  onChange={() => setLocationType('virtual')}
                  className="mr-2 text-primary-600 focus:ring-primary-500 dark:bg-gray-700 dark:border-gray-600"
                /> <span className="text-gray-900 dark:text-gray-200">Virtual Meet</span>
              </label>
            </div>

            {locationType === 'physical' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input label="City" value={location.city} onChange={e => setLocation({...location, city: e.target.value})} required />
                <Input label="Country" value={location.country} onChange={e => setLocation({...location, country: e.target.value})} required />
                <div className="md:col-span-2">
                  <Input label="Full Address / Venue Name" value={location.address} onChange={e => setLocation({...location, address: e.target.value})} required />
                </div>
              </div>
            ) : (
              <div>
                <Input label="Meeting Link (Zoom, Meet, etc.)" type="url" placeholder="https://" value={location.link} onChange={e => setLocation({...location, link: e.target.value})} />
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Input
              id="capacity"
              type="number"
              label="Maximum Capacity"
              min="1"
              value={capacity}
              onChange={e => setCapacity(Number(e.target.value))}
              required
            />
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Pricing</label>
              <div className="flex items-center space-x-4">
                <label className="flex items-center text-gray-900 dark:text-gray-200">
                  <input type="checkbox" checked={isFree} onChange={() => setIsFree(!isFree)} className="mr-2 rounded border-gray-300 dark:border-gray-600 dark:bg-gray-700 text-primary-600" />
                  Free Event
                </label>
                {!isFree && (
                  <div className="flex-1">
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400 dark:text-gray-500">$</div>
                      <input 
                        type="number" 
                        min="1" 
                        className="pl-8 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white shadow-sm focus:border-primary-500 sm:text-sm p-2 transition-colors" 
                        value={price}
                        onChange={e => setPrice(e.target.value)}
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Topic Tags</label>
            <TagInput tags={tags} onChange={setTags} />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Event Banner / Photos</label>
            <MediaUploader onUploadSuccess={setMedia} maxFiles={3} />
          </div>

          <div className="pt-4 border-t border-gray-100 flex justify-end space-x-4">
            <Button type="button" variant="ghost" onClick={() => router.back()} disabled={loading}>
              Cancel
            </Button>
            <Button type="submit" size="lg" isLoading={loading}>
              Publish Event
            </Button>
          </div>

        </form>
      </CardContent>
    </Card>
  );
}
