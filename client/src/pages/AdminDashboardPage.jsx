import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Edit3, Plus, Trash2 } from 'lucide-react';
import { adminService } from '../services/adminService';
import { eventService } from '../services/eventService';
import { formatEventDateUTC, formatTimestamp } from '../services/eventHelpers';
import AlertBanner from '../components/AlertBanner';
import EmptyState from '../components/EmptyState';
import { PageLoader } from '../components/LoadingSkeleton';

export default function AdminDashboardPage() {
  const [users, setUsers] = useState([]);
  const [events, setEvents] = useState([]);
  const [activeTab, setActiveTab] = useState('events');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    let mounted = true;
    const loadOverview = async () => {
      try {
        setLoading(true);
        const [usersData, eventsData] = await Promise.all([
          adminService.getUsers(),
          adminService.getEvents(),
        ]);
        if (mounted) {
          setUsers(usersData);
          setEvents(eventsData);
        }
      } catch (err) {
        if (mounted) setError(err.message);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    loadOverview();
    return () => {
      mounted = false;
    };
  }, []);

  const handleDeleteEvent = async (eventId, title) => {
    try {
      setDeletingId(eventId);
      setError('');
      setSuccessMessage('');
      await eventService.deleteEvent(eventId);
      setEvents((prev) => prev.filter((ev) => ev.id !== eventId));
      setConfirmDeleteId(null);
      setSuccessMessage(`Removed event "${title}".`);
    } catch (err) {
      setError(err.message);
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) {
    return <PageLoader label="Loading administration overview..." />;
  }

  const totalRegistrations = events.reduce((acc, ev) => acc + (ev.registeredCount ?? 0), 0);
  const totalCapacity = events.reduce((acc, ev) => acc + (ev.capacity ?? 0), 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-stone-200">
        <div>
          <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#14181F]">
            Admin Overview
          </h1>
          <p className="mt-1.5 text-sm text-[#525B6B]">
            Platform-wide roster of registered users, scheduled events, and seat utilization.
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

      <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-stone-200 rounded-xl p-5">
          <p className="text-xs text-[#525B6B]">Total Accounts</p>
          <p className="mt-1 font-editorial text-2xl font-semibold text-[#14181F] tabular-nums">
            {users.length}
          </p>
        </div>
        <div className="bg-white border border-stone-200 rounded-xl p-5">
          <p className="text-xs text-[#525B6B]">Published Events</p>
          <p className="mt-1 font-editorial text-2xl font-semibold text-[#14181F] tabular-nums">
            {events.length}
          </p>
        </div>
        <div className="bg-white border border-stone-200 rounded-xl p-5">
          <p className="text-xs text-[#525B6B]">Active Registrations</p>
          <p className="mt-1 font-editorial text-2xl font-semibold text-[#14181F] tabular-nums">
            {totalRegistrations}
          </p>
        </div>
        <div className="bg-white border border-stone-200 rounded-xl p-5">
          <p className="text-xs text-[#525B6B]">Total Seat Capacity</p>
          <p className="mt-1 font-editorial text-2xl font-semibold text-[#14181F] tabular-nums">
            {totalCapacity}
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

      <div className="mt-6 flex items-center gap-2 border-b border-stone-200 pb-3">
        <button
          type="button"
          onClick={() => setActiveTab('events')}
          className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
            activeTab === 'events'
              ? 'bg-[#1D4ED8] text-white'
              : 'bg-white text-[#525B6B] border border-stone-200 hover:text-[#14181F]'
          }`}
        >
          Events ({events.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('users')}
          className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
            activeTab === 'users'
              ? 'bg-[#1D4ED8] text-white'
              : 'bg-white text-[#525B6B] border border-stone-200 hover:text-[#14181F]'
          }`}
        >
          Users ({users.length})
        </button>
      </div>

      <div className="mt-6">
        {activeTab === 'events' ? (
          events.length === 0 ? (
            <EmptyState
              title="No events scheduled"
              description="There are currently no published events across the platform."
              actionLabel="Create event"
              actionTo="/events/new"
            />
          ) : (
            <div className="bg-white border border-stone-200 rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-stone-200 bg-stone-50/70 text-xs font-semibold text-[#525B6B]">
                      <th className="py-3.5 px-5">Title</th>
                      <th className="py-3.5 px-4">Organizer</th>
                      <th className="py-3.5 px-4">Date (UTC)</th>
                      <th className="py-3.5 px-4 text-right">Seats</th>
                      <th className="py-3.5 px-5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-200 text-sm">
                    {events.map((ev) => {
                      const isConfirming = confirmDeleteId === ev.id;
                      const isDeleting = deletingId === ev.id;
                      return (
                        <tr key={ev.id} className="hover:bg-stone-50/60">
                          <td className="py-4 px-5 max-w-xs">
                            <Link
                              to={`/events/${ev.id}`}
                              className="font-semibold text-[#14181F] hover:text-[#1D4ED8] block truncate"
                            >
                              {ev.title}
                            </Link>
                            <span className="text-xs text-[#525B6B]">
                              {ev.category} · {ev.venue}
                            </span>
                          </td>
                          <td className="py-4 px-4 text-[#525B6B]">
                            {ev.organizer?.name || 'Organizer'}
                          </td>
                          <td className="py-4 px-4 text-[#525B6B] whitespace-nowrap tabular-nums">
                            {formatEventDateUTC(ev.date)} · {ev.startTime}
                          </td>
                          <td className="py-4 px-4 text-right whitespace-nowrap tabular-nums">
                            {ev.registeredCount} / {ev.capacity}
                          </td>
                          <td className="py-4 px-5 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-2">
                              <Link
                                to={`/events/${ev.id}/edit`}
                                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-[#14181F] bg-white border border-stone-300 rounded-lg hover:bg-stone-50"
                              >
                                <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Edit</span>
                              </Link>
                              {isConfirming ? (
                                <div className="inline-flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteEvent(ev.id, ev.title)}
                                    disabled={isDeleting}
                                    className="px-3 py-1.5 text-xs font-medium text-white bg-red-700 rounded-lg hover:bg-red-800 disabled:opacity-60"
                                  >
                                    {isDeleting ? 'Deleting...' : 'Confirm'}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteId(null)}
                                    className="px-2 py-1.5 text-xs font-medium text-[#525B6B]"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(ev.id)}
                                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-red-700 bg-white border border-red-200 rounded-lg hover:bg-red-50"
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
          )
        ) : users.length === 0 ? (
          <EmptyState
            title="No user accounts found"
            description="User accounts will appear here once students and organizers register."
          />
        ) : (
          <div className="bg-white border border-stone-200 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-stone-200 bg-stone-50/70 text-xs font-semibold text-[#525B6B]">
                    <th className="py-3.5 px-5">Name</th>
                    <th className="py-3.5 px-4">Email</th>
                    <th className="py-3.5 px-4">Role</th>
                    <th className="py-3.5 px-5 text-right">Joined</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-200 text-sm">
                  {users.map((u) => (
                    <tr key={u.id} className="hover:bg-stone-50/60">
                      <td className="py-3.5 px-5 font-medium text-[#14181F]">{u.name}</td>
                      <td className="py-3.5 px-4 text-[#525B6B]">{u.email}</td>
                      <td className="py-3.5 px-4 text-[#14181F] font-medium">
                        {u.role.charAt(0) + u.role.slice(1).toLowerCase()}
                      </td>
                      <td className="py-3.5 px-5 text-right text-[#525B6B] tabular-nums">
                        {formatTimestamp(u.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
