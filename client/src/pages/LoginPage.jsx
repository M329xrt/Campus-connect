import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AlertBanner from '../components/AlertBanner';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const validate = () => {
    const next = {};
    if (!form.email.trim()) next.email = 'Email address is required.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Enter a valid email address.';
    }
    if (!form.password) next.password = 'Password is required.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      setSubmitting(true);
      setApiError('');
      const signedInUser = await login({
        email: form.email.trim(),
        password: form.password,
      });

      const redirectTarget = location.state?.from?.pathname;
      if (redirectTarget) {
        navigate(redirectTarget, { replace: true });
      } else if (signedInUser.role === 'ADMIN') {
        navigate('/admin', { replace: true });
      } else if (signedInUser.role === 'ORGANIZER') {
        navigate('/organizer', { replace: true });
      } else {
        navigate('/events', { replace: true });
      }
    } catch (err) {
      setApiError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-12 sm:py-16">
      <div className="bg-white border border-stone-200 rounded-xl p-6 sm:p-8">
        <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#14181F]">
          Sign in to CampusConnect
        </h1>
        <p className="mt-1.5 text-sm text-[#525B6B]">
          Access your campus registrations, organizer hub, or event tools.
        </p>

        <div className="mt-5">
          <AlertBanner type="error" message={apiError} onDismiss={() => setApiError('')} />
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
          <div>
            <label htmlFor="login-email" className="block text-sm font-medium text-[#14181F]">
              Email address
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={(e) => updateField('email', e.target.value)}
              placeholder="you@university.edu"
              className="mt-1.5 w-full px-3.5 py-2.5 text-sm bg-white border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
            />
            {errors.email && <p className="mt-1.5 text-xs text-red-700">{errors.email}</p>}
          </div>

          <div>
            <label htmlFor="login-password" className="block text-sm font-medium text-[#14181F]">
              Password
            </label>
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              value={form.password}
              onChange={(e) => updateField('password', e.target.value)}
              placeholder="Enter your password"
              className="mt-1.5 w-full px-3.5 py-2.5 text-sm bg-white border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
            />
            {errors.password && <p className="mt-1.5 text-xs text-red-700">{errors.password}</p>}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full px-4 py-2.5 text-sm font-medium text-white bg-[#1D4ED8] rounded-lg hover:bg-[#1E40AF] transition-colors disabled:opacity-60"
          >
            {submitting ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <p className="mt-6 pt-5 border-t border-stone-200 text-center text-sm text-[#525B6B]">
          New to CampusConnect?{' '}
          <Link to="/register" className="font-semibold text-[#1D4ED8] hover:text-[#1E40AF]">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
