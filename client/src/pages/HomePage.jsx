import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { eventService } from '../services/eventService';
import { HERO_IMAGE } from '../services/eventHelpers';
import EventCard from '../components/EventCard';
import AlertBanner from '../components/AlertBanner';
import EmptyState from '../components/EmptyState';
import { EventCardSkeleton } from '../components/LoadingSkeleton';

export default function HomePage() {
  const { isAuthenticated, user } = useAuth();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [heroError, setHeroError] = useState(false);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        setLoading(true);
        const data = await eventService.getEvents();
        if (mounted) setEvents(data);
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

  const totalSpaces = events.reduce((acc, ev) => acc + (ev.availableSpaces ?? 0), 0);
  const categoriesCount = new Set(events.map((ev) => ev.category)).size;
  const featuredEvents = events.slice(0, 6);

  const primaryCta = isAuthenticated
    ? user?.role === 'ORGANIZER'
      ? { label: 'Open Organizer Hub', to: '/organizer' }
      : user?.role === 'ADMIN'
        ? { label: 'Open Admin Overview', to: '/admin' }
        : { label: 'View My Registrations', to: '/my-registrations' }
    : { label: 'Create an account', to: '/register' };

  return (
    <div>
      <section className="border-b border-stone-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs font-medium text-[#525B6B] tracking-wide">
                University Events &amp; Seat Reservations
              </p>
              <h1 className="mt-3 font-editorial text-4xl sm:text-5xl font-semibold text-[#14181F] leading-[1.12] tracking-tight text-balance">
                Every lecture, showcase, and workshop on campus in one place.
              </h1>
              <p className="mt-5 text-base text-[#525B6B] leading-relaxed max-w-xl">
                CampusConnect connects students with academic symposia, cultural nights, and
                hands-on workshops while giving faculty organizers real-time capacity and roster
                management.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  to="/events"
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-white bg-[#1D4ED8] rounded-lg hover:bg-[#1E40AF] transition-colors whitespace-nowrap"
                >
                  <span>Browse all events</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                <Link
                  to={primaryCta.to}
                  className="inline-flex items-center justify-center px-5 py-3 text-sm font-medium text-[#14181F] bg-white border border-stone-300 rounded-lg hover:bg-stone-50 transition-colors whitespace-nowrap"
                >
                  {primaryCta.label}
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[280px] lg:min-h-[380px] rounded-xl overflow-hidden border border-stone-200 bg-stone-100">
                {!heroError ? (
                  <img
                    src={HERO_IMAGE}
                    alt="Sunlit university campus courtyard and academic pavilion"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center p-8 bg-gradient-to-br from-stone-100 to-stone-200">
                    <span className="font-editorial text-2xl text-stone-700">CampusConnect</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="mt-10 pt-8 border-t border-stone-200 grid grid-cols-2 lg:grid-cols-4 gap-6">
            <div>
              <p className="text-xs text-[#525B6B]">Scheduled Events</p>
              <p className="mt-1 font-editorial text-2xl font-semibold text-[#14181F] tabular-nums">
                {loading ? '—' : events.length}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#525B6B]">Open Spaces</p>
              <p className="mt-1 font-editorial text-2xl font-semibold text-[#14181F] tabular-nums">
                {loading ? '—' : totalSpaces}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#525B6B]">Active Categories</p>
              <p className="mt-1 font-editorial text-2xl font-semibold text-[#14181F] tabular-nums">
                {loading ? '—' : categoriesCount}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#525B6B]">Schedule Standard</p>
              <p className="mt-1 font-editorial text-2xl font-semibold text-[#14181F]">
                UTC Time
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-stone-200">
          <div>
            <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#14181F]">
              Upcoming Campus Events
            </h2>
            <p className="mt-1.5 text-sm text-[#525B6B]">
              Explore upcoming sessions and reserve your place before capacity fills.
            </p>
          </div>
          <Link
            to="/events"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] hover:text-[#1E40AF] transition-colors whitespace-nowrap shrink-0"
          >
            <span>View full calendar</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>

        {error && (
          <div className="mt-6">
            <AlertBanner type="error" message={error} />
          </div>
        )}

        <div className="mt-8">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[0, 1, 2].map((idx) => (
                <EventCardSkeleton key={idx} />
              ))}
            </div>
          ) : featuredEvents.length === 0 ? (
            <EmptyState
              title="No campus events published yet"
              description="Check back soon or sign in as an organizer to publish the first campus event."
              actionLabel={isAuthenticated ? 'Browse Events' : 'Create Organizer Account'}
              actionTo={isAuthenticated ? '/events' : '/register'}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredEvents.map((event) => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
        <div className="border-t border-stone-200 pt-12 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <p className="text-xs font-medium text-[#525B6B] tabular-nums">01. Students</p>
            <h3 className="mt-2 font-editorial text-xl font-semibold text-[#14181F]">
              Search &amp; reserve seats
            </h3>
            <p className="mt-2 text-sm text-[#525B6B] leading-relaxed">
              Filter by category or title, inspect live remaining capacity, and manage all active
              registrations from your personal schedule.
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-[#525B6B] tabular-nums">02. Organizers</p>
            <h3 className="mt-2 font-editorial text-xl font-semibold text-[#14181F]">
              Publish &amp; manage rosters
            </h3>
            <p className="mt-2 text-sm text-[#525B6B] leading-relaxed">
              Create campus events with capacity caps, update schedules or venues anytime, and
              review confirmed student attendee lists.
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-[#525B6B] tabular-nums">03. Administrators</p>
            <h3 className="mt-2 font-editorial text-xl font-semibold text-[#14181F]">
              Oversee campus activity
            </h3>
            <p className="mt-2 text-sm text-[#525B6B] leading-relaxed">
              Audit registered accounts, monitor campus-wide seat utilization, and curate published
              event listings across departments.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
