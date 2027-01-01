import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Eye, EyeOff, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { AnimatedBackdrop } from '../components/layout/AnimatedBackdrop';
import { BrandMark } from '../components/layout/Sidebar';
import { Button } from '../components/ui/Button';
import { GlassCard } from '../components/ui/GlassCard';

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
      />
      <path
        fill="#34A853"
        d="M12 23c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.5v3.09C3.31 20.53 7.34 23 12 23z"
      />
    </svg>
  );
}

export function RegisterPage() {
  const {
    registerWithEmail,
    loginWithGoogle,
    isFirebaseConfigured,
    getFirebaseErrorMessage,
  } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [authError, setAuthError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const validate = () => {
    const next = {};
    const trimmedName = name.trim();

    if (!trimmedName || trimmedName.length < 2) {
      next.name = 'Enter your name (at least 2 characters).';
    } else if (trimmedName.length > 50) {
      next.name = 'Name must be 50 characters or fewer.';
    }

    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'Enter a valid email address.';
    }

    if (!password || password.length < 6) {
      next.password = 'Password must be at least 6 characters.';
    }

    if (!confirmPassword || confirmPassword !== password) {
      next.confirmPassword = 'Passwords do not match.';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting || googleLoading) return;
    setAuthError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      await registerWithEmail({ name, email, password });
      addToast({
        title: 'Account created',
        message: 'Welcome to Monetra! Your private ledger is ready.',
        type: 'success',
      });
      navigate('/', { replace: true });
    } catch (error) {
      setAuthError(getFirebaseErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignUp = async () => {
    if (submitting || googleLoading) return;
    setAuthError('');
    setGoogleLoading(true);
    try {
      await loginWithGoogle();
      addToast({
        title: 'Account ready',
        message: 'Signed in with Google.',
        type: 'success',
      });
      navigate('/', { replace: true });
    } catch (error) {
      setAuthError(getFirebaseErrorMessage(error));
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <div className="relative min-h-dvh flex flex-col justify-center px-4 py-10">
      <AnimatedBackdrop />

      <div className="w-full max-w-md mx-auto space-y-5">
        <Link
          to="/welcome"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-200 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Welcome</span>
        </Link>

        <GlassCard className="p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-3">
            <BrandMark size={40} />
            <div>
              <h1 className="font-display text-2xl font-extrabold text-white">Create account</h1>
              <p className="text-xs text-slate-300">Start your personal finance ledger</p>
            </div>
          </div>

          {!isFirebaseConfigured && (
            <div
              role="note"
              className="p-3 rounded-xl bg-amber-500/15 border border-amber-400/35 text-xs text-amber-200 flex items-start gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-300" />
              <span>
                Firebase config is missing in <code>.env</code>. Add your Firebase keys and restart
                the server to create an account.
              </span>
            </div>
          )}

          {authError && (
            <div
              role="alert"
              className="p-3 rounded-xl bg-rose-500/15 border border-rose-400/35 text-xs text-rose-200 flex items-start gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-300" />
              <span>{authError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label
                htmlFor="register-name"
                className="block text-xs font-semibold text-slate-200 mb-1.5"
              >
                Full Name
              </label>
              <input
                id="register-name"
                type="text"
                autoComplete="name"
                maxLength={50}
                placeholder="Yeshwanth Kumar"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (errors.name) setErrors((p) => ({ ...p, name: undefined }));
                }}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? 'register-name-error' : undefined}
                className="input-control w-full h-10 px-3 rounded-xl text-sm"
              />
              {errors.name && (
                <p id="register-name-error" className="text-xs text-rose-300 mt-1">
                  {errors.name}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="register-email"
                className="block text-xs font-semibold text-slate-200 mb-1.5"
              >
                Email Address
              </label>
              <input
                id="register-email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) setErrors((p) => ({ ...p, email: undefined }));
                }}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? 'register-email-error' : undefined}
                className="input-control w-full h-10 px-3 rounded-xl text-sm"
              />
              {errors.email && (
                <p id="register-email-error" className="text-xs text-rose-300 mt-1">
                  {errors.email}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="register-password"
                className="block text-xs font-semibold text-slate-200 mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="register-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="At least 6 characters"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) setErrors((p) => ({ ...p, password: undefined }));
                  }}
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={errors.password ? 'register-password-error' : undefined}
                  className="input-control w-full h-10 pl-3 pr-10 rounded-xl text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-slate-300 hover:text-white cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && (
                <p id="register-password-error" className="text-xs text-rose-300 mt-1">
                  {errors.password}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="register-confirm-password"
                className="block text-xs font-semibold text-slate-200 mb-1.5"
              >
                Confirm Password
              </label>
              <div className="relative">
                <input
                  id="register-confirm-password"
                  type={showConfirmPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="Re-enter your password"
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    if (errors.confirmPassword)
                      setErrors((p) => ({ ...p, confirmPassword: undefined }));
                  }}
                  aria-invalid={Boolean(errors.confirmPassword)}
                  aria-describedby={
                    errors.confirmPassword ? 'register-confirm-error' : undefined
                  }
                  className="input-control w-full h-10 pl-3 pr-10 rounded-xl text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-slate-300 hover:text-white cursor-pointer"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
              {errors.confirmPassword && (
                <p id="register-confirm-error" className="text-xs text-rose-300 mt-1">
                  {errors.confirmPassword}
                </p>
              )}
            </div>

            <Button
              type="submit"
              className="w-full"
              size="lg"
              disabled={submitting || googleLoading}
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Creating account...</span>
                </>
              ) : (
                <span>Create Account</span>
              )}
            </Button>
          </form>

          <div className="relative flex items-center justify-center">
            <span className="w-full border-t border-indigo-400/25" />
            <span className="px-3 text-[11px] uppercase tracking-wider text-slate-400 shrink-0">
              or
            </span>
            <span className="w-full border-t border-indigo-400/25" />
          </div>

          <Button
            variant="outline"
            size="lg"
            className="w-full"
            onClick={handleGoogleSignUp}
            disabled={submitting || googleLoading}
          >
            {googleLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Connecting to Google...</span>
              </>
            ) : (
              <>
                <GoogleIcon />
                <span>Continue with Google</span>
              </>
            )}
          </Button>

          <p className="text-center text-xs text-slate-300">
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-semibold text-indigo-300 hover:text-white transition-colors"
            >
              Login
            </Link>
          </p>
        </GlassCard>
      </div>
    </div>
  );
}
