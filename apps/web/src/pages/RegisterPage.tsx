import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import type { FormEvent } from 'react';

import { ErrorMessage, InlineError } from '../components/ErrorMessage';
import { Spinner } from '../components/Spinner';
import { useAuth } from '../hooks/auth-context';
import { getErrorMessage } from '../lib/api';
import { registerSchema } from '../schemas';
import type { RegisterValues } from '../schemas';

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [values, setValues] = useState<RegisterValues>({
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof RegisterValues, string>>>({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const mismatch = Boolean(errors.confirmPassword) && values.confirmPassword.length > 0;

  const setField = <K extends keyof RegisterValues>(key: K, value: string) => {
    setValues((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setFormError('');
    const parsed = registerSchema.safeParse(values);
    if (!parsed.success) {
      const next: Partial<Record<keyof RegisterValues, string>> = {};
      for (const issue of parsed.error.issues) {
        const key = (issue.path[0] ?? 'confirmPassword') as keyof RegisterValues;
        if (key === 'confirmPassword' && next[key]) continue;
        next[key] = issue.message;
      }
      setErrors(next);
      return;
    }
    setSubmitting(true);
    try {
      await register(parsed.data.email, parsed.data.password);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setFormError(getErrorMessage(err));
      setSubmitting(false);
    }
  };

  return (
    <div className="ed">
      <div className="auth-shell">
        <header className="auth-head">
          <div
            style={{
              width: 42,
              height: 42,
              borderRadius: 13,
              background: 'var(--marker)',
              border: '2px solid var(--ink)',
              boxShadow: '3px 3px 0 var(--ink)',
              transform: 'rotate(-4deg)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flex: '0 0 auto',
            }}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#1D1A16"
              strokeWidth="2.25"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="2" y="7" width="20" height="14" rx="2"></rect>
              <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"></path>
            </svg>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 1, minWidth: 0 }}>
            <span
              style={{
                fontFamily: 'var(--display)',
                fontWeight: 800,
                fontSize: 20,
                letterSpacing: '-0.02em',
                lineHeight: 1.1,
              }}
            >
              Job Tracker
            </span>
            <span style={{ fontSize: 12.5, color: 'var(--ink2)' }}>Application manager</span>
          </div>
        </header>

        <main className="auth-main">
          <div aria-hidden="true" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span
              style={{
                width: 22,
                height: 22,
                borderRadius: 6,
                border: '2px solid var(--ink)',
                background: 'var(--gray)',
                transform: 'rotate(-3deg)',
              }}
            ></span>
            <span
              style={{
                width: 22,
                height: 22,
                borderRadius: 6,
                border: '2px solid var(--ink)',
                background: 'var(--s1)',
                transform: 'rotate(2deg)',
              }}
            ></span>
            <span
              style={{
                width: 22,
                height: 22,
                borderRadius: 6,
                border: '2px solid var(--ink)',
                background: 'var(--s2)',
                transform: 'rotate(-1deg)',
              }}
            ></span>
            <span
              style={{
                width: 22,
                height: 22,
                borderRadius: 6,
                border: '2px solid var(--ink)',
                background: 'var(--s3)',
                transform: 'rotate(3deg)',
              }}
            ></span>
            <span
              style={{
                width: 22,
                height: 22,
                borderRadius: 6,
                border: '2px solid var(--ink)',
                background: 'var(--marker)',
                transform: 'rotate(-2deg)',
              }}
            ></span>
            <span
              style={{
                width: 22,
                height: 22,
                borderRadius: 6,
                border: '2px solid var(--ink)',
                background: 'var(--good)',
                transform: 'rotate(1deg)',
              }}
            ></span>
            <span
              style={{
                width: 22,
                height: 22,
                borderRadius: 6,
                border: '2px solid var(--ink)',
                background: 'var(--crit)',
                transform: 'rotate(-3deg)',
              }}
            ></span>
          </div>

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 10,
              textAlign: 'center',
            }}
          >
            <h1 className="auth-title">Create your account</h1>
            <p className="auth-sub">Start tracking every application</p>
          </div>

          <form className="auth-card" onSubmit={(event) => void handleSubmit(event)} noValidate style={{ position: 'relative' }}>
            <span className="auth-deco" aria-hidden="true" style={{ right: '16px', top: '-18px', transform: 'rotate(8deg)' }}>
              <svg width="34" height="34" viewBox="0 0 48 48" fill="none" stroke="#1D1A16" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 22L43 6 31 42 23 27z" style={{ fill: 'var(--marker)' }}></path><path d="M23 27L43 6"></path><path d="M23 27v11l6-8"></path></svg>
            </span>
            <span className="auth-deco auth-side" aria-hidden="true" style={{ left: '-64px', top: '84px', transform: 'rotate(-9deg)' }}>
              <svg width="34" height="34" viewBox="0 0 48 48" fill="none" stroke="#1D1A16" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M24 5l5 14 14 5-14 5-5 14-5-14-14-5 14-5z" style={{ fill: 'var(--marker)' }}></path></svg>
            </span>
            <span className="auth-deco auth-side" aria-hidden="true" style={{ right: '-64px', bottom: '72px', transform: 'rotate(11deg)' }}>
              <svg width="34" height="34" viewBox="0 0 48 48" fill="none" stroke="#1D1A16" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="6" y="11" width="36" height="26" rx="4" style={{ fill: 'var(--s1)' }}></rect><path d="M6 15l18 13 18-13"></path></svg>
            </span>
            <label htmlFor="email" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <span style={{ fontWeight: 700, fontSize: 14 }}>Email</span>
              <div
                className="field"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  height: 52,
                  padding: '0 16px',
                  background: 'var(--card)',
                  border: '2px solid var(--ink)',
                  borderRadius: 16,
                }}
              >
                <input
                  id="email"
                  className="auth-in"
                  type="email"
                  placeholder="you@example.com"
                  autoComplete="email"
                  value={values.email}
                  onChange={(event) => setField('email', event.target.value)}
                />
              </div>
              {errors.email ? <InlineError message={errors.email} /> : null}
            </label>

            <label htmlFor="password" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <span style={{ fontWeight: 700, fontSize: 14 }}>Password</span>
              <div
                className="field"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  height: 52,
                  padding: '0 16px',
                  background: 'var(--card)',
                  border: '2px solid var(--ink)',
                  borderRadius: 16,
                }}
              >
                <input
                  id="password"
                  className="auth-in"
                  type="password"
                  placeholder="At least 8 characters"
                  autoComplete="new-password"
                  value={values.password}
                  onChange={(event) => setField('password', event.target.value)}
                />
              </div>
              {errors.password ? <InlineError message={errors.password} /> : null}
            </label>

            <label
              htmlFor="confirmPassword"
              style={{ display: 'flex', flexDirection: 'column', gap: 8 }}
            >
              <span style={{ fontWeight: 700, fontSize: 14 }}>Confirm password</span>
              <div
                className="field"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  height: 52,
                  padding: '0 16px',
                  background: 'var(--card)',
                  border: mismatch ? '2px solid var(--crit)' : '2px solid var(--ink)',
                  borderRadius: 16,
                  ...(mismatch ? { boxShadow: '3px 3px 0 var(--crit)' } : {}),
                }}
              >
                <input
                  id="confirmPassword"
                  className="auth-in"
                  type="password"
                  value={values.confirmPassword}
                  onChange={(event) => setField('confirmPassword', event.target.value)}
                  placeholder="Repeat your password"
                  autoComplete="new-password"
                  aria-invalid={mismatch ? 'true' : undefined}
                  aria-describedby={mismatch ? 'confirm-error' : undefined}
                />
              </div>
              {mismatch ? (
                <span
                  id="confirm-error"
                  role="alert"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    fontWeight: 600,
                    fontSize: 13.5,
                    color: 'var(--crit)',
                  }}
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#d03b3b"
                    strokeWidth="2.25"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <circle cx="12" cy="12" r="10"></circle>
                    <path d="M12 8v4"></path>
                    <path d="M12 16h.01"></path>
                  </svg>
                  Passwords don&apos;t match
                </span>
              ) : errors.confirmPassword ? (
                <InlineError message={errors.confirmPassword} />
              ) : null}
            </label>

            <ErrorMessage message={formError} />
            <button
              type="submit"
              className="hard"
              disabled={submitting}
              style={{
                ['--sh' as string]: 'var(--marker)',
                height: 52,
                width: '100%',
                marginTop: 4,
                borderRadius: 26,
                border: '2px solid var(--ink)',
                background: 'var(--ink)',
                color: 'var(--card)',
                boxShadow: '4px 4px 0 var(--marker)',
                fontWeight: 700,
                fontSize: 16,
                textAlign: 'center',
              }}
            >
              {submitting ? <Spinner className="h-4 w-4" /> : null}
              Create account
            </button>
            <p
              style={{
                margin: '6px 0 0',
                textAlign: 'center',
                fontSize: 15,
                color: 'var(--ink2)',
              }}
            >
              Already have an account?{' '}
              <Link
                className="lnk"
                to="/login"
                style={{ color: 'var(--ink)', fontWeight: 700 }}
              >
                Sign in
              </Link>
            </p>
          </form>
        </main>
      </div>
    </div>
  );
}
