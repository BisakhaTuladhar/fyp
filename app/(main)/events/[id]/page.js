'use client';
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import api from '../../../../lib/api';
import { useToast } from '../../../../context/ToastContext';
import { Loader } from '../../../../components/ui/Loader';
import EventDetail from '../../../../components/content/EventDetail';

export default function EventDetailPage() {
  const { id } = useParams();
  const toast = useToast();
  const router = useRouter();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const res = await api.get(`/events/${id}`);
        setEvent(res.data.data);
      } catch (err) {
        toast.error('Failed to load event details');
        router.push('/events');
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchEvent();
  }, [id, router, toast]);

  if (loading || !event) return <Loader fullscreen title="Loading event details..." />;

  return (
    <div className="max-w-5xl mx-auto pb-12">
      <EventDetail event={event} onUpdateEvent={(updated) => setEvent(updated)} />
    </div>
  );
}
