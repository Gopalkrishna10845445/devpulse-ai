'use client';

import React, { Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ArrowRight, CheckCircle2, Github, Lock, Shield } from 'lucide-react';
import { SessionProvider, useSession } from '@/lib/auth/useSession';
import { Button, DevPulseLogo, InlineAlert } from '@/components/ui/Primitives';

function LoginViewContent() {
  const searchParams = useSearchParams();
  const authError = searchParams.get('auth_error');
  const { user, authenticated, loading, logout } = useSession();

  return (
    <div className="min-h-screen bg-bg text-text-primary flex flex-col justify-between p-4 sm:p-6">
      <header className="max-w-4xl w-full mx-auto flex items-center justify-between py-2">
        <Link href="/" className="flex items-center gap-2.5">
          <DevPulseLogo size={28} />
          <span className="font-semibold text-body-md text-text-primary">DevPulse AI</span>
        </Link>
        <Link
          href="/dashboard"
          className="text-body-sm font-medium text-text-secondary hover:text-text-primary transition-colors"
        >
          Workspace
        </Link>
      </header>

      <main className="w-full max-w-md mx-auto my-8">
        <div className="bg-surface border border-border rounded-xl p-6 sm:p-8 space-y-6">
          <div className="space-y-2">
            <h1 className="text-heading-xl text-text-primary">Sign in to DevPulse AI</h1>
            <p className="text-body-sm text-text-secondary leading-relaxed">
              Connect your GitHub identity to access private repositories, personalized repo lists, and role-based patch approval gates.
            </p>
          </div>

          {authError && (
            <InlineAlert
              tone="warning"
              title="Authentication interrupted"
              message={
                authError === 'oauth_denied'
                  ? 'GitHub authorization was canceled.'
                  : 'OAuth callback could not establish a session.'
              }
            />
          )}

          {loading ? (
            <div className="p-4 rounded-lg bg-surface-alt border border-border text-caption text-text-muted">
              Verifying active session...
            </div>
          ) : authenticated && user ? (
            <div className="space-y-4">
              <div className="p-4 rounded-lg bg-surface-alt border border-border flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-surface border border-border flex items-center justify-center overflow-hidden flex-shrink-0">
                  {user.avatarUrl ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={user.avatarUrl}
                      alt={user.displayName || user.githubLogin}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="font-mono font-semibold text-text-primary">
                      {((user.displayName || user.githubLogin || 'U')[0] || 'U').toUpperCase()}
                    </span>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="text-body-sm font-semibold text-text-primary truncate">
                      {user.displayName || user.githubLogin}
                    </p>
                    <CheckCircle2 size={14} className="text-semantic-green flex-shrink-0" />
                  </div>
                  <p className="text-caption font-mono text-text-muted truncate">
                    @{user.githubLogin} · {user.role}
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-2.5">
                <Link
                  href="/dashboard"
                  className="h-10 px-4 rounded-md bg-primary text-white hover:bg-primary-hover text-body-sm font-medium flex items-center justify-center gap-2 transition-colors"
                >
                  <span>Continue to workspace</span>
                  <ArrowRight size={15} />
                </Link>
                <a
                  href="/api/auth/github"
                  className="h-10 px-4 rounded-md bg-surface border border-border hover:bg-surface-alt text-body-sm font-medium text-text-primary flex items-center justify-center gap-2 transition-colors"
                >
                  <Github size={15} />
                  <span>Re-authenticate with GitHub</span>
                </a>
                <Button variant="ghost" size="md" onClick={logout}>
                  Sign out of current session
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <a
                href="/api/auth/github"
                className="w-full h-11 px-4 rounded-md bg-primary text-white hover:bg-primary-hover text-body-sm font-medium flex items-center justify-center gap-2 transition-colors"
              >
                <Github size={16} />
                <span>Continue with GitHub</span>
              </a>

              <Link
                href="/dashboard"
                className="w-full h-10 px-4 rounded-md bg-surface-alt border border-border hover:border-border-strong text-body-sm font-medium text-text-primary flex items-center justify-center gap-2 transition-colors"
              >
                <span>Inspect public repositories without sign-in</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          )}

          <div className="pt-4 border-t border-border space-y-2 text-caption text-text-muted">
            <div className="flex items-center gap-2">
              <Lock size={13} className="text-semantic-green flex-shrink-0" />
              <span>HTTP-only SameSite cookies with CSRF state verification</span>
            </div>
            <div className="flex items-center gap-2">
              <Shield size={13} className="text-primary flex-shrink-0" />
              <span>Server-side IDOR protection across all repository endpoints</span>
            </div>
          </div>
        </div>
      </main>

      <footer className="max-w-4xl w-full mx-auto text-center text-caption text-text-muted py-2">
        DevPulse AI · Secure GitHub OAuth 2.0 Flow
      </footer>
    </div>
  );
}

export default function LoginPage() {
  return (
    <SessionProvider>
      <Suspense
        fallback={
          <div className="min-h-screen bg-bg flex items-center justify-center text-body-sm text-text-muted">
            Loading authentication...
          </div>
        }
      >
        <LoginViewContent />
      </Suspense>
    </SessionProvider>
  );
}
