import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Clock, MapPin } from 'lucide-react';
import { registrationService } from '../services/registrationService';
import { formatEventDateUTC, formatTimestamp } from '../services/eventHelpers';
import AlertBanner from '../components/AlertBanner';
import EmptyState from '../components/EmptyState';
import { PageLoader } from '../components/LoadingSkeleton';

export default function MyRegistrationsPage() {
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [confirmCancelId, setConfirmCancelId] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        setLoading(true);
        const data = await registrationService.getMyRegistrations();
        if (mounted) setRegistrations(data);
      } catch (err) {
        if (mounted) setError(err.message);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    load();
    return () => {
      mounted = false;
    };
  }, []);

  const handleCancel = async (eventId, eventTitle) => {
    try {
      setCancellingId(eventId);
      setError('');
      setSuccessMessage('');
      await registrationService.cancelRegistration(eventId);
      setRegistrations((prev) => prev.filter((item) => item.event?.id !== eventId));
      setConfirmCancelId(null);
      setSuccessMessage(`Registration cancelled for "${eventTitle}".`);
    } catch (err) {
      setError(err.message);
    } finally {
      setCancellingId(null);
    }
  };

  if (loading) {
    return <PageLoader label="Loading your registrations..." />;
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-stone-200">
        <div>
          <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#14181F]">
            My Registrations
          </h1>
          <p className="mt-1.5 text-sm text-[#525B6B]">
            Your active campus event reservations and seat schedules.
          </p>
        </div>
        <Link
          to="/events"
          className="inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-[#1D4ED8] rounded-lg hover:bg-[#1E40AF] transition-colors whitespace-nowrap shrink-0"
        >
          Find more events
        </Link>
      </div>

      <div className="mt-6 space-y-4">
        <AlertBanner
          type="success"
          message={successMessage}
          onDismiss={() => setSuccessMessage('')}
        />
        <AlertBanner type="error" message={error} onDismiss={() => setError('')} />
      </div>

      <div className="mt-6">
        {registrations.length === 0 ? (
          <EmptyState
            title="You have no active registrations"
            description="Browse upcoming campus lectures, workshops, and showcases to reserve your seat."
            actionLabel="Browse Campus Events"
            actionTo="/events"
          />
        ) : (
          <div className="bg-white border border-stone-200 rounded-xl divide-y divide-stone-200">
            {registrations.map((reg) => {
              const ev = reg.event;
              if (!ev) return null;
              const isConfirming = confirmCancelId === ev.id;
              const isBusy = cancellingId === ev.id;

              return (
                <div
                  key={reg.id}
                  className="p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-5"
                >
                  <div className="space-y-2 min-w-0">
                    <div className="flex items-center gap-2 text-xs text-[#525B6B]">
                      <span className="font-semibold text-[#14181F]">{ev.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-emerald-700 font-medium">Confirmed seat</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        Booked {formatTimestamp(reg.registeredAt)}
                      </span>
                    </div>

                    <h2 className="font-editorial text-xl font-semibold text-[#14181F] truncate">
                      <Link
                        to={`/events/${ev.id}`}
                        className="hover:text-[#1D4ED8] transition-colors"
                      >
                        {ev.title}
                      </Link>
                    </h2>

                    <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-[#525B6B]">
                      <span className="inline-flex items-center gap-1.5 tabular-nums">
                        <Calendar className="w-3.5 h-3.5 text-stone-400" aria-hidden="true" />
                        {formatEventDateUTC(ev.date)}
                      </span>
                      <span className="inline-flex items-center gap-1.5 tabular-nums">
                        <Clock className="w-3.5 h-3.5 text-stone-400" aria-hidden="true" />
                        {ev.startTime}–{ev.endTime} UTC
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-stone-400" aria-hidden="true" />
                        {ev.venue}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <Link
                      to={`/events/${ev.id}`}
                      className="px-3.5 py-2 text-xs font-medium text-[#14181F] bg-white border border-stone-300 rounded-lg hover:bg-stone-50 transition-colors whitespace-nowrap"
                    >
                      View details
                    </Link>

                    {isConfirming ? (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleCancel(ev.id, ev.title)}
                          disabled={isBusy}
                          className="px-3.5 py-2 text-xs font-medium text-white bg-red-700 rounded-lg hover:bg-red-800 transition-colors disabled:opacity-60 whitespace-nowrap"
                        >
                          {isBusy ? 'Cancelling...' : 'Confirm cancel'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmCancelId(null)}
                          disabled={isBusy}
                          className="px-3 py-2 text-xs font-medium text-[#525B6B] hover:text-[#14181F] whitespace-nowrap"
                        >
                          Keep
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmCancelId(ev.id)}
                        className="px-3.5 py-2 text-xs font-medium text-red-700 bg-white border border-red-200 rounded-lg hover:bg-red-50 transition-colors whitespace-nowrap"
                      >
                        Cancel registration
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
