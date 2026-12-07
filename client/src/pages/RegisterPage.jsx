import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AlertBanner from '../components/AlertBanner';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'STUDENT',
  });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = 'Full name is required.';
    else if (form.name.trim().length > 100) next.name = 'Name must be 100 characters or fewer.';

    if (!form.email.trim()) next.email = 'Email address is required.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Enter a valid email address.';
    }

    if (!form.password) next.password = 'Password is required.';
    else if (form.password.length < 8) next.password = 'Password must be at least 8 characters.';
    else if (form.password.length > 72) next.password = 'Password must be 72 characters or fewer.';

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      setSubmitting(true);
      setApiError('');
      const createdUser = await register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        role: form.role,
      });

      if (createdUser.role === 'ORGANIZER') {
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
          Create your account
        </h1>
        <p className="mt-1.5 text-sm text-[#525B6B]">
          Join CampusConnect to reserve seats or host events across campus.
        </p>

        <div className="mt-5">
          <AlertBanner type="error" message={apiError} onDismiss={() => setApiError('')} />
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
          <div>
            <label htmlFor="reg-name" className="block text-sm font-medium text-[#14181F]">
              Full name
            </label>
            <input
              id="reg-name"
              type="text"
              autoComplete="name"
              value={form.name}
              onChange={(e) => updateField('name', e.target.value)}
              placeholder="e.g., Jordan Patel"
              className="mt-1.5 w-full px-3.5 py-2.5 text-sm bg-white border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
            />
            {errors.name && <p className="mt-1.5 text-xs text-red-700">{errors.name}</p>}
          </div>

          <div>
            <label htmlFor="reg-email" className="block text-sm font-medium text-[#14181F]">
              Campus email
            </label>
            <input
              id="reg-email"
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={(e) => updateField('email', e.target.value)}
              placeholder="jordan@university.edu"
              className="mt-1.5 w-full px-3.5 py-2.5 text-sm bg-white border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
            />
            {errors.email && <p className="mt-1.5 text-xs text-red-700">{errors.email}</p>}
          </div>

          <div>
            <label htmlFor="reg-password" className="block text-sm font-medium text-[#14181F]">
              Password
            </label>
            <input
              id="reg-password"
              type="password"
              autoComplete="new-password"
              value={form.password}
              onChange={(e) => updateField('password', e.target.value)}
              placeholder="Minimum 8 characters"
              className="mt-1.5 w-full px-3.5 py-2.5 text-sm bg-white border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
            />
            {errors.password && <p className="mt-1.5 text-xs text-red-700">{errors.password}</p>}
          </div>

          <div>
            <span className="block text-sm font-medium text-[#14181F]">Account role</span>
            <div className="mt-2 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => updateField('role', 'STUDENT')}
                className={`p-3 text-left border rounded-lg transition-colors ${
                  form.role === 'STUDENT'
                    ? 'border-[#1D4ED8] bg-blue-50/50 text-[#14181F]'
                    : 'border-stone-200 bg-white text-[#525B6B] hover:border-stone-300'
                }`}
              >
                <span className="block text-sm font-semibold text-[#14181F]">Student</span>
                <span className="block mt-0.5 text-xs text-[#525B6B]">
                  Register for campus events
                </span>
              </button>

              <button
                type="button"
                onClick={() => updateField('role', 'ORGANIZER')}
                className={`p-3 text-left border rounded-lg transition-colors ${
                  form.role === 'ORGANIZER'
                    ? 'border-[#1D4ED8] bg-blue-50/50 text-[#14181F]'
                    : 'border-stone-200 bg-white text-[#525B6B] hover:border-stone-300'
                }`}
              >
                <span className="block text-sm font-semibold text-[#14181F]">Organizer</span>
                <span className="block mt-0.5 text-xs text-[#525B6B]">
                  Create &amp; manage events
                </span>
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full px-4 py-2.5 text-sm font-medium text-white bg-[#1D4ED8] rounded-lg hover:bg-[#1E40AF] transition-colors disabled:opacity-60"
          >
            {submitting ? 'Creating account...' : 'Create account'}
          </button>
        </form>

        <p className="mt-6 pt-5 border-t border-stone-200 text-center text-sm text-[#525B6B]">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-[#1D4ED8] hover:text-[#1E40AF]">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
