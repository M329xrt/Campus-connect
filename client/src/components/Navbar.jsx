import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const isActive = (path) =>
    path === '/' ? location.pathname === '/' : location.pathname.startsWith(path);

  const navLinks = [
    { label: 'Home', to: '/' },
    { label: 'Events', to: '/events' },
  ];

  if (isAuthenticated && user?.role === 'STUDENT') {
    navLinks.push({ label: 'My Registrations', to: '/my-registrations' });
  }

  if (isAuthenticated && (user?.role === 'ORGANIZER' || user?.role === 'ADMIN')) {
    navLinks.push({ label: 'Organizer Hub', to: '/organizer' });
    navLinks.push({ label: 'Create Event', to: '/events/new' });
  }

  if (isAuthenticated && user?.role === 'ADMIN') {
    navLinks.push({ label: 'Admin Overview', to: '/admin' });
  }

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 bg-[#F8F7F4]/95 backdrop-blur-sm border-b border-stone-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="font-editorial text-xl font-bold tracking-tight text-[#14181F] whitespace-nowrap shrink-0"
        >
          CampusConnect
        </Link>

        <nav className="hidden md:flex items-center gap-7 text-sm font-medium">
          {navLinks.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={`whitespace-nowrap shrink-0 py-1 transition-colors border-b-2 ${
                isActive(item.to)
                  ? 'text-[#14181F] border-[#1D4ED8]'
                  : 'text-[#525B6B] border-transparent hover:text-[#14181F] hover:border-stone-300'
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-4 shrink-0">
          {isAuthenticated ? (
            <>
              <span className="text-xs text-[#525B6B] whitespace-nowrap shrink-0 max-w-[180px] truncate">
                {user.name} · {user.role.charAt(0) + user.role.slice(1).toLowerCase()}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="px-4 py-2 text-xs font-semibold text-[#14181F] bg-white border border-stone-300 rounded-lg hover:bg-stone-100 transition-colors whitespace-nowrap shrink-0"
              >
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="text-sm font-medium text-[#525B6B] hover:text-[#14181F] transition-colors whitespace-nowrap shrink-0"
              >
                Sign in
              </Link>
              <Link
                to="/register"
                className="px-4 py-2 text-sm font-medium text-white bg-[#1D4ED8] rounded-lg hover:bg-[#1E40AF] transition-colors whitespace-nowrap shrink-0"
              >
                Create account
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
          className="md:hidden p-2 rounded-lg text-[#14181F] hover:bg-stone-200/70 transition-colors"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-stone-200 bg-white px-4 py-4 space-y-3">
          <nav className="flex flex-col space-y-2">
            {navLinks.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={`px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive(item.to)
                    ? 'bg-stone-100 text-[#14181F]'
                    : 'text-[#525B6B] hover:bg-stone-50 hover:text-[#14181F]'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="pt-3 border-t border-stone-200 flex flex-col gap-2">
            {isAuthenticated ? (
              <>
                <p className="px-3 text-xs text-[#525B6B]">
                  Signed in as {user.name} ({user.role.toLowerCase()})
                </p>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full px-4 py-2.5 text-sm font-medium text-[#14181F] bg-stone-100 rounded-lg hover:bg-stone-200 transition-colors text-left"
                >
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="w-full px-4 py-2.5 text-sm font-medium text-[#14181F] border border-stone-300 rounded-lg text-center"
                >
                  Sign in
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="w-full px-4 py-2.5 text-sm font-medium text-white bg-[#1D4ED8] rounded-lg text-center"
                >
                  Create account
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
