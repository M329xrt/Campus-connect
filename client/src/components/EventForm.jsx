import { useState } from 'react';
import { EVENT_CATEGORIES, formatDateInputUTC } from '../services/eventHelpers';
import AlertBanner from './AlertBanner';

export default function EventForm({
  initialValues = {},
  minCapacity = 1,
  submitLabel = 'Publish event',
  submitting = false,
  apiError = '',
  onSubmit,
  onCancel,
}) {
  const [form, setForm] = useState({
    title: initialValues.title || '',
    category: initialValues.category || EVENT_CATEGORIES[0],
    venue: initialValues.venue || '',
    date: initialValues.date ? formatDateInputUTC(initialValues.date) : '',
    startTime: initialValues.startTime || '10:00',
    endTime: initialValues.endTime || '12:00',
    capacity: initialValues.capacity ? String(initialValues.capacity) : '50',
    description: initialValues.description || '',
  });
  const [errors, setErrors] = useState({});

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const validate = () => {
    const nextErrors = {};
    const timeRegex = /^([01]\d|2[0-3]):[0-5]\d$/;

    if (!form.title.trim()) nextErrors.title = 'Event title is required.';
    else if (form.title.trim().length > 150) nextErrors.title = 'Title must be 150 characters or fewer.';

    if (!form.category.trim()) nextErrors.category = 'Category is required.';
    else if (form.category.trim().length > 80) nextErrors.category = 'Category must be 80 characters or fewer.';

    if (!form.venue.trim()) nextErrors.venue = 'Venue is required.';
    else if (form.venue.trim().length > 200) nextErrors.venue = 'Venue must be 200 characters or fewer.';

    if (!form.date) nextErrors.date = 'Event date is required.';

    if (!timeRegex.test(form.startTime)) nextErrors.startTime = 'Use 24-hour HH:mm format.';
    if (!timeRegex.test(form.endTime)) nextErrors.endTime = 'Use 24-hour HH:mm format.';
    if (
      timeRegex.test(form.startTime) &&
      timeRegex.test(form.endTime) &&
      form.startTime >= form.endTime
    ) {
      nextErrors.endTime = 'End time must be later than start time.';
    }

    const cap = Number(form.capacity);
    if (!Number.isInteger(cap) || cap < 1) {
      nextErrors.capacity = 'Capacity must be a whole number of at least 1.';
    } else if (cap < minCapacity) {
      nextErrors.capacity = `Capacity cannot be less than the ${minCapacity} active registration(s).`;
    }

    if (!form.description.trim()) nextErrors.description = 'Event description is required.';
    else if (form.description.trim().length > 5000) {
      nextErrors.description = 'Description must be 5000 characters or fewer.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    onSubmit({
      title: form.title.trim(),
      category: form.category.trim(),
      venue: form.venue.trim(),
      date: `${form.date}T00:00:00.000Z`,
      startTime: form.startTime,
      endTime: form.endTime,
      capacity: Number(form.capacity),
      description: form.description.trim(),
    });
  };

  const categoryOptions = EVENT_CATEGORIES.includes(form.category)
    ? EVENT_CATEGORIES
    : [form.category, ...EVENT_CATEGORIES];

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <AlertBanner type="error" message={apiError} />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="md:col-span-2">
          <label htmlFor="event-title" className="block text-sm font-medium text-[#14181F]">
            Event title
          </label>
          <input
            id="event-title"
            type="text"
            value={form.title}
            onChange={(e) => updateField('title', e.target.value)}
            placeholder="e.g., Robotics & Autonomous Systems Symposium"
            className="mt-1.5 w-full px-3.5 py-2.5 text-sm bg-white border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
          />
          {errors.title && <p className="mt-1.5 text-xs text-red-700">{errors.title}</p>}
        </div>

        <div>
          <label htmlFor="event-category" className="block text-sm font-medium text-[#14181F]">
            Category
          </label>
          <select
            id="event-category"
            value={form.category}
            onChange={(e) => updateField('category', e.target.value)}
            className="mt-1.5 w-full px-3.5 py-2.5 text-sm bg-white border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
          >
            {categoryOptions.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          {errors.category && <p className="mt-1.5 text-xs text-red-700">{errors.category}</p>}
        </div>

        <div>
          <label htmlFor="event-venue" className="block text-sm font-medium text-[#14181F]">
            Venue
          </label>
          <input
            id="event-venue"
            type="text"
            value={form.venue}
            onChange={(e) => updateField('venue', e.target.value)}
            placeholder="e.g., Engineering Lecture Theatre B"
            className="mt-1.5 w-full px-3.5 py-2.5 text-sm bg-white border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
          />
          {errors.venue && <p className="mt-1.5 text-xs text-red-700">{errors.venue}</p>}
        </div>

        <div>
          <label htmlFor="event-date" className="block text-sm font-medium text-[#14181F]">
            Date (UTC)
          </label>
          <input
            id="event-date"
            type="date"
            value={form.date}
            onChange={(e) => updateField('date', e.target.value)}
            className="mt-1.5 w-full px-3.5 py-2.5 text-sm bg-white border border-stone-300 rounded-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
          />
          {errors.date && <p className="mt-1.5 text-xs text-red-700">{errors.date}</p>}
        </div>

        <div>
          <label htmlFor="event-capacity" className="block text-sm font-medium text-[#14181F]">
            Seating capacity
          </label>
          <input
            id="event-capacity"
            type="number"
            min={minCapacity}
            value={form.capacity}
            onChange={(e) => updateField('capacity', e.target.value)}
            className="mt-1.5 w-full px-3.5 py-2.5 text-sm bg-white border border-stone-300 rounded-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
          />
          {errors.capacity && <p className="mt-1.5 text-xs text-red-700">{errors.capacity}</p>}
        </div>

        <div>
          <label htmlFor="event-start" className="block text-sm font-medium text-[#14181F]">
            Start time (UTC, 24h)
          </label>
          <input
            id="event-start"
            type="time"
            value={form.startTime}
            onChange={(e) => updateField('startTime', e.target.value)}
            className="mt-1.5 w-full px-3.5 py-2.5 text-sm bg-white border border-stone-300 rounded-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
          />
          {errors.startTime && <p className="mt-1.5 text-xs text-red-700">{errors.startTime}</p>}
        </div>

        <div>
          <label htmlFor="event-end" className="block text-sm font-medium text-[#14181F]">
            End time (UTC, 24h)
          </label>
          <input
            id="event-end"
            type="time"
            value={form.endTime}
            onChange={(e) => updateField('endTime', e.target.value)}
            className="mt-1.5 w-full px-3.5 py-2.5 text-sm bg-white border border-stone-300 rounded-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
          />
          {errors.endTime && <p className="mt-1.5 text-xs text-red-700">{errors.endTime}</p>}
        </div>

        <div className="md:col-span-2">
          <label htmlFor="event-description" className="block text-sm font-medium text-[#14181F]">
            Description
          </label>
          <textarea
            id="event-description"
            rows={5}
            value={form.description}
            onChange={(e) => updateField('description', e.target.value)}
            placeholder="Describe the agenda, speakers, prerequisites, and what students should bring."
            className="mt-1.5 w-full px-3.5 py-2.5 text-sm bg-white border border-stone-300 rounded-lg leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
          />
          {errors.description && <p className="mt-1.5 text-xs text-red-700">{errors.description}</p>}
        </div>
      </div>

      <div className="pt-4 border-t border-stone-200 flex items-center justify-end gap-3">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={submitting}
            className="px-4 py-2.5 text-sm font-medium text-[#14181F] bg-white border border-stone-300 rounded-lg hover:bg-stone-50 transition-colors disabled:opacity-50 whitespace-nowrap"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={submitting}
          className="px-5 py-2.5 text-sm font-medium text-white bg-[#1D4ED8] rounded-lg hover:bg-[#1E40AF] transition-colors disabled:opacity-60 whitespace-nowrap"
        >
          {submitting ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  );
}
