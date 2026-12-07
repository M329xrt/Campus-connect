import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="border-t border-stone-200 bg-white mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#525B6B]">
        <div>
          <span className="font-editorial font-semibold text-sm text-[#14181F]">CampusConnect</span>
          <span className="mx-2" aria-hidden="true">·</span>
          <span>Campus Event Management &amp; Student Registrations</span>
        </div>
        <div className="flex items-center gap-6">
          <Link to="/" className="hover:text-[#14181F] transition-colors">
            Home
          </Link>
          <Link to="/events" className="hover:text-[#14181F] transition-colors">
            Events
          </Link>
          <Link to="/login" className="hover:text-[#14181F] transition-colors">
            Sign in
          </Link>
        </div>
      </div>
    </footer>
  );
}
