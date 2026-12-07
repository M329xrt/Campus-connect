import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Calendar, MapPin } from 'lucide-react';
import {
  formatEventDateUTC,
  getCategoryImage,
  isEventInPastUTC,
} from '../services/eventHelpers';

export default function EventCard({ event }) {
  const [imgFailed, setImgFailed] = useState(false);
  const imageSrc = getCategoryImage(event.category);
  const isFull = event.availableSpaces <= 0;
  const isPast = isEventInPastUTC(event.date, event.startTime);

  return (
    <article className="group bg-white border border-stone-200 rounded-xl overflow-hidden flex flex-col transition-colors hover:border-stone-300">
      <Link to={`/events/${event.id}`} className="block relative aspect-[4/3] bg-stone-100 overflow-hidden">
        {!imgFailed ? (
          <img
            src={imageSrc}
            alt={event.title}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-stone-100 to-stone-200 flex items-center justify-center p-6 text-center">
            <span className="font-editorial text-lg font-medium text-stone-700">{event.category}</span>
          </div>
        )}
      </Link>

      <div className="p-5 flex-1 flex flex-col">
        <div className="flex items-center gap-2 text-xs text-[#525B6B] truncate">
          <span className="font-medium text-[#14181F]">{event.category}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">{formatEventDateUTC(event.date)}</span>
        </div>

        <h3 className="mt-2 font-editorial text-xl font-semibold text-[#14181F] leading-snug line-clamp-2">
          <Link to={`/events/${event.id}`} className="hover:text-[#1D4ED8] transition-colors">
            {event.title}
          </Link>
        </h3>

        <p className="mt-2 text-sm text-[#525B6B] line-clamp-2 leading-relaxed">
          {event.description}
        </p>

        <div className="mt-4 space-y-1.5 text-xs text-[#525B6B]">
          <div className="flex items-center gap-2">
            <Calendar className="w-3.5 h-3.5 shrink-0 text-stone-500" aria-hidden="true" />
            <span className="tabular-nums">
              {event.startTime}–{event.endTime} UTC
            </span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="w-3.5 h-3.5 shrink-0 text-stone-500" aria-hidden="true" />
            <span className="truncate">{event.venue}</span>
          </div>
        </div>

        <div className="mt-auto pt-4 mt-5 border-t border-stone-100 flex items-center justify-between gap-3">
          <span
            className={`text-xs font-medium tabular-nums ${
              isPast
                ? 'text-stone-500'
                : isFull
                  ? 'text-red-700'
                  : 'text-emerald-700'
            }`}
          >
            {isPast
              ? 'Event ended'
              : isFull
                ? 'Event full'
                : `${event.availableSpaces} of ${event.capacity} spaces left`}
          </span>

          <Link
            to={`/events/${event.id}`}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#1D4ED8] hover:text-[#1E40AF] transition-colors whitespace-nowrap shrink-0"
          >
            <span>Details</span>
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
