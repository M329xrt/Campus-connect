import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Edit3, Plus, Trash2, Users, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { eventService } from '../services/eventService';
import { registrationService } from '../services/registrationService';
import { formatEventDateUTC, formatTimestamp } from '../services/eventHelpers';
import AlertBanner from '../components/AlertBanner';
import EmptyState from '../components/EmptyState';
import { PageLoader } from '../components/LoadingSkeleton';

export default function OrganizerDashboardPage() {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const [attendeeEvent, setAttendeeEvent] = useState(null);
  const [attendees, setAttendees] = useState([]);
  const [attendeesLoading, setAttendeesLoading] = useState(false);
  const [attendeesError, setAttendeesError] = useState('');

  useEffect(() => {
    let mounted = true;
    const loadEvents = async () => {
      try {
        setLoading(true);
        const all = await eventService.getEvents();
        const mine =
          user?.role === 'ADMIN'
            ? all
            : all.filter((ev) => ev.organizerId === user?.id);
        if (mounted) setEvents(mine);
      } catch (err) {
        if (mounted) setError(err.message);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    loadEvents();
    return () => {
      mounted = false;
    };
  }, [user?.id, user?.role]);

  const handleDelete = async (eventId, title) => {
    try {
      setDeletingId(eventId);
      setError('');
      setSuccessMessage('');
      await eventService.deleteEvent(eventId);
      setEvents((prev) => prev.filter((ev) => ev.id !== eventId));
      setConfirmDeleteId(null);
      setSuccessMessage(`Deleted event "${title}".`);
    } catch (err) {
      setError(err.message);
    } finally {
      setDeletingId(null);
    }
  };

  const openAttendees = async (event) => {
    setAttendeeEvent(event);
    setAttendees([]);
    setAttendeesError('');
    setAttendeesLoading(true);
    try {
      const list = await registrationService.getEventRegistrations(event.id);
      setAttendees(list);
    } catch (err) {
      setAttendeesError(err.message);
    } finally {
      setAttendeesLoading(false);
    }
  };

  if (loading) {
    return <PageLoader label="Loading your events..." />;
  }

  const totalRegistered = events.reduce((sum, ev) => sum + (ev.registeredCount ?? 0), 0);
  const totalOpen = events.reduce((sum, ev) => sum + (ev.availableSpaces ?? 0), 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-stone-200">
        <div>
          <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#14181F]">
            Organizer Hub
          </h1>
          <p className="mt-1.5 text-sm text-[#525B6B]">
            Create, update, and monitor attendance across your campus events.
          </p>
        </div>

        <Link
          to="/events/new"
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-[#1D4ED8] rounded-lg hover:bg-[#1E40AF] transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Create event</span>
        </Link>
      </div>

      <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-stone-200 rounded-xl p-5">
          <p className="text-xs text-[#525B6B]">Managed Events</p>
          <p className="mt-1 font-editorial text-2xl font-semibold text-[#14181F] tabular-nums">
            {events.length}
          </p>
        </div>
        <div className="bg-white border border-stone-200 rounded-xl p-5">
          <p className="text-xs text-[#525B6B]">Confirmed Attendees</p>
          <p className="mt-1 font-editorial text-2xl font-semibold text-[#14181F] tabular-nums">
            {totalRegistered}
          </p>
        </div>
        <div className="bg-white border border-stone-200 rounded-xl p-5">
          <p className="text-xs text-[#525B6B]">Remaining Capacity</p>
          <p className="mt-1 font-editorial text-2xl font-semibold text-[#14181F] tabular-nums">
            {totalOpen}
          </p>
        </div>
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
        {events.length === 0 ? (
          <EmptyState
            title="You have not created any events yet"
            description="Publish your first lecture, workshop, or showcase so students can discover and reserve seats."
            actionLabel="Create your first event"
            actionTo="/events/new"
          />
        ) : (
          <div className="bg-white border border-stone-200 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-stone-200 bg-stone-50/70 text-xs font-semibold text-[#525B6B]">
                    <th className="py-3.5 px-5">Event</th>
                    <th className="py-3.5 px-4">Date &amp; Time (UTC)</th>
                    <th className="py-3.5 px-4">Venue</th>
                    <th className="py-3.5 px-4 text-right">Seats</th>
                    <th className="py-3.5 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-200 text-sm">
                  {events.map((ev) => {
                    const isConfirming = confirmDeleteId === ev.id;
                    const isDeleting = deletingId === ev.id;

                    return (
                      <tr key={ev.id} className="hover:bg-stone-50/60 transition-colors">
                        <td className="py-4 px-5 max-w-xs">
                          <Link
                            to={`/events/${ev.id}`}
                            className="font-semibold text-[#14181F] hover:text-[#1D4ED8] transition-colors block truncate"
                          >
                            {ev.title}
                          </Link>
                          <span className="text-xs text-[#525B6B]">{ev.category}</span>
                        </td>
                        <td className="py-4 px-4 whitespace-nowrap tabular-nums text-[#525B6B]">
                          <div>{formatEventDateUTC(ev.date)}</div>
                          <div className="text-xs">
                            {ev.startTime}–{ev.endTime} UTC
                          </div>
                        </td>
                        <td className="py-4 px-4 text-[#525B6B] max-w-[200px] truncate">
                          {ev.venue}
                        </td>
                        <td className="py-4 px-4 text-right whitespace-nowrap tabular-nums">
                          <span className="font-medium text-[#14181F]">
                            {ev.registeredCount} / {ev.capacity}
                          </span>
                          <span className="block text-xs text-[#525B6B]">
                            {ev.availableSpaces} open
                          </span>
                        </td>
                        <td className="py-4 px-5 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => openAttendees(ev)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#14181F] bg-white border border-stone-300 rounded-lg hover:bg-stone-50 transition-colors"
                            >
                              <Users className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Attendees</span>
                            </button>

                            <Link
                              to={`/events/${ev.id}/edit`}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#14181F] bg-white border border-stone-300 rounded-lg hover:bg-stone-50 transition-colors"
                            >
                              <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Edit</span>
                            </Link>

                            {isConfirming ? (
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleDelete(ev.id, ev.title)}
                                  disabled={isDeleting}
                                  className="px-3 py-1.5 text-xs font-medium text-white bg-red-700 rounded-lg hover:bg-red-800 disabled:opacity-60"
                                >
                                  {isDeleting ? 'Deleting...' : 'Confirm'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  disabled={isDeleting}
                                  className="px-2 py-1.5 text-xs font-medium text-[#525B6B] hover:text-[#14181F]"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(ev.id)}
                                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-red-700 bg-white border border-red-200 rounded-lg hover:bg-red-50 transition-colors"
                              >
                                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Delete</span>
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {attendeeEvent && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="attendees-modal-title"
          className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4"
        >
          <div className="bg-white border border-stone-200 rounded-xl w-full max-w-2xl max-h-[85vh] flex flex-col overflow-hidden">
            <div className="px-6 py-4 border-b border-stone-200 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <h2
                  id="attendees-modal-title"
                  className="font-editorial text-xl font-semibold text-[#14181F] truncate"
                >
                  Registered Attendees
                </h2>
                <p className="text-xs text-[#525B6B] truncate">{attendeeEvent.title}</p>
              </div>
              <button
                type="button"
                onClick={() => setAttendeeEvent(null)}
                aria-label="Close attendee list"
                className="p-2 rounded-lg text-[#525B6B] hover:bg-stone-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto">
              {attendeesError && <AlertBanner type="error" message={attendeesError} />}
              {attendeesLoading ? (
                <p className="text-sm text-[#525B6B] py-8 text-center">Loading attendee roster...</p>
              ) : attendees.length === 0 ? (
                <p className="text-sm text-[#525B6B] py-8 text-center">
                  No students are currently registered for this event.
                </p>
              ) : (
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-stone-200 text-xs font-semibold text-[#525B6B]">
                      <th className="py-2.5 pr-4">Student</th>
                      <th className="py-2.5 px-4">Email</th>
                      <th className="py-2.5 pl-4 text-right">Registered</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {attendees.map((reg) => (
                      <tr key={reg.id}>
                        <td className="py-3 pr-4 font-medium text-[#14181F]">
                          {reg.user?.name || 'Student'}
                        </td>
                        <td className="py-3 px-4 text-[#525B6B]">{reg.user?.email || '—'}</td>
                        <td className="py-3 pl-4 text-right text-xs text-[#525B6B] tabular-nums">
                          {formatTimestamp(reg.registeredAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
