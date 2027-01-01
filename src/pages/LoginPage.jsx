import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, CheckCircle2, Eye, EyeOff, Loader2, Mail } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { AnimatedBackdrop } from '../components/layout/AnimatedBackdrop';
import { BrandMark } from '../components/layout/Sidebar';
import { Button } from '../components/ui/Button';
import { GlassCard } from '../components/ui/GlassCard';
import { Modal } from '../components/ui/Modal';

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

export function LoginPage() {
  const {
    loginWithEmail,
    loginWithGoogle,
    resetPassword,
    isFirebaseConfigured,
    getFirebaseErrorMessage,
  } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [authError, setAuthError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  // Forgot password modal state
  const [isResetOpen, setIsResetOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetError, setResetError] = useState('');
  const [resetSent, setResetSent] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);

  const validate = () => {
    const next = {};
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'Enter a valid email address.';
    }
    if (!password) {
      next.password = 'Enter your password.';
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
      await loginWithEmail({ email, password });
      addToast({
        title: 'Welcome back',
        message: 'Signed in to your Monetra ledger.',
        type: 'success',
      });
      navigate('/', { replace: true });
    } catch (error) {
      setAuthError(getFirebaseErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    if (submitting || googleLoading) return;
    setAuthError('');
    setGoogleLoading(true);
    try {
      await loginWithGoogle();
      addToast({
        title: 'Signed in with Google',
        message: 'Your financial workspace is ready.',
        type: 'success',
      });
      navigate('/', { replace: true });
    } catch (error) {
      setAuthError(getFirebaseErrorMessage(error));
    } finally {
      setGoogleLoading(false);
    }
  };

  const openResetModal = () => {
    setResetEmail(email.trim());
    setResetError('');
    setResetSent(false);
    setIsResetOpen(true);
  };

  const handleResetSubmit = async (event) => {
    event.preventDefault();
    if (resetLoading) return;
    setResetError('');
    if (!resetEmail.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(resetEmail.trim())) {
      setResetError('Enter a valid email address.');
      return;
    }

    setResetLoading(true);
    try {
      await resetPassword(resetEmail);
      setResetSent(true);
      addToast({
        title: 'Reset email sent',
        message: `Check ${resetEmail.trim()} for password reset instructions.`,
        type: 'success',
      });
    } catch (error) {
      setResetError(getFirebaseErrorMessage(error));
    } finally {
      setResetLoading(false);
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
              <h1 className="font-display text-2xl font-extrabold text-white">Welcome back</h1>
              <p className="text-xs text-slate-300">Sign in to access your Monetra ledger</p>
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
                the server to sign in.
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
                htmlFor="login-email"
                className="block text-xs font-semibold text-slate-200 mb-1.5"
              >
                Email Address
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) setErrors((p) => ({ ...p, email: undefined }));
                }}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? 'login-email-error' : undefined}
                className="input-control w-full h-10 px-3 rounded-xl text-sm"
              />
              {errors.email && (
                <p id="login-email-error" className="text-xs text-rose-300 mt-1">
                  {errors.email}
                </p>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="login-password"
                  className="block text-xs font-semibold text-slate-200"
                >
                  Password
                </label>
                <button
                  type="button"
                  onClick={openResetModal}
                  className="text-xs font-semibold text-cyan-300 hover:text-cyan-200 transition-colors cursor-pointer"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) setErrors((p) => ({ ...p, password: undefined }));
                  }}
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={errors.password ? 'login-password-error' : undefined}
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
                <p id="login-password-error" className="text-xs text-rose-300 mt-1">
                  {errors.password}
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
                  <span>Signing in...</span>
                </>
              ) : (
                <span>Sign In</span>
              )}
            </Button>
          </form>

          <div className="relative flex items-center justify-center">
            <span className="w-full border-t border-indigo-400/25" />
            <span className="px-3 text-[11px] uppercase tracking-wider text-slate-400 bg-transparent shrink-0">
              or
            </span>
            <span className="w-full border-t border-indigo-400/25" />
          </div>

          <Button
            variant="outline"
            size="lg"
            className="w-full"
            onClick={handleGoogleSignIn}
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
            Don&apos;t have an account?{' '}
            <Link
              to="/register"
              className="font-semibold text-indigo-300 hover:text-white transition-colors"
            >
              Register
            </Link>
          </p>
        </GlassCard>
      </div>

      {/* Forgot Password Modal */}
      <Modal
        isOpen={isResetOpen}
        onClose={() => setIsResetOpen(false)}
        title="Reset Password"
        subtitle="We will send a password reset link to your email."
        maxWidth="max-w-md"
      >
        {resetSent ? (
          <div className="space-y-4 text-center py-2">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-emerald-500/20 border border-emerald-400/35 text-emerald-300 flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-bold text-white">Reset email sent</p>
              <p className="text-xs text-slate-300">
                Check <strong className="text-white">{resetEmail}</strong> and follow the link to
                choose a new password.
              </p>
            </div>
            <Button onClick={() => setIsResetOpen(false)} className="w-full">
              Back to Login
            </Button>
          </div>
        ) : (
          <form onSubmit={handleResetSubmit} noValidate className="space-y-4">
            {resetError && (
              <div
                role="alert"
                className="p-3 rounded-xl bg-rose-500/15 border border-rose-400/35 text-xs text-rose-200 flex items-start gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-300" />
                <span>{resetError}</span>
              </div>
            )}

            <div>
              <label
                htmlFor="reset-email"
                className="block text-xs font-semibold text-slate-200 mb-1.5"
              >
                Account Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="reset-email"
                  type="email"
                  placeholder="you@example.com"
                  value={resetEmail}
                  onChange={(e) => {
                    setResetEmail(e.target.value);
                    if (resetError) setResetError('');
                  }}
                  className="input-control w-full h-10 pl-9 pr-3 rounded-xl text-sm"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2">
              <Button variant="outline" onClick={() => setIsResetOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={resetLoading}>
                {resetLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Sending...</span>
                  </>
                ) : (
                  <span>Send Reset Link</span>
                )}
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
