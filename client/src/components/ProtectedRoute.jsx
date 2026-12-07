import { Link, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { PageLoader } from './LoadingSkeleton';

export default function ProtectedRoute({ children, allowedRoles }) {
  const { user, isAuthenticated, initializing } = useAuth();
  const location = useLocation();

  if (initializing) {
    return <PageLoader label="Verifying your session..." />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16">
        <div className="bg-white border border-stone-200 rounded-xl p-8 text-center">
          <h1 className="font-editorial text-2xl font-semibold text-[#14181F]">
            Access Restricted
          </h1>
          <p className="mt-2 text-sm text-[#525B6B] leading-relaxed">
            Your current account role ({user.role.toLowerCase()}) does not have permission to view this page.
          </p>
          <div className="mt-6 flex items-center justify-center gap-4">
            <Link
              to="/events"
              className="px-4 py-2 text-sm font-medium text-white bg-[#1D4ED8] rounded-lg hover:bg-[#1E40AF] transition-colors"
            >
              Browse Events
            </Link>
            <Link
              to="/"
              className="px-4 py-2 text-sm font-medium text-[#14181F] border border-stone-300 rounded-lg hover:bg-stone-50 transition-colors"
            >
              Return Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return children;
}
