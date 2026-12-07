import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, Clock, MapPin, User, Users } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { eventService } from '../services/eventService';
import { registrationService } from '../services/registrationService';
import {
  formatEventDateUTC,
  getCategoryImage,
  isEventInPastUTC,
} from '../services/eventHelpers';
import AlertBanner from '../components/AlertBanner';
import { PageLoader } from '../components/LoadingSkeleton';

export default function EventDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  const [event, setEvent] = useState(null);
  const [isRegistered, setIsRegistered] = useState(false);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    let mounted = true;
    const loadDetails = async () => {
      try {
        setLoading(true);
        setError('');
        const eventData = await eventService.getEventById(id);
        let registered = false;

        if (isAuthenticated && user?.role === 'STUDENT') {
          try {
            const myRegs = await registrationService.getMyRegistrations();
            registered = myRegs.some((reg) => reg.event?.id === id);
          } catch {
            registered = false;
          }
        }

        if (mounted) {
          setEvent(eventData);
          setIsRegistered(registered);
        }
      } catch (err) {
        if (mounted) setError(err.message);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    loadDetails();
    return () => {
      mounted = false;
    };
  }, [id, isAuthenticated, user?.role]);

  const handleRegister = async () => {
    try {
      setActionLoading(true);
      setError('');
      setSuccessMessage('');
      const res = await registrationService.registerForEvent(id);
      setIsRegistered(true);
      setEvent((prev) =>
        prev
          ? {
              ...prev,
              registeredCount: res.registeredCount,
              availableSpaces: res.availableSpaces,
            }
          : prev,
      );
      setSuccessMessage(res.message || 'Registration successful.');
    } catch (err) {
      setError(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancel = async () => {
    try {
      setActionLoading(true);
      setError('');
      setSuccessMessage('');
      const res = await registrationService.cancelRegistration(id);
      setIsRegistered(false);
      setEvent((prev) =>
        prev
          ? {
              ...prev,
              registeredCount: res.registeredCount,
              availableSpaces: res.availableSpaces,
            }
          : prev,
      );
      setSuccessMessage(res.message || 'Registration cancelled successfully.');
    } catch (err) {
      setError(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return <PageLoader label="Loading event details..." />;
  }

  if (!event) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-14">
        <AlertBanner type="error" message={error || 'Event not found.'} />
        <div className="mt-6">
          <Link
            to="/events"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#1D4ED8] hover:text-[#1E40AF]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to all events</span>
          </Link>
        </div>
      </div>
    );
  }

  const isFull = event.availableSpaces <= 0;
  const isPast = isEventInPastUTC(event.date, event.startTime);
  const canManage =
    isAuthenticated &&
    (user?.role === 'ADMIN' ||
      (user?.role === 'ORGANIZER' && event.organizerId === user?.id));

  const fillPercentage =
    event.capacity > 0
      ? Math.min(100, Math.round((event.registeredCount / event.capacity) * 100))
      : 0;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Link
        to="/events"
        className="inline-flex items-center gap-2 text-sm font-medium text-[#525B6B] hover:text-[#14181F] transition-colors"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>Back to events</span>
      </Link>

      <div className="mt-6 space-y-4">
        <AlertBanner
          type="success"
          message={successMessage}
          onDismiss={() => setSuccessMessage('')}
        />
        <AlertBanner type="error" message={error} onDismiss={() => setError('')} />
      </div>

      <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-6">
          <div className="aspect-[16/10] bg-stone-100 border border-stone-200 rounded-xl overflow-hidden">
            {!imgFailed ? (
              <img
                src={getCategoryImage(event.category)}
                alt={event.title}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-stone-100">
                <span className="font-editorial text-xl text-stone-600">{event.category}</span>
              </div>
            )}
          </div>

          <div>
            <div className="flex items-center gap-2 text-xs text-[#525B6B]">
              <span className="font-semibold text-[#14181F]">{event.category}</span>
              <span aria-hidden="true">·</span>
              <span>Hosted by {event.organizer?.name || 'Campus Organizer'}</span>
            </div>

            <h1 className="mt-2 font-editorial text-3xl sm:text-4xl font-semibold text-[#14181F] leading-tight text-balance">
              {event.title}
            </h1>

            <div className="mt-6 pt-6 border-t border-stone-200">
              <h2 className="font-editorial text-xl font-semibold text-[#14181F]">
                About this event
              </h2>
              <p className="mt-3 text-base text-[#525B6B] leading-relaxed whitespace-pre-line max-w-prose">
                {event.description}
              </p>
            </div>
          </div>
        </div>

        <aside className="lg:col-span-5 bg-white border border-stone-200 rounded-xl p-6 space-y-6">
          <div>
            <h2 className="font-editorial text-xl font-semibold text-[#14181F]">
              Schedule &amp; Availability
            </h2>
            <dl className="mt-4 divide-y divide-stone-100 text-sm">
              <div className="py-3 flex items-start justify-between gap-4">
                <dt className="flex items-center gap-2 text-[#525B6B]">
                  <Calendar className="w-4 h-4 text-stone-400 shrink-0" aria-hidden="true" />
                  <span>Date</span>
                </dt>
                <dd className="font-medium text-[#14181F] text-right tabular-nums">
                  {formatEventDateUTC(event.date)}
                </dd>
              </div>
              <div className="py-3 flex items-start justify-between gap-4">
                <dt className="flex items-center gap-2 text-[#525B6B]">
                  <Clock className="w-4 h-4 text-stone-400 shrink-0" aria-hidden="true" />
                  <span>Time (UTC)</span>
                </dt>
                <dd className="font-medium text-[#14181F] text-right tabular-nums">
                  {event.startTime} – {event.endTime} UTC
                </dd>
              </div>
              <div className="py-3 flex items-start justify-between gap-4">
                <dt className="flex items-center gap-2 text-[#525B6B]">
                  <MapPin className="w-4 h-4 text-stone-400 shrink-0" aria-hidden="true" />
                  <span>Venue</span>
                </dt>
                <dd className="font-medium text-[#14181F] text-right">{event.venue}</dd>
              </div>
              <div className="py-3 flex items-start justify-between gap-4">
                <dt className="flex items-center gap-2 text-[#525B6B]">
                  <User className="w-4 h-4 text-stone-400 shrink-0" aria-hidden="true" />
                  <span>Organizer</span>
                </dt>
                <dd className="font-medium text-[#14181F] text-right">
                  {event.organizer?.name || 'Campus Organizer'}
                </dd>
              </div>
              <div className="py-3 flex items-start justify-between gap-4">
                <dt className="flex items-center gap-2 text-[#525B6B]">
                  <Users className="w-4 h-4 text-stone-400 shrink-0" aria-hidden="true" />
                  <span>Capacity</span>
                </dt>
                <dd className="font-medium text-[#14181F] text-right tabular-nums">
                  {event.registeredCount} / {event.capacity} registered
                </dd>
              </div>
            </dl>

            <div className="mt-4">
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="text-[#525B6B]">Seat availability</span>
                <span
                  className={`font-semibold tabular-nums ${
                    isPast ? 'text-stone-600' : isFull ? 'text-red-700' : 'text-emerald-700'
                  }`}
                >
                  {isPast
                    ? 'Event ended'
                    : isFull
                      ? 'Event full (0 spaces left)'
                      : `${event.availableSpaces} spaces remaining`}
                </span>
              </div>
              <div className="w-full h-2 bg-stone-100 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 ${
                    isFull ? 'bg-red-600' : 'bg-[#1D4ED8]'
                  }`}
                  style={{ width: `${fillPercentage}%` }}
                />
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-stone-200 space-y-3">
            {!isAuthenticated ? (
              <>
                <p className="text-xs text-[#525B6B]">
                  Sign in with a student account to reserve your seat for this event.
                </p>
                <button
                  type="button"
                  onClick={() => navigate('/login', { state: { from: { pathname: `/events/${id}` } } })}
                  className="w-full px-4 py-3 text-sm font-medium text-white bg-[#1D4ED8] rounded-lg hover:bg-[#1E40AF] transition-colors"
                >
                  Sign in to register
                </button>
              </>
            ) : user?.role === 'STUDENT' ? (
              isRegistered ? (
                <>
                  <p className="text-sm font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-3.5 py-2.5">
                    Seat confirmed · You are registered for this event.
                  </p>
                  <button
                    type="button"
                    onClick={handleCancel}
                    disabled={actionLoading}
                    className="w-full px-4 py-3 text-sm font-medium text-red-700 bg-white border border-red-300 rounded-lg hover:bg-red-50 transition-colors disabled:opacity-60"
                  >
                    {actionLoading ? 'Cancelling...' : 'Cancel registration'}
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={handleRegister}
                  disabled={actionLoading || isFull || isPast}
                  className="w-full px-4 py-3 text-sm font-medium text-white bg-[#1D4ED8] rounded-lg hover:bg-[#1E40AF] transition-colors disabled:bg-stone-300 disabled:text-stone-600 disabled:cursor-not-allowed"
                >
                  {actionLoading
                    ? 'Confirming seat...'
                    : isPast
                      ? 'Registration closed (Event started)'
                      : isFull
                        ? 'Event full'
                        : 'Register for this event'}
                </button>
              )
            ) : (
              <p className="text-xs text-[#525B6B] bg-stone-50 border border-stone-200 rounded-lg px-3.5 py-2.5">
                Signed in as {user?.role?.toLowerCase()}. Only student accounts can register for
                event seats.
              </p>
            )}

            {canManage && (
              <div className="pt-2 flex items-center gap-3">
                <Link
                  to={`/events/${event.id}/edit`}
                  className="flex-1 text-center px-4 py-2.5 text-sm font-medium text-[#14181F] bg-white border border-stone-300 rounded-lg hover:bg-stone-50 transition-colors"
                >
                  Edit event
                </Link>
                <Link
                  to={user?.role === 'ADMIN' ? '/admin' : '/organizer'}
                  className="flex-1 text-center px-4 py-2.5 text-sm font-medium text-[#1D4ED8] bg-blue-50/70 border border-blue-200 rounded-lg hover:bg-blue-50 transition-colors"
                >
                  Manage hub
                </Link>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
