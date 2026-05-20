import EventForm from '../../../components/content/EventForm';

export default function CreateEventPage() {
  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white">Host an Event</h1>
        <p className="mt-2 text-gray-600 dark:text-gray-400">Create an immersive physical or virtual experience for the TreTies community.</p>
      </div>

      <EventForm />
    </div>
  );
}
