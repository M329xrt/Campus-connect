import { Link } from 'react-router-dom';

export default function EmptyState({ title, description, actionLabel, actionTo, onAction }) {
  return (
    <div className="bg-white border border-stone-200 rounded-xl px-6 py-14 text-center max-w-2xl mx-auto">
      <h3 className="font-editorial text-xl font-semibold text-[#14181F]">{title}</h3>
      <p className="mt-2 text-sm text-[#525B6B] max-w-md mx-auto leading-relaxed">{description}</p>
      {actionLabel && actionTo && (
        <div className="mt-6">
          <Link
            to={actionTo}
            className="inline-flex items-center justify-center px-5 py-2.5 text-sm font-medium text-white bg-[#1D4ED8] rounded-lg hover:bg-[#1E40AF] transition-colors whitespace-nowrap"
          >
            {actionLabel}
          </Link>
        </div>
      )}
      {actionLabel && onAction && !actionTo && (
        <div className="mt-6">
          <button
            type="button"
            onClick={onAction}
            className="inline-flex items-center justify-center px-5 py-2.5 text-sm font-medium text-white bg-[#1D4ED8] rounded-lg hover:bg-[#1E40AF] transition-colors whitespace-nowrap"
          >
            {actionLabel}
          </button>
        </div>
      )}
    </div>
  );
}
