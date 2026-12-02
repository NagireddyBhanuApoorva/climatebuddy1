import { useState, type FormEvent } from 'react';
import { AlertCircle, ArrowRight, CheckCircle2, Eye, EyeOff, Loader2 } from 'lucide-react';
import { apiRequest, setAuthToken } from '../lib/api.ts';
import { PublicHeader } from './LandingPage.tsx';
import type { AppPage, UserProfile } from '../types/climate.ts';

interface AuthResponse {
  token: string;
  user: UserProfile;
}

export function LoginPage({
  onAuthSuccess,
  onNavigate,
}: {
  onAuthSuccess: (user: UserProfile) => void;
  onNavigate: (page: AppPage) => void;
}) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotStatus, setForgotStatus] = useState<string | null>(null);
  const [forgotLoading, setForgotLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedEmail = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setLoading(true);
    try {
      const data = await apiRequest<AuthResponse>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: trimmedEmail, password, rememberMe }),
      });
      setAuthToken(data.token);
      onAuthSuccess(data.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setForgotStatus(null);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(forgotEmail.trim())) {
      setForgotStatus('Please enter a valid email address.');
      return;
    }
    setForgotLoading(true);
    try {
      const res = await apiRequest<{ message: string }>('/api/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email: forgotEmail.trim() }),
      });
      setForgotStatus(res.message);
    } catch (err) {
      setForgotStatus(err instanceof Error ? err.message : 'Unable to process request.');
    } finally {
      setForgotLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f7f9f6] dark:bg-[#09130e] text-emerald-950 dark:text-emerald-50">
      <PublicHeader currentPage="login" user={null} onNavigate={onNavigate} />

      <main className="flex-1 flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 rounded-2xl overflow-hidden border border-emerald-200 dark:border-emerald-900 bg-white dark:bg-[#101f17]">
          <div className="hidden lg:block lg:col-span-5 relative bg-emerald-900">
            <img
              src="/src/assets/images/hero_forest_canopy_1796207285693.jpg"
              alt="Green forest valley at sunrise"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-black/20 p-8 flex flex-col justify-end text-white">
              <p className="text-xs font-semibold text-emerald-300">ClimateBuddy</p>
              <h2 className="font-display text-2xl font-bold mt-1">
                Welcome back to your carbon tracker
              </h2>
              <p className="text-sm text-white/85 mt-2 leading-relaxed">
                Log daily emissions, complete eco challenges, and monitor your downward trend.
              </p>
            </div>
          </div>

          <div className="lg:col-span-7 p-6 sm:p-10">
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-emerald-950 dark:text-emerald-50">
              Sign in to ClimateBuddy
            </h1>
            <p className="mt-1.5 text-sm text-emerald-800/75 dark:text-emerald-200/75">
              Access your personal carbon footprint dashboard and calculation history.
            </p>

            {error && (
              <div
                role="alert"
                className="mt-5 flex items-start gap-2.5 rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/50 px-4 py-3 text-sm text-rose-800 dark:text-rose-200"
              >
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
              <div>
                <label
                  htmlFor="login-email"
                  className="block text-sm font-medium text-emerald-950 dark:text-emerald-100 mb-1.5"
                >
                  Email address
                </label>
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-white dark:bg-[#09130e] text-sm text-emerald-950 dark:text-emerald-50 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="block text-sm font-medium text-emerald-950 dark:text-emerald-100 mb-1.5"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full px-3.5 py-2.5 pr-11 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-white dark:bg-[#09130e] text-sm text-emerald-950 dark:text-emerald-50 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-emerald-700 dark:text-emerald-300 hover:text-emerald-950 dark:hover:text-white cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 pt-1">
                <label className="inline-flex items-center gap-2 text-sm text-emerald-900 dark:text-emerald-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded border-emerald-300 text-emerald-800 focus:ring-emerald-600"
                  />
                  <span>Remember me</span>
                </label>

                <button
                  type="button"
                  onClick={() => {
                    setForgotOpen((prev) => !prev);
                    setForgotEmail(email);
                    setForgotStatus(null);
                  }}
                  className="text-sm font-medium text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
                >
                  Forgot password?
                </button>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-900 dark:bg-emerald-500 text-white dark:text-emerald-950 text-sm font-semibold hover:bg-emerald-800 dark:hover:bg-emerald-400 disabled:opacity-60 transition-colors cursor-pointer"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Signing in...</span>
                  </>
                ) : (
                  <>
                    <span>Login</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            {forgotOpen && (
              <form
                onSubmit={handleForgotSubmit}
                className="mt-5 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/40 p-4 space-y-3"
              >
                <p className="text-xs font-semibold text-emerald-900 dark:text-emerald-200">
                  Password Recovery
                </p>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="email"
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    placeholder="Enter your account email"
                    className="flex-1 px-3 py-2 rounded-lg border border-emerald-200 dark:border-emerald-800 bg-white dark:bg-[#09130e] text-sm"
                  />
                  <button
                    type="submit"
                    disabled={forgotLoading}
                    className="px-4 py-2 rounded-lg bg-emerald-800 dark:bg-emerald-500 text-white dark:text-emerald-950 text-xs font-semibold whitespace-nowrap cursor-pointer"
                  >
                    {forgotLoading ? 'Sending...' : 'Request Reset'}
                  </button>
                </div>
                {forgotStatus && (
                  <p className="text-xs text-emerald-900 dark:text-emerald-200 leading-relaxed">
                    {forgotStatus}
                  </p>
                )}
              </form>
            )}

            <p className="mt-6 text-sm text-emerald-800/80 dark:text-emerald-200/80">
              New to ClimateBuddy?{' '}
              <button
                type="button"
                onClick={() => onNavigate('signup')}
                className="font-semibold text-emerald-800 dark:text-emerald-400 hover:underline cursor-pointer"
              >
                Create an account
              </button>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}

export function SignUpPage({
  onAuthSuccess,
  onNavigate,
}: {
  onAuthSuccess: (user: UserProfile) => void;
  onNavigate: (page: AppPage) => void;
}) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const hasMinLen = password.length >= 8;
  const passwordsMatch = password.length > 0 && password === confirmPassword;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (fullName.trim().length < 2) {
      setError('Full name must be at least 2 characters.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!hasMinLen) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Password and Confirm Password must match.');
      return;
    }

    setLoading(true);
    try {
      const data = await apiRequest<AuthResponse>('/api/auth/signup', {
        method: 'POST',
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim(),
          password,
          confirmPassword,
        }),
      });
      setAuthToken(data.token);
      onAuthSuccess(data.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create account.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f7f9f6] dark:bg-[#09130e] text-emerald-950 dark:text-emerald-50">
      <PublicHeader currentPage="signup" user={null} onNavigate={onNavigate} />

      <main className="flex-1 flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 rounded-2xl overflow-hidden border border-emerald-200 dark:border-emerald-900 bg-white dark:bg-[#101f17]">
          <div className="hidden lg:block lg:col-span-5 relative bg-emerald-900">
            <img
              src="/src/assets/images/eco_lifestyle_still_1796207285077.jpg"
              alt="Sustainable lifestyle essentials on birch wood table"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-black/15 p-8 flex flex-col justify-end text-white">
              <p className="text-xs font-semibold text-emerald-300">Personal Sustainability</p>
              <h2 className="font-display text-2xl font-bold mt-1">
                Every sustainable habit starts with one baseline
              </h2>
              <p className="text-sm text-white/85 mt-2 leading-relaxed">
                Create your private workspace to calculate daily emissions, track trends, and earn
                Eco Points.
              </p>
            </div>
          </div>

          <div className="lg:col-span-7 p-6 sm:p-10">
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-emerald-950 dark:text-emerald-50">
              Create your ClimateBuddy account
            </h1>
            <p className="mt-1.5 text-sm text-emerald-800/75 dark:text-emerald-200/75">
              Start tracking your personal carbon footprint in under a minute.
            </p>

            {error && (
              <div
                role="alert"
                className="mt-5 flex items-start gap-2.5 rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/50 px-4 py-3 text-sm text-rose-800 dark:text-rose-200"
              >
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
              <div>
                <label
                  htmlFor="signup-name"
                  className="block text-sm font-medium text-emerald-950 dark:text-emerald-100 mb-1.5"
                >
                  Full Name
                </label>
                <input
                  id="signup-name"
                  type="text"
                  autoComplete="name"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Alex Rivera"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-white dark:bg-[#09130e] text-sm text-emerald-950 dark:text-emerald-50 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>

              <div>
                <label
                  htmlFor="signup-email"
                  className="block text-sm font-medium text-emerald-950 dark:text-emerald-100 mb-1.5"
                >
                  Email
                </label>
                <input
                  id="signup-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="alex@example.com"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-white dark:bg-[#09130e] text-sm text-emerald-950 dark:text-emerald-50 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>

              <div>
                <label
                  htmlFor="signup-password"
                  className="block text-sm font-medium text-emerald-950 dark:text-emerald-100 mb-1.5"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="signup-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 8 characters"
                    className="w-full px-3.5 py-2.5 pr-11 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-white dark:bg-[#09130e] text-sm text-emerald-950 dark:text-emerald-50 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-emerald-700 dark:text-emerald-300 hover:text-emerald-950 dark:hover:text-white cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="signup-confirm"
                  className="block text-sm font-medium text-emerald-950 dark:text-emerald-100 mb-1.5"
                >
                  Confirm Password
                </label>
                <input
                  id="signup-confirm"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter your password"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-white dark:bg-[#09130e] text-sm text-emerald-950 dark:text-emerald-50 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>

              <div className="flex flex-wrap items-center gap-4 text-xs text-emerald-800/80 dark:text-emerald-200/80">
                <span
                  className={`inline-flex items-center gap-1.5 ${
                    hasMinLen ? 'text-emerald-700 dark:text-emerald-400 font-medium' : ''
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" /> 8+ characters
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 ${
                    passwordsMatch ? 'text-emerald-700 dark:text-emerald-400 font-medium' : ''
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" /> Passwords match
                </span>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-900 dark:bg-emerald-500 text-white dark:text-emerald-950 text-sm font-semibold hover:bg-emerald-800 dark:hover:bg-emerald-400 disabled:opacity-60 transition-colors cursor-pointer"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Creating account...</span>
                  </>
                ) : (
                  <>
                    <span>Create Account</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            <p className="mt-6 text-sm text-emerald-800/80 dark:text-emerald-200/80">
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => onNavigate('login')}
                className="font-semibold text-emerald-800 dark:text-emerald-400 hover:underline cursor-pointer"
              >
                Login here
              </button>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
