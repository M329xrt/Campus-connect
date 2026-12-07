import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { eventService } from '../services/eventService';
import EventForm from '../components/EventForm';

export default function CreateEventPage() {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState('');

  const handleSubmit = async (payload) => {
    try {
      setSubmitting(true);
      setApiError('');
      const created = await eventService.createEvent(payload);
      navigate(`/events/${created.id}`, { replace: true });
    } catch (err) {
      setApiError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Link
        to="/organizer"
        className="inline-flex items-center gap-2 text-sm font-medium text-[#525B6B] hover:text-[#14181F] transition-colors"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>Back to Organizer Hub</span>
      </Link>

      <div className="mt-6 bg-white border border-stone-200 rounded-xl p-6 sm:p-8">
        <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#14181F]">
          Create Campus Event
        </h1>
        <p className="mt-1.5 text-sm text-[#525B6B]">
          Publish an upcoming session to the campus calendar. All times use UTC.
        </p>

        <div className="mt-6 pt-6 border-t border-stone-200">
          <EventForm
            submitLabel="Publish event"
            submitting={submitting}
            apiError={apiError}
            onSubmit={handleSubmit}
            onCancel={() => navigate('/organizer')}
          />
        </div>
      </div>
    </div>
  );
}
