import { useEffect, useState, type ReactNode } from 'react';
import type { IdentityStatus } from '@gridforge/api-client';
import { Eye, EyeOff, PlayCircle, ShieldCheck, Zap } from 'lucide-react';
import { runtimeBridge } from '../lib/runtime';

export function IdentityGate({
  desktop,
  onOpenMentorReview,
  children,
}: {
  desktop: boolean;
  onOpenMentorReview?: () => void;
  children: ReactNode;
}) {
  const [identity, setIdentity] = useState<IdentityStatus | null>(null);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!desktop) return;
    let active = true;
    const refresh = () =>
      runtimeBridge
        .identity()
        .then((value) => {
          if (active) setIdentity(value);
        })
        .catch(() => {
          if (active) setIdentity(null);
        });
    void refresh();
    const timer = setInterval(() => {
      void refresh();
    }, 2000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [desktop]);
  if (!desktop) return children;
  if (!identity?.authenticated)
    return (
      <main className="identityGate">
        <section className="surface identityCard">
          <div className="identityBrandRow">
            <div className="identityBrand">
              <span className="identityBrandMark" aria-hidden="true">
                <Zap size={18} />
              </span>
              <div>
                <strong>
                  GRIDFORGE <b>AI</b>
                </strong>
                <small>DESKTOP / EDGE CONTROL PLANE</small>
              </div>
            </div>
            <span className="demoLivePill">
              <span className="livePulseDot" />
              LIVE DEMO
            </span>
          </div>

          <div className="identityHeading">
            <h1>
              {identity?.setup_required
                ? 'Create local administrator'
                : 'Sign in to facility runtime'}
            </h1>
            <p>
              Industrial energy intelligence &amp; constrained optimization
              plane. Safety boundaries remain enforced at the edge.
            </p>
          </div>

          {!identity ? (
            <p role="status" className="identityStatus">
              Connecting to local edge runtime…
            </p>
          ) : (
            <form
              onSubmit={async (event) => {
                event.preventDefault();
                setBusy(true);
                setError('');
                try {
                  setIdentity(
                    await runtimeBridge.signIn(
                      identity.setup_required,
                      username.trim(),
                      password,
                    ),
                  );
                  setPassword('');
                } catch {
                  setError(
                    'Sign-in failed. Check credentials or wait a minute after repeated attempts.',
                  );
                } finally {
                  setBusy(false);
                }
              }}
            >
              <label>
                <span>Username</span>
                <input
                  required
                  minLength={3}
                  maxLength={50}
                  pattern="[a-zA-Z0-9_.-]+"
                  placeholder="e.g. ProjectMemo"
                  autoComplete="username"
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                />
              </label>
              <label>
                <span className="passwordLabelRow">
                  <span>Password</span>
                  <button
                    type="button"
                    className="passwordToggleBtn"
                    onClick={() => setShowPassword((value) => !value)}
                  >
                    {showPassword ? <EyeOff size={13} /> : <Eye size={13} />}
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </span>
                <input
                  required
                  type={showPassword ? 'text' : 'password'}
                  minLength={8}
                  maxLength={128}
                  placeholder="Enter your account password"
                  autoComplete={
                    identity.setup_required
                      ? 'new-password'
                      : 'current-password'
                  }
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                />
              </label>
              <button className="identitySubmitBtn" disabled={busy}>
                {busy
                  ? 'Authenticating…'
                  : identity.setup_required
                    ? 'Create administrator'
                    : 'Enter Control Plane'}
              </button>
            </form>
          )}
          {error && (
            <p role="alert" className="identityAlert">
              {error}
            </p>
          )}

          <div className="identityFooter">
            <span className="identityTrust">
              <ShieldCheck size={14} /> Simulation rehearsal · No physical OT
              actuation
            </span>
            {onOpenMentorReview && (
              <button
                type="button"
                className="mentorReviewBtn"
                onClick={onOpenMentorReview}
              >
                <PlayCircle size={15} />
                Mentor Review
              </button>
            )}
          </div>
        </section>
      </main>
    );
  return (
    <>
      <div className="identityBar">
        <span>
          {identity.user?.username} · {identity.user?.role}
        </span>
        <button
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            setError('');
            try {
              setIdentity(await runtimeBridge.signOut());
            } catch {
              setError('Sign-out failed. Retry or close the desktop.');
            } finally {
              setBusy(false);
            }
          }}
        >
          Sign out
        </button>
        {error && <span role="alert">{error}</span>}
      </div>
      {children}
    </>
  );
}
