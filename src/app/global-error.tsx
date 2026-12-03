'use client';

import React, { useEffect } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('[DevPilot Global Error]', error);
  }, [error]);

  return (
    <html lang="en">
      <body
        className="min-h-screen flex items-center justify-center p-4 font-sans antialiased"
        style={{
          backgroundColor: 'var(--background, #F4F5F3)',
          color: 'var(--foreground, #171C21)',
          fontFamily: "var(--font-geist-sans), var(--font-sans), ui-sans-serif, system-ui, sans-serif",
        }}
      >
        <div
          className="w-full max-w-lg rounded-lg shadow-lg p-6 sm:p-8 space-y-6 text-center"
          style={{
            backgroundColor: 'var(--surface, #FFFFFF)',
            border: '1px solid var(--border, #E1E6E5)',
          }}
        >
          <div
            className="w-14 h-14 rounded-full flex items-center justify-center mx-auto"
            style={{
              backgroundColor: 'var(--warning-soft, #F7F0E4)',
              border: '1px solid var(--warning-border, #DEC095)',
              color: 'var(--warning-text, #854F04)',
            }}
          >
            <AlertTriangle size={28} />
          </div>

          <div className="space-y-2">
            <h1
              className="text-2xl tracking-tight"
              style={{
                color: 'var(--foreground, #171C21)',
                fontWeight: 650,
                letterSpacing: '-0.022em',
              }}
            >
              System Recovery
            </h1>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary, #48535C)' }}>
              A critical layout exception occurred. You can reload the application or reset the runtime state.
            </p>
          </div>

          {error.message && (
            <div
              className="p-3 rounded text-xs font-mono text-left overflow-x-auto max-h-32"
              style={{
                backgroundColor: 'var(--surface-secondary, #ECEFEE)',
                border: '1px solid var(--border, #E1E6E5)',
                color: 'var(--muted-foreground, #5F6B75)',
              }}
            >
              <code>{error.message}</code>
            </div>
          )}

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <button
              onClick={() => reset()}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium rounded-md transition-colors shadow-sm cursor-pointer"
              style={{
                backgroundColor: 'var(--primary, #52758E)',
                color: 'var(--primary-foreground, #FFFFFF)',
              }}
            >
              <RefreshCw size={15} />
              <span>Retry</span>
            </button>
            <button
              onClick={() => window.location.reload()}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium rounded-md transition-colors cursor-pointer"
              style={{
                backgroundColor: 'var(--surface-secondary, #ECEFEE)',
                border: '1px solid var(--border, #E1E6E5)',
                color: 'var(--foreground, #171C21)',
              }}
            >
              <span>Reload Page</span>
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}
