import { useEffect, useState } from 'react';
import { Search, X } from 'lucide-react';
import { eventService } from '../services/eventService';
import { EVENT_CATEGORIES } from '../services/eventHelpers';
import EventCard from '../components/EventCard';
import AlertBanner from '../components/AlertBanner';
import EmptyState from '../components/EmptyState';
import { EventCardSkeleton } from '../components/LoadingSkeleton';

export default function EventsPage() {
  const [events, setEvents] = useState([]);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 250);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    let mounted = true;
    const loadEvents = async () => {
      try {
        setLoading(true);
        setError('');
        const data = await eventService.getEvents({
          search: debouncedSearch,
          category,
        });
        if (mounted) setEvents(data);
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
  }, [debouncedSearch, category]);

  const filterTabs = ['All', ...EVENT_CATEGORIES];

  const resetFilters = () => {
    setSearch('');
    setDebouncedSearch('');
    setCategory('All');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="border-b border-stone-200 pb-6">
        <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#14181F]">
          Campus Events
        </h1>
        <p className="mt-2 text-sm text-[#525B6B]">
          Search upcoming sessions by title or venue and filter by campus category.
        </p>

        <div className="mt-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="relative w-full lg:max-w-md">
            <Search
              className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search events by title, venue, or topic..."
              aria-label="Search events"
              className="w-full pl-10 pr-9 py-2.5 text-sm bg-white border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-stone-400 hover:text-stone-700"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div
            role="tablist"
            aria-label="Filter events by category"
            className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0"
          >
            {filterTabs.map((tab) => {
              const active = category === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setCategory(tab)}
                  className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#1D4ED8] text-white'
                      : 'bg-white text-[#525B6B] border border-stone-200 hover:text-[#14181F] hover:border-stone-300'
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {error && (
        <div className="mt-6">
          <AlertBanner type="error" message={error} />
        </div>
      )}

      <div className="mt-8">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[0, 1, 2, 3, 4, 5].map((idx) => (
              <EventCardSkeleton key={idx} />
            ))}
          </div>
        ) : events.length === 0 ? (
          <EmptyState
            title="No matching events found"
            description={
              debouncedSearch || category !== 'All'
                ? 'Try clearing your search term or switching back to all categories.'
                : 'No events are currently scheduled on CampusConnect.'
            }
            actionLabel={debouncedSearch || category !== 'All' ? 'Reset filters' : undefined}
            onAction={debouncedSearch || category !== 'All' ? resetFilters : undefined}
          />
        ) : (
          <>
            <p className="mb-5 text-xs text-[#525B6B] tabular-nums">
              Showing {events.length} {events.length === 1 ? 'event' : 'events'}
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {events.map((event) => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
