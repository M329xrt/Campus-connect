import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { eventService } from '../services/eventService';
import EventForm from '../components/EventForm';
import AlertBanner from '../components/AlertBanner';
import { PageLoader } from '../components/LoadingSkeleton';

export default function EditEventPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState('');

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        setLoading(true);
        const data = await eventService.getEventById(id);
        if (mounted) setEvent(data);
      } catch (err) {
        if (mounted) setLoadError(err.message);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    load();
    return () => {
      mounted = false;
    };
  }, [id]);

  const handleSubmit = async (payload) => {
    try {
      setSubmitting(true);
      setApiError('');
      await eventService.updateEvent(id, payload);
      navigate(`/events/${id}`, { replace: true });
    } catch (err) {
      setApiError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <PageLoader label="Loading event for editing..." />;
  }

  if (!event) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12">
        <AlertBanner type="error" message={loadError || 'Event not found.'} />
        <div className="mt-4">
          <Link to="/organizer" className="text-sm font-medium text-[#1D4ED8]">
            Back to Organizer Hub
          </Link>
        </div>
      </div>
    );
  }

  const isAuthorized = user?.role === 'ADMIN' || event.organizerId === user?.id;

  if (!isAuthorized) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12">
        <AlertBanner
          type="error"
          message="You can only edit events that you created."
        />
        <div className="mt-4">
          <Link to="/organizer" className="text-sm font-medium text-[#1D4ED8]">
            Back to Organizer Hub
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Link
        to={`/events/${id}`}
        className="inline-flex items-center gap-2 text-sm font-medium text-[#525B6B] hover:text-[#14181F] transition-colors"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>Back to event details</span>
      </Link>

      <div className="mt-6 bg-white border border-stone-200 rounded-xl p-6 sm:p-8">
        <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#14181F]">
          Edit Event
        </h1>
        <p className="mt-1.5 text-sm text-[#525B6B]">
          Update schedule, venue, or capacity. Current active registrations:{' '}
          <span className="font-semibold text-[#14181F] tabular-nums">
            {event.registeredCount ?? 0}
          </span>
          .
        </p>

        <div className="mt-6 pt-6 border-t border-stone-200">
          <EventForm
            initialValues={event}
            minCapacity={Math.max(1, event.registeredCount ?? 0)}
            submitLabel="Save changes"
            submitting={submitting}
            apiError={apiError}
            onSubmit={handleSubmit}
            onCancel={() => navigate(`/events/${id}`)}
          />
        </div>
      </div>
    </div>
  );
}
