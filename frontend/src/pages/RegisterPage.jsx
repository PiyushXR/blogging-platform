import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Alert from '../components/common/Alert';
import Spinner from '../components/common/Spinner';

export default function RegisterPage() {
  const { register, loading, error, clearError } = useAuth();
  const navigate = useNavigate();
  const [form, setForm]     = useState({ username: '', email: '', password: '', fullName: '' });
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState(false);

  const set = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }));
    setErrors((er) => ({ ...er, [field]: '' }));
    clearError();
  };

  const validate = () => {
    const e = {};
    if (!form.username.trim())                              e.username = 'Username is required';
    else if (form.username.length < 3)                     e.username = 'Username must be at least 3 characters';
    else if (!/^[a-zA-Z0-9_]+$/.test(form.username))      e.username = 'Only letters, numbers, underscores';
    if (!form.email.trim())                                e.email    = 'Email is required';
    else if (!/^\S+@\S+\.\S+$/.test(form.email))          e.email    = 'Enter a valid email';
    if (!form.password)                                    e.password = 'Password is required';
    else if (form.password.length < 8)                     e.password = 'Password must be at least 8 characters';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    try {
      await register(form);
      setSuccess(true);
      setTimeout(() => navigate('/login'), 1500);
    } catch { /* error shown from context */ }
  };

  const fc = (f) => `w-full border rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 transition-colors ${errors[f] ? 'border-red-400 bg-red-50' : 'border-gray-200 hover:border-gray-300'}`;

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="text-3xl font-extrabold text-indigo-600">✍️ BlogSpace</Link>
          <h2 className="text-2xl font-bold text-gray-900 mt-4">Create an account</h2>
          <p className="text-gray-500 text-sm mt-1">Join our community of writers</p>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
          {success && <Alert type="success" message="Account created! Redirecting to login…" className="mb-5" />}
          {error   && <Alert type="error"   message={error} className="mb-5" onClose={clearError} />}
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label htmlFor="fullName" className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
              <input id="fullName" value={form.fullName} onChange={set('fullName')}
                placeholder="Jane Doe" autoComplete="name" className={fc('fullName')} />
            </div>
            <div>
              <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-1">
                Username <span className="text-red-500">*</span>
              </label>
              <input id="username" value={form.username} onChange={set('username')}
                placeholder="janedoe" autoComplete="username" className={fc('username')} />
              {errors.username && <p className="text-red-500 text-xs mt-1">{errors.username}</p>}
            </div>
            <div>
              <label htmlFor="reg-email" className="block text-sm font-medium text-gray-700 mb-1">
                Email <span className="text-red-500">*</span>
              </label>
              <input id="reg-email" type="email" value={form.email} onChange={set('email')}
                placeholder="you@example.com" autoComplete="email" className={fc('email')} />
              {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
            </div>
            <div>
              <label htmlFor="reg-password" className="block text-sm font-medium text-gray-700 mb-1">
                Password <span className="text-red-500">*</span>
              </label>
              <input id="reg-password" type="password" value={form.password} onChange={set('password')}
                placeholder="Min. 8 characters" autoComplete="new-password" className={fc('password')} />
              {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
            </div>
            <button type="submit" disabled={loading || success}
              className="w-full flex items-center justify-center gap-2 bg-indigo-600 text-white font-semibold py-3 rounded-xl hover:bg-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors mt-2">
              {loading && <Spinner size="sm" />}
              {loading ? 'Creating account…' : 'Create Account'}
            </button>
          </form>
        </div>
        <p className="text-center text-sm text-gray-500 mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-indigo-600 font-medium hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
