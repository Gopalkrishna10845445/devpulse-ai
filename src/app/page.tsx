'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Activity,
  ArrowRight,
  Bot,
  CheckCircle2,
  Code2,
  FileCode2,
  FolderGit2,
  GitBranch,
  GitPullRequest,
  Github,
  Lock,
  Menu,
  MessageSquare,
  Shield,
  Terminal,
  X,
  Zap,
} from 'lucide-react';
import { DevPulseLogo, InlineAlert, Badge } from '@/components/ui/Primitives';

type PreviewTab = 'ast' | 'rag' | 'security' | 'agent';

function LandingPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const authError = searchParams.get('auth_error');
  const legacySection = searchParams.get('section');

  const [activePreview, setActivePreview] = useState<PreviewTab>('ast');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // Preserve backward compatibility if any link points to /?section=...
  useEffect(() => {
    if (legacySection) {
      const repo = searchParams.get('repo');
      const target = repo
        ? `/dashboard?section=${encodeURIComponent(legacySection)}&repo=${encodeURIComponent(repo)}`
        : `/dashboard?section=${encodeURIComponent(legacySection)}`;
      router.replace(target);
    }
  }, [legacySection, router, searchParams]);

  const previewTabs: { id: PreviewTab; label: string; icon: React.ReactNode }[] = [
    { id: 'ast', label: 'AST & Topology', icon: <Code2 size={14} /> },
    { id: 'rag', label: 'Grounded Q&A', icon: <MessageSquare size={14} /> },
    { id: 'security', label: 'Security & Diffs', icon: <Shield size={14} /> },
    { id: 'agent', label: 'Agent Trace', icon: <Bot size={14} /> },
  ];

  return (
    <div className="min-h-screen bg-bg text-text-primary flex flex-col font-sans">
      {/* Top Navigation */}
      <header className="sticky top-0 z-30 bg-surface border-b border-border">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5 flex-shrink-0 whitespace-nowrap">
            <DevPulseLogo size={28} />
            <span className="font-semibold text-body-md tracking-tight text-text-primary">
              DevPulse AI
            </span>
          </Link>

          <nav className="hidden lg:flex items-center gap-6 text-body-sm font-medium text-text-secondary whitespace-nowrap" aria-label="Primary">
            <a href="#capabilities" className="hover:text-text-primary transition-colors">
              Capabilities
            </a>
            <a href="#architecture" className="hover:text-text-primary transition-colors">
              Architecture
            </a>
            <Link href="/repositories" className="hover:text-text-primary transition-colors">
              Repositories
            </Link>
            <Link href="/analytics" className="hover:text-text-primary transition-colors">
              Observability
            </Link>
          </nav>

          <div className="hidden lg:flex items-center gap-3 flex-shrink-0 whitespace-nowrap">
            <Link
              href="/login"
              className="text-body-sm font-medium text-text-secondary hover:text-text-primary px-2.5 py-1.5 transition-colors"
            >
              Sign in
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 h-9 px-4 rounded-md bg-primary text-white hover:bg-primary-hover text-body-sm font-medium transition-colors"
            >
              <span>Open workspace</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          <div className="flex lg:hidden items-center gap-2 flex-shrink-0">
            <Link
              href="/dashboard"
              className="hidden sm:inline-flex items-center gap-1.5 h-8 px-3 rounded-md bg-primary text-white hover:bg-primary-hover text-caption font-medium transition-colors whitespace-nowrap"
            >
              <span>Open workspace</span>
            </Link>
            <button
              type="button"
              onClick={() => setMobileNavOpen((prev) => !prev)}
              className="p-2 rounded-md text-text-secondary hover:text-text-primary hover:bg-surface-alt"
              aria-label={mobileNavOpen ? 'Close navigation' : 'Open navigation'}
              aria-expanded={mobileNavOpen}
            >
              {mobileNavOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {mobileNavOpen && (
          <div className="lg:hidden border-t border-border bg-surface px-4 py-4 space-y-3">
            <div className="flex flex-col space-y-2 text-body-sm font-medium">
              <a
                href="#capabilities"
                onClick={() => setMobileNavOpen(false)}
                className="py-1.5 text-text-secondary hover:text-text-primary"
              >
                Capabilities
              </a>
              <a
                href="#architecture"
                onClick={() => setMobileNavOpen(false)}
                className="py-1.5 text-text-secondary hover:text-text-primary"
              >
                Architecture
              </a>
              <Link
                href="/repositories"
                onClick={() => setMobileNavOpen(false)}
                className="py-1.5 text-text-secondary hover:text-text-primary"
              >
                Repositories
              </Link>
              <Link
                href="/analytics"
                onClick={() => setMobileNavOpen(false)}
                className="py-1.5 text-text-secondary hover:text-text-primary"
              >
                Observability
              </Link>
            </div>
            <div className="pt-3 border-t border-border flex flex-col gap-2">
              <Link
                href="/login"
                className="h-9 px-3 rounded-md border border-border flex items-center justify-center text-body-sm font-medium text-text-primary"
              >
                Sign in with GitHub
              </Link>
              <Link
                href="/dashboard"
                className="h-9 px-3 rounded-md bg-primary text-white flex items-center justify-center gap-1.5 text-body-sm font-medium"
              >
                <span>Open workspace</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        {/* OAuth Error Banner if redirected from /api/auth/callback */}
        {authError && (
          <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-6">
            <InlineAlert
              tone="warning"
              title="GitHub authentication did not complete"
              message={
                authError === 'oauth_denied'
                  ? 'GitHub authorization was canceled. You can retry sign-in or inspect public repositories in the workspace.'
                  : 'OAuth callback failed. Verify GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET configuration or open the workspace directly.'
              }
              action={
                <Link
                  href="/login"
                  className="text-caption font-semibold underline whitespace-nowrap"
                >
                  Retry sign-in
                </Link>
              }
            />
          </div>
        )}

        {/* Hero Section: Asymmetric Split */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <h1 className="type-hero text-text-primary">
                Deterministic intelligence for production repositories
              </h1>

              <p className="text-body-lead text-text-secondary max-w-xl">
                DevPulse AI indexes GitHub repositories into AST symbol graphs, commit-scoped pgvector embeddings, and 6-layer security diagnostics—paired with a bounded developer agent that requires explicit diff approval before any write.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/dashboard"
                  className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-md bg-primary text-white hover:bg-primary-hover text-body-sm font-medium transition-colors"
                >
                  <span>Open live workspace</span>
                  <ArrowRight size={15} />
                </Link>

                <Link
                  href="/login"
                  className="inline-flex items-center justify-center gap-2 h-11 px-4 rounded-md bg-surface border border-border hover:border-border-strong hover:bg-surface-alt text-body-sm font-medium text-text-primary transition-colors"
                >
                  <Github size={15} />
                  <span>Sign in with GitHub</span>
                </Link>
              </div>

              <div className="pt-4 border-t border-border grid grid-cols-1 sm:grid-cols-3 gap-4 text-caption">
                <div>
                  <p className="font-mono font-medium text-text-primary whitespace-nowrap">TS · JS · Py · Go</p>
                  <p className="text-text-muted mt-0.5">AST symbol parsing</p>
                </div>
                <div>
                  <p className="font-mono font-medium text-text-primary whitespace-nowrap">pgvector + BM25</p>
                  <p className="text-text-muted mt-0.5">Cited RAG retrieval</p>
                </div>
                <div>
                  <p className="font-mono font-medium text-text-primary whitespace-nowrap">HMAC-SHA256</p>
                  <p className="text-text-muted mt-0.5">BullMQ webhook queue</p>
                </div>
              </div>
            </div>

            {/* Interactive Product Interface Preview */}
            <div className="lg:col-span-6">
              <div className="rounded-xl bg-surface border border-border-strong shadow-dropdown overflow-hidden">
                {/* Preview Window Chrome */}
                <div className="px-4 py-2.5 bg-surface-alt border-b border-border flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <GitBranch size={13} className="text-primary flex-shrink-0" aria-hidden="true" />
                    <span className="font-mono text-caption text-text-primary truncate">
                      Gopalkrishna10845445/devpulse-ai
                    </span>
                    <span className="font-mono text-[11px] text-text-muted hidden sm:inline">
                      :main
                    </span>
                  </div>
                  <span className="text-[11px] font-mono text-text-muted">Preview</span>
                </div>

                {/* Interactive Tab Switcher */}
                <div
                  role="tablist"
                  aria-label="Product capability previews"
                  className="px-3 pt-2 border-b border-border grid grid-cols-2 sm:flex sm:items-center gap-1 bg-surface"
                >
                  {previewTabs.map((tab) => {
                    const active = activePreview === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        id={`preview-tab-${tab.id}`}
                        aria-selected={active}
                        aria-controls={`preview-panel-${tab.id}`}
                        onClick={() => setActivePreview(tab.id)}
                        className={`inline-flex items-center justify-center sm:justify-start gap-1.5 px-2.5 py-2 text-caption font-medium border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                          active
                            ? 'border-primary text-primary'
                            : 'border-transparent text-text-muted hover:text-text-primary'
                        }`}
                      >
                        {tab.icon}
                        <span>{tab.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Preview Body */}
                <div
                  role="tabpanel"
                  id={`preview-panel-${activePreview}`}
                  aria-labelledby={`preview-tab-${activePreview}`}
                  className="p-5 min-h-[296px] flex flex-col justify-between bg-surface"
                >
                  {activePreview === 'ast' && (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-heading-sm text-text-primary">
                          Module &amp; Cycle Topology
                        </span>
                        <Badge tone="success">0 circular cycles</Badge>
                      </div>
                      <div className="space-y-2 font-mono text-caption">
                        {[
                          { path: 'src/lib/intelligence/codebaseAnalyzer.ts', role: 'service', symbols: '14 symbols' },
                          { path: 'src/lib/engineering/engineeringEngine.ts', role: 'service', symbols: '11 symbols' },
                          { path: 'src/lib/security/securityEngine.ts', role: 'service', symbols: '9 symbols' },
                          { path: 'src/lib/agent/agentEngine.ts', role: 'orchestrator', symbols: '8 symbols' },
                        ].map((row) => (
                          <div
                            key={row.path}
                            className="p-2.5 rounded-md bg-surface-alt border border-border flex items-center justify-between gap-2"
                          >
                            <span className="text-text-primary truncate">{row.path}</span>
                            <span className="text-[11px] text-text-muted flex-shrink-0">{row.symbols}</span>
                          </div>
                        ))}
                      </div>
                      <p className="text-caption text-text-muted">
                        Tarjan SCC detects import cycles and computes coupling fan-in/fan-out deterministically.
                      </p>
                    </div>
                  )}

                  {activePreview === 'rag' && (
                    <div className="space-y-4">
                      <div className="p-3 rounded-md bg-surface-alt border border-border text-body-sm text-text-primary">
                        &ldquo;How are GitHub webhook deliveries verified against replay attacks?&rdquo;
                      </div>
                      <div className="space-y-2.5">
                        <div className="flex items-center gap-2">
                          <Badge tone="success">GROUNDED</Badge>
                          <span className="text-caption text-text-muted">Verified against indexed tree</span>
                        </div>
                        <p className="text-body-sm text-text-secondary leading-relaxed">
                          Incoming payloads are validated with constant-time HMAC-SHA256 verification and deduplicated by <code className="font-mono text-text-primary">X-GitHub-Delivery</code> GUID before queuing.
                        </p>
                        <div className="flex flex-wrap gap-2 pt-1">
                          <span className="inline-flex items-center gap-1 px-2 py-1 rounded bg-surface-alt border border-border text-[11px] font-mono text-primary-ink">
                            <FileCode2 size={12} />
                            src/lib/webhook/signatureVerifier.ts:18-44
                          </span>
                          <span className="inline-flex items-center gap-1 px-2 py-1 rounded bg-surface-alt border border-border text-[11px] font-mono text-primary-ink">
                            <FileCode2 size={12} />
                            src/lib/webhook/eventParser.ts:27-61
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  {activePreview === 'security' && (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-heading-sm text-text-primary">
                          SHA-256 Verified Patch Gate
                        </span>
                        <Badge tone="warning">Approval required</Badge>
                      </div>
                      <div className="rounded-md border border-border bg-surface-alt p-3 font-mono text-[11px] space-y-1 overflow-x-auto">
                        <div className="text-text-muted">--- a/src/app/api/auth/callback/route.ts</div>
                        <div className="text-text-muted">+++ b/src/app/api/auth/callback/route.ts</div>
                        <div className="text-danger-text bg-danger-soft px-1">- const fallbackSecret = &quot;dev_secret&quot;;</div>
                        <div className="text-success-text bg-success-soft px-1">+ const secret = process.env.SESSION_SECRET;</div>
                      </div>
                      <p className="text-caption text-text-muted">
                        Secrets are masked in logs and prompts; patches invalidate automatically if the base commit advances.
                      </p>
                    </div>
                  )}

                  {activePreview === 'agent' && (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-heading-sm text-text-primary">
                          Bounded ReAct Trace
                        </span>
                        <Badge tone="primary">Read-only default</Badge>
                      </div>
                      <div className="space-y-2.5 text-caption border-l border-border pl-3.5">
                        <div>
                          <p className="font-semibold text-text-primary">1. Intent classification</p>
                          <p className="text-text-muted">Routed to SECURITY mode · 8-step safety cap</p>
                        </div>
                        <div>
                          <p className="font-semibold text-text-primary">2. Deterministic AST &amp; rule scan</p>
                          <p className="text-text-muted">Executed 6 scanners with zero untrusted shell execution</p>
                        </div>
                        <div>
                          <p className="font-semibold text-text-primary">3. Evidence compilation</p>
                          <p className="text-text-muted">Separated FACT, INFERENCE, and RECOMMENDATION blocks</p>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="pt-4 mt-4 border-t border-border flex items-center justify-between">
                    <span className="text-[11px] font-mono text-text-muted">
                      Live endpoint parity · Zero synthetic metrics
                    </span>
                    <Link
                      href="/dashboard"
                      className="text-caption font-medium text-primary hover:underline inline-flex items-center gap-1"
                    >
                      <span>Try in workspace</span>
                      <ArrowRight size={12} />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Capabilities Section */}
        <section id="capabilities" className="border-t border-border bg-surface py-16">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
            <div className="max-w-2xl space-y-2.5">
              <h2 className="text-heading-section text-text-primary">
                Built around verifiable code evidence
              </h2>
              <p className="text-body-lead text-text-secondary">
                Every metric, architectural map, and security recommendation maps back to parsed files, line coordinates, or live API payloads.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-6 rounded-lg bg-bg border border-border space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <Code2 size={18} className="text-primary" aria-hidden="true" />
                    <h3 className="text-heading-md text-text-primary">
                      Codebase Intelligence &amp; Engineering Health
                    </h3>
                  </div>
                  <Link href="/dashboard?section=codebase" className="text-caption font-medium text-primary hover:underline">
                    Explore
                  </Link>
                </div>
                <p className="text-body-sm text-text-secondary leading-relaxed">
                  Ingests up to 2,000 files per repository, extracts exported symbols and relative imports across TypeScript, JavaScript, Python, and Go, runs Tarjan circular-dependency detection, and identifies god-file hotspots.
                </p>
              </div>

              <div className="p-6 rounded-lg bg-bg border border-border space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <MessageSquare size={18} className="text-primary" aria-hidden="true" />
                    <h3 className="text-heading-md text-text-primary">
                      Commit-Scoped Hybrid RAG Q&amp;A
                    </h3>
                  </div>
                  <Link href="/dashboard?section=qa" className="text-caption font-medium text-primary hover:underline">
                    Explore
                  </Link>
                </div>
                <p className="text-body-sm text-text-secondary leading-relaxed">
                  Combines PostgreSQL <code className="font-mono text-text-primary">pgvector</code> similarity search with BM25 lexical scoring, isolates cache keys by <code className="font-mono text-text-primary">repository@commitSha</code>, and rejects ungrounded answers.
                </p>
              </div>

              <div className="p-6 rounded-lg bg-bg border border-border space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <Shield size={18} className="text-primary" aria-hidden="true" />
                    <h3 className="text-heading-md text-text-primary">
                      6-Layer Security &amp; PR Blast Radius
                    </h3>
                  </div>
                  <Link href="/dashboard?section=security" className="text-caption font-medium text-primary hover:underline">
                    Explore
                  </Link>
                </div>
                <p className="text-body-sm text-text-secondary leading-relaxed">
                  Scans for high-entropy secrets, sensitive config files, dangerous code patterns, unprotected routes, and dependency advisories. Pull Request reviews map modified symbols to downstream dependents and test gaps.
                </p>
              </div>

              <div className="p-6 rounded-lg bg-bg border border-border space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <Zap size={18} className="text-primary" aria-hidden="true" />
                    <h3 className="text-heading-md text-text-primary">
                      Webhooks, BullMQ &amp; Human-Gated Agent
                    </h3>
                  </div>
                  <Link href="/dashboard?section=events" className="text-caption font-medium text-primary hover:underline">
                    Explore
                  </Link>
                </div>
                <p className="text-body-sm text-text-secondary leading-relaxed">
                  Processes GitHub push and pull-request webhooks with constant-time HMAC-SHA256 verification and replay deduplication. The 7-mode ReAct agent enforces read-only defaults and SHA-256 patch confirmation.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Architecture & Credibility Section */}
        <section id="architecture" className="border-t border-border py-16">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="space-y-2.5 max-w-2xl">
                <h2 className="text-heading-section text-text-primary">
                  Production engineering architecture
                </h2>
                <p className="text-body-lead text-text-secondary">
                  Designed to remain useful even when external LLM keys or GitHub rate limits fluctuate, with deterministic fallbacks and strict RBAC isolation.
                </p>
              </div>
              <Link
                href="/analytics"
                className="inline-flex items-center gap-1.5 text-body-sm font-medium text-primary-ink hover:underline"
              >
                <Activity size={15} />
                <span>Inspect live observability</span>
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                {
                  icon: <FolderGit2 size={16} className="text-primary" />,
                  title: 'GitHub OAuth & RBAC',
                  detail: 'HTTP-only session cookies, CSRF state checks, and repository access enforcement.',
                },
                {
                  icon: <Lock size={16} className="text-semantic-green" />,
                  title: 'Prompt & Secret Defense',
                  detail: 'Untrusted repository files fenced in XML blocks; API keys masked at source.',
                },
                {
                  icon: <GitPullRequest size={16} className="text-primary" />,
                  title: 'Patch Hash Integrity',
                  detail: 'Unified diffs verified against expected SHA-256 and base commit before apply.',
                },
                {
                  icon: <Terminal size={16} className="text-text-primary" />,
                  title: 'PostgreSQL + Redis',
                  detail: 'Persistent reports, pgvector embeddings, and BullMQ asynchronous job dispatch.',
                },
              ].map((card) => (
                <div key={card.title} className="p-4 rounded-lg bg-surface border border-border space-y-2">
                  <div className="flex items-center gap-2">
                    {card.icon}
                    <h3 className="text-heading-sm text-text-primary">{card.title}</h3>
                  </div>
                  <p className="text-caption text-text-secondary leading-relaxed">{card.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-surface py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-caption text-text-muted">
          <div className="flex items-center gap-2.5">
            <DevPulseLogo size={20} />
            <span className="font-medium text-text-primary">DevPulse AI</span>
            <span>·</span>
            <span>Repository Observability &amp; Engineering Intelligence</span>
          </div>

          <div className="flex flex-wrap items-center gap-5">
            <Link href="/dashboard" className="hover:text-text-primary transition-colors">
              Dashboard
            </Link>
            <Link href="/repositories" className="hover:text-text-primary transition-colors">
              Repositories
            </Link>
            <Link href="/analytics" className="hover:text-text-primary transition-colors">
              Analytics
            </Link>
            <Link href="/settings" className="hover:text-text-primary transition-colors">
              Settings
            </Link>
            <a
              href="https://github.com/Gopalkrishna10845445/devpulse-ai"
              target="_blank"
              rel="noreferrer"
              className="hover:text-text-primary transition-colors"
            >
              GitHub
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function Home() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-bg flex items-center justify-center text-body-sm text-text-muted">
          Loading DevPulse AI...
        </div>
      }
    >
      <LandingPageContent />
    </Suspense>
  );
}
