'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { NavSection } from './Sidebar';
import {
  Activity,
  Bell,
  Bot,
  Check,
  CheckCircle2,
  ChevronDown,
  FolderGit2,
  GitBranch,
  Github,
  Loader2,
  Lock,
  LogOut,
  Menu,
  RefreshCw,
  Search,
  Settings,
  Shield,
} from 'lucide-react';
import { useSession } from '@/lib/auth/useSession';

interface TopBarProps {
  activeSection: NavSection;
  currentRepo?: string;
  onSelectRepo?: (repo: string) => void;
  onNavigateSection?: (section: NavSection) => void;
  onOpenMobileMenu: () => void;
  onOpenSearch: () => void;
  onRefresh?: () => void;
  isRefreshing?: boolean;
}

const sectionTitles: Record<string, string> = {
  overview: 'Overview',
  repositories: 'Repositories',
  analytics: 'Observability',
  agent: 'DevPilot Agent',
  codebase: 'Codebase AST',
  ingestion: 'Repository Ingestion',
  intelligence: 'Codebase AST',
  qa: 'Codebase Q&A',
  rag: 'Codebase Q&A',
  engineering: 'Engineering Health',
  security: 'Security Audit',
  pullrequests: 'Pull Requests',
  events: 'Webhooks & Jobs',
  settings: 'Settings',
};

const KNOWN_REPOSITORIES = [
  'Gopalkrishna10845445/devpulse-ai',
  'facebook/react',
  'vercel/next.js',
  'tailwindlabs/tailwindcss',
  'microsoft/TypeScript',
];

interface LiveSignal {
  id: string;
  title: string;
  detail: string;
  timestamp: string;
  tone: 'ok' | 'warn' | 'info';
}

interface HealthSummary {
  environment: string;
  githubMode: string;
  aiProvider: string;
  databaseMode: string;
  redisMode: string;
  activeJobs: number;
}

export const TopBar: React.FC<TopBarProps> = ({
  activeSection,
  currentRepo = 'Gopalkrishna10845445/devpulse-ai',
  onSelectRepo,
  onNavigateSection,
  onOpenMobileMenu,
  onOpenSearch,
  onRefresh,
  isRefreshing = false,
}) => {
  const { user, authenticated, loading: sessionLoading, logout } = useSession();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isRepoSwitcherOpen, setIsRepoSwitcherOpen] = useState(false);
  const [avatarError, setAvatarError] = useState(false);

  const [customRepoInput, setCustomRepoInput] = useState('');
  const [userRepos, setUserRepos] = useState<
    Array<{ name: string; fullName: string; isPrivate: boolean; stars: number; language?: string }>
  >([]);
  const [isLoadingRepos, setIsLoadingRepos] = useState(false);
  const [repoFetchError, setRepoFetchError] = useState<string | null>(null);

  const [signals, setSignals] = useState<LiveSignal[]>([]);
  const [signalsLoading, setSignalsLoading] = useState(false);
  const [acknowledgedSignals, setAcknowledgedSignals] = useState(false);
  const [healthSummary, setHealthSummary] = useState<HealthSummary | null>(null);

  const profileRef = useRef<HTMLDivElement>(null);
  const notificationsRef = useRef<HTMLDivElement>(null);
  const repoSwitcherRef = useRef<HTMLDivElement>(null);

  const fetchLiveSignals = useCallback(async () => {
    setSignalsLoading(true);
    try {
      const [healthRes, eventsRes] = await Promise.all([
        fetch('/api/health').catch(() => null),
        fetch('/api/github/webhook/events').catch(() => null),
      ]);

      const nextSignals: LiveSignal[] = [];

      if (healthRes && healthRes.ok) {
        const h = await healthRes.json();
        const deps = h?.dependencies || {};
        setHealthSummary({
          environment: h.environment || 'development',
          githubMode: deps.githubApi?.mode || 'unauthenticated',
          aiProvider: deps.aiEngine?.provider || 'deterministic-fallback',
          databaseMode: deps.database?.mode || 'in-memory-fallback',
          redisMode: deps.redis?.mode || 'in-memory-fallback',
          activeJobs: deps.jobManager?.activeJobs ?? 0,
        });

        nextSignals.push({
          id: 'sig-github',
          title: deps.githubApi?.configured ? 'GitHub API Authenticated' : 'GitHub Public Quota Mode',
          detail: deps.githubApi?.mode || '60 req/hr public rate limit',
          timestamp: 'Live',
          tone: deps.githubApi?.configured ? 'ok' : 'info',
        });

        nextSignals.push({
          id: 'sig-ai',
          title: `Analysis Engine: ${deps.aiEngine?.provider || 'deterministic-fallback'}`,
          detail: deps.aiEngine?.configured
            ? 'LLM synthesis active with citation validation.'
            : 'Deterministic AST & heuristic baseline active.',
          timestamp: 'Live',
          tone: 'ok',
        });

        nextSignals.push({
          id: 'sig-webhooks',
          title: deps.webhooks?.configured ? 'Webhook Signature Enforced' : 'Webhook Secret Unconfigured',
          detail: `${deps.jobManager?.activeJobs ?? 0} queued · ${deps.jobManager?.totalCompletedJobs ?? 0} completed jobs`,
          timestamp: 'Live',
          tone: deps.webhooks?.configured ? 'ok' : 'warn',
        });
      }

      if (eventsRes && eventsRes.ok) {
        const ev = await eventsRes.json();
        const jobs = Array.isArray(ev?.jobs) ? ev.jobs.slice(0, 3) : [];
        jobs.forEach((j: any) => {
          nextSignals.push({
            id: `job-${j.id}`,
            title: `${j.eventType}: ${j.repositoryId}`,
            detail: `Status ${j.status}${j.targetSha ? ` · ${String(j.targetSha).slice(0, 7)}` : ''}`,
            timestamp: j.createdAt ? new Date(j.createdAt).toLocaleTimeString() : 'Recent',
            tone: j.status === 'failed' ? 'warn' : 'ok',
          });
        });
      }

      setSignals(nextSignals);
    } finally {
      setSignalsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLiveSignals();
  }, [fetchLiveSignals]);

  const fetchRepositories = useCallback(async () => {
    const login = user?.githubLogin;
    if (!login || login === 'devpilot-developer') {
      setUserRepos([]);
      setRepoFetchError(null);
      return;
    }

    setIsLoadingRepos(true);
    setRepoFetchError(null);
    try {
      const res = await fetch(`/api/repository/list?username=${encodeURIComponent(login)}`);
      if (res.ok) {
        const data = await res.json();
        setUserRepos(Array.isArray(data.repos) ? data.repos : []);
      } else {
        const errData = await res.json().catch(() => ({}));
        setRepoFetchError(errData.error || 'Could not load repositories from GitHub.');
      }
    } catch (err: any) {
      setRepoFetchError(err?.message || 'Network error loading repositories.');
    } finally {
      setIsLoadingRepos(false);
    }
  }, [user?.githubLogin]);

  useEffect(() => {
    if (isRepoSwitcherOpen) {
      fetchRepositories();
    }
  }, [isRepoSwitcherOpen, fetchRepositories]);

  const closeAllMenus = useCallback(() => {
    setIsProfileOpen(false);
    setIsNotificationsOpen(false);
    setIsRepoSwitcherOpen(false);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeAllMenus();
    };
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (profileRef.current && !profileRef.current.contains(target)) setIsProfileOpen(false);
      if (notificationsRef.current && !notificationsRef.current.contains(target)) setIsNotificationsOpen(false);
      if (repoSwitcherRef.current && !repoSwitcherRef.current.contains(target)) setIsRepoSwitcherOpen(false);
    };

    document.addEventListener('keydown', handleKeyDown, true);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('keydown', handleKeyDown, true);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [closeAllMenus]);

  const handleSelectRepository = (repo: string) => {
    if (onSelectRepo && repo.trim()) {
      onSelectRepo(repo.trim());
      setIsRepoSwitcherOpen(false);
      setCustomRepoInput('');
    }
  };

  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      const ok = await logout();
      if (ok) setIsProfileOpen(false);
    } finally {
      setIsLoggingOut(false);
    }
  };

  const unreadSignalCount = acknowledgedSignals
    ? 0
    : signals.filter((s) => s.tone === 'warn').length;

  return (
    <header className="h-topbar-h fixed top-0 right-0 left-0 lg:left-sidebar-w z-30 bg-surface border-b border-border px-4 sm:px-6 flex items-center justify-between gap-3">
      {/* Left: Mobile Menu + Breadcrumb */}
      <div className="flex items-center gap-2.5 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 -ml-1 rounded-md text-text-secondary hover:text-text-primary hover:bg-surface-alt transition-colors"
          aria-label="Open navigation menu"
        >
          <Menu size={18} />
        </button>

        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-body-sm min-w-0">
          <Link href="/" className="font-medium text-text-muted hover:text-text-primary transition-colors hidden lg:inline whitespace-nowrap flex-shrink-0">
            DevPulse AI
          </Link>
          <span className="text-border-strong hidden lg:inline flex-shrink-0" aria-hidden="true">/</span>
          <h1 className="font-semibold text-text-primary truncate whitespace-nowrap">
            {sectionTitles[activeSection] || 'Workspace'}
          </h1>
        </nav>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
        {/* Repository Quick-Switcher (compact icon on < sm, full slug pill on sm+) */}
        <div className="relative" ref={repoSwitcherRef}>
          <button
            type="button"
            onClick={() => {
              setIsRepoSwitcherOpen((prev) => !prev);
              setIsProfileOpen(false);
              setIsNotificationsOpen(false);
            }}
            className="flex items-center gap-1.5 h-8 px-2 sm:px-2.5 rounded-md bg-surface-alt border border-border text-caption font-mono sm:max-w-[200px] md:max-w-[240px] hover:border-border-strong transition-colors cursor-pointer"
            aria-label="Switch active repository"
            aria-expanded={isRepoSwitcherOpen}
          >
            <GitBranch size={13} className="text-primary flex-shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline text-text-primary truncate font-medium">{currentRepo}</span>
            <ChevronDown size={12} className="text-text-muted flex-shrink-0 hidden sm:inline" aria-hidden="true" />
          </button>

          {isRepoSwitcherOpen && (
            <div className="popover-enter absolute right-0 mt-2 w-72 sm:w-80 rounded-lg bg-surface border border-border-strong shadow-dropdown z-50 p-3 space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-border">
                <span className="text-label font-medium text-text-secondary">
                  Target repository
                </span>
                <Link
                  href={`/repositories?repo=${encodeURIComponent(currentRepo)}`}
                  onClick={() => setIsRepoSwitcherOpen(false)}
                  className="text-[11px] font-medium text-primary hover:underline"
                >
                  Manage all
                </Link>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (customRepoInput.trim()) {
                    handleSelectRepository(customRepoInput.trim());
                  }
                }}
                className="flex items-center gap-1.5"
              >
                <input
                  type="text"
                  placeholder="owner/repo"
                  aria-label="Repository owner and name"
                  value={customRepoInput}
                  onChange={(e) => setCustomRepoInput(e.target.value)}
                  className="flex-1 h-8 px-2.5 text-caption font-mono bg-surface-alt border border-border rounded-md text-text-primary placeholder:text-text-muted focus:border-primary"
                />
                <button
                  type="submit"
                  disabled={!customRepoInput.trim()}
                  className="h-8 px-3 text-caption font-medium rounded-md bg-primary text-white hover:bg-primary-hover disabled:opacity-45 transition-colors"
                >
                  Load
                </button>
              </form>

              <div className="space-y-1 max-h-64 overflow-y-auto thin-scrollbar">
                {isLoadingRepos && (
                  <div className="py-3 flex items-center justify-center gap-2 text-caption text-text-muted">
                    <Loader2 size={13} className="animate-spin" />
                    <span>Loading GitHub repositories...</span>
                  </div>
                )}

                {repoFetchError && (
                  <p className="p-2 rounded bg-danger-soft border border-danger-border text-[11px] text-danger-text">
                    {repoFetchError}
                  </p>
                )}

                {userRepos.length > 0 && (
                  <div className="space-y-1 pb-2">
                    <p className="text-[11px] font-medium text-text-muted px-1">
                      @{user?.githubLogin} repositories
                    </p>
                    {userRepos.map((repo) => {
                      const isSelected = repo.fullName === currentRepo;
                      return (
                        <button
                          key={repo.fullName}
                          type="button"
                          onClick={() => handleSelectRepository(repo.fullName)}
                          className={`w-full text-left px-2.5 py-1.5 rounded-md flex items-center justify-between gap-2 text-caption font-mono transition-colors ${
                            isSelected
                              ? 'bg-primary-soft text-primary-ink font-medium border border-primary-border'
                              : 'text-text-secondary hover:bg-surface-alt hover:text-text-primary'
                          }`}
                        >
                          <span className="flex items-center gap-2 truncate">
                            <FolderGit2 size={13} className={isSelected ? 'text-primary-ink' : 'text-text-muted'} />
                            <span className="truncate">{repo.name}</span>
                            {repo.isPrivate && <Lock size={10} className="text-text-muted flex-shrink-0" />}
                          </span>
                          {isSelected && <Check size={13} className="text-primary-ink flex-shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                )}

                <div className="space-y-1 pt-1">
                  <p className="text-[11px] font-medium text-text-muted px-1">Quick targets</p>
                  {KNOWN_REPOSITORIES.map((repo) => {
                    const isSelected = repo === currentRepo;
                    return (
                      <button
                        key={repo}
                        type="button"
                        onClick={() => handleSelectRepository(repo)}
                        className={`w-full text-left px-2.5 py-1.5 rounded-md flex items-center justify-between gap-2 text-caption font-mono transition-colors ${
                          isSelected
                            ? 'bg-primary-soft text-primary-ink font-medium border border-primary-border'
                            : 'text-text-secondary hover:bg-surface-alt hover:text-text-primary'
                        }`}
                      >
                        <span className="flex items-center gap-2 truncate">
                          <FolderGit2 size={13} className={isSelected ? 'text-primary-ink' : 'text-text-muted'} />
                          <span className="truncate">{repo}</span>
                        </span>
                        {isSelected && <Check size={13} className="text-primary-ink flex-shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Command Search Trigger */}
        <button
          type="button"
          onClick={onOpenSearch}
          className="flex items-center gap-2 h-8 px-2.5 rounded-md border border-border bg-surface text-caption text-text-muted hover:text-text-primary hover:border-border-strong transition-colors"
          aria-label="Open command search (Ctrl+K)"
        >
          <Search size={14} aria-hidden="true" />
          <span className="hidden md:inline">Search</span>
          <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded bg-surface-alt border border-border text-mono-meta font-mono text-text-muted">
            ⌘K
          </kbd>
        </button>

        {/* Refresh Telemetry */}
        {onRefresh && (
          <button
            type="button"
            onClick={() => {
              onRefresh();
              fetchLiveSignals();
            }}
            disabled={isRefreshing}
            className="h-8 w-8 inline-flex items-center justify-center rounded-md border border-border text-text-secondary hover:text-text-primary hover:bg-surface-alt transition-colors"
            title="Refresh telemetry"
            aria-label="Refresh telemetry"
          >
            <RefreshCw size={14} className={isRefreshing ? 'animate-spin' : ''} />
          </button>
        )}

        {/* Live System Signals Dropdown */}
        <div className="relative" ref={notificationsRef}>
          <button
            type="button"
            onClick={() => {
              const next = !isNotificationsOpen;
              setIsNotificationsOpen(next);
              setIsProfileOpen(false);
              setIsRepoSwitcherOpen(false);
              if (next) fetchLiveSignals();
            }}
            className="relative h-8 w-8 inline-flex items-center justify-center rounded-md border border-border text-text-secondary hover:text-text-primary hover:bg-surface-alt transition-colors"
            aria-label="System signals and notifications"
            aria-expanded={isNotificationsOpen}
          >
            <Bell size={14} />
            {unreadSignalCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-semantic-amber" />
            )}
          </button>

          {isNotificationsOpen && (
            <div className="popover-enter absolute right-0 mt-2 w-80 sm:w-96 rounded-lg bg-surface border border-border-strong shadow-dropdown z-50 p-4 space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-border">
                <div className="flex items-center gap-2">
                  <Activity size={14} className="text-primary" aria-hidden="true" />
                  <span className="text-body-sm font-semibold text-text-primary">System signals</span>
                </div>
                <div className="flex items-center gap-2">
                  {unreadSignalCount > 0 && (
                    <button
                      type="button"
                      onClick={() => setAcknowledgedSignals(true)}
                      className="text-[11px] font-medium text-primary hover:underline"
                    >
                      Acknowledge
                    </button>
                  )}
                  <Link
                    href="/analytics"
                    onClick={() => setIsNotificationsOpen(false)}
                    className="text-[11px] text-text-muted hover:text-text-primary"
                  >
                    Observability
                  </Link>
                </div>
              </div>

              {signalsLoading && signals.length === 0 ? (
                <div className="py-6 flex items-center justify-center gap-2 text-caption text-text-muted">
                  <Loader2 size={14} className="animate-spin" />
                  <span>Querying runtime health...</span>
                </div>
              ) : signals.length === 0 ? (
                <div className="py-6 text-center text-caption text-text-muted space-y-1">
                  <CheckCircle2 size={20} className="mx-auto text-semantic-green" />
                  <p className="font-medium text-text-primary">No active alerts</p>
                  <p>Runtime probes and webhook queues are quiet.</p>
                </div>
              ) : (
                <div className="space-y-2 max-h-72 overflow-y-auto thin-scrollbar">
                  {signals.map((s) => (
                    <div
                      key={s.id}
                      className="p-2.5 rounded-md bg-surface-alt border border-border space-y-0.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-caption font-medium text-text-primary flex items-center gap-1.5 truncate">
                          <span
                            className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${
                              s.tone === 'warn'
                                ? 'bg-semantic-amber'
                                : s.tone === 'info'
                                ? 'bg-primary'
                                : 'bg-semantic-green'
                            }`}
                          />
                          <span className="truncate">{s.title}</span>
                        </span>
                        <span className="text-mono-meta font-mono text-text-muted flex-shrink-0">
                          {s.timestamp}
                        </span>
                      </div>
                      <p className="text-caption text-text-secondary pl-3 leading-snug">{s.detail}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* User Profile & Session Menu */}
        <div className="relative" ref={profileRef}>
          {sessionLoading ? (
            <div className="w-8 h-8 rounded-full bg-surface-alt animate-pulse border border-border" />
          ) : !authenticated || !user ? (
            <Link
              href="/login"
              aria-label="Sign in with GitHub"
              className="inline-flex items-center justify-center gap-1.5 h-8 px-2.5 sm:px-3 rounded-md bg-primary text-white hover:bg-primary-hover text-caption font-medium transition-colors whitespace-nowrap"
            >
              <Github size={13} aria-hidden="true" />
              <span className="hidden sm:inline">Sign in</span>
            </Link>
          ) : (
            <>
              <button
                type="button"
                onClick={() => {
                  setIsProfileOpen((prev) => !prev);
                  setIsNotificationsOpen(false);
                  setIsRepoSwitcherOpen(false);
                }}
                className="flex items-center gap-1.5 h-8 pl-1 pr-2 rounded-full border border-border hover:border-border-strong bg-surface transition-colors cursor-pointer"
                aria-label="Account menu"
                aria-haspopup="true"
                aria-expanded={isProfileOpen}
              >
                <div className="w-6 h-6 rounded-full overflow-hidden flex-shrink-0 bg-surface-alt flex items-center justify-center">
                  {!avatarError && user.avatarUrl ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={user.avatarUrl}
                      alt={user.displayName || user.githubLogin || 'User'}
                      onError={() => setAvatarError(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-[11px] font-mono font-semibold text-text-primary">
                      {((user.displayName || user.githubLogin || 'U').trim()[0] || 'U').toUpperCase()}
                    </span>
                  )}
                </div>
                <ChevronDown size={12} className="text-text-muted hidden sm:block" />
              </button>

              {isProfileOpen && (
                <div className="popover-enter absolute right-0 mt-2 w-72 rounded-lg bg-surface border border-border-strong shadow-dropdown z-50 p-4 space-y-3">
                  <div className="flex items-center gap-3 pb-3 border-b border-border">
                    <div className="w-9 h-9 rounded-full bg-surface-alt border border-border flex items-center justify-center flex-shrink-0 overflow-hidden">
                      {!avatarError && user.avatarUrl ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={user.avatarUrl}
                          alt={user.displayName || user.githubLogin || 'User'}
                          onError={() => setAvatarError(true)}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-body-sm font-mono font-semibold text-text-primary">
                          {((user.displayName || user.githubLogin || 'U').trim()[0] || 'U').toUpperCase()}
                        </span>
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-body-sm font-semibold text-text-primary truncate">
                        {user.displayName || user.githubLogin}
                      </p>
                      <p className="text-caption font-mono text-text-muted truncate">
                        @{user.githubLogin}
                      </p>
                    </div>
                  </div>

                  {/* Live Environment Telemetry */}
                  <div className="space-y-1.5 bg-surface-alt p-2.5 rounded-md border border-border text-[11px] font-mono text-text-secondary">
                    <div className="flex items-center justify-between">
                      <span className="text-text-muted">Environment</span>
                      <span className="text-text-primary font-medium capitalize">
                        {healthSummary?.environment || 'local'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-text-muted">Role</span>
                      <span className="text-text-primary font-medium">{user.role || 'MEMBER'}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-text-muted">Store</span>
                      <span className="text-text-primary font-medium truncate max-w-[140px]">
                        {healthSummary?.databaseMode || 'detecting'}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <Link
                      href="/settings"
                      onClick={() => setIsProfileOpen(false)}
                      className="w-full px-2.5 py-2 rounded-md text-body-sm text-text-secondary hover:text-text-primary hover:bg-surface-alt transition-colors flex items-center gap-2.5"
                    >
                      <Settings size={14} className="text-text-muted" />
                      <span>Settings &amp; Integrations</span>
                    </Link>

                    <Link
                      href={`/repositories?repo=${encodeURIComponent(currentRepo)}`}
                      onClick={() => setIsProfileOpen(false)}
                      className="w-full px-2.5 py-2 rounded-md text-body-sm text-text-secondary hover:text-text-primary hover:bg-surface-alt transition-colors flex items-center gap-2.5"
                    >
                      <FolderGit2 size={14} className="text-text-muted" />
                      <span>Repository Directory</span>
                    </Link>

                    {onNavigateSection && (
                      <button
                        type="button"
                        onClick={() => {
                          onNavigateSection('agent');
                          setIsProfileOpen(false);
                        }}
                        className="w-full text-left px-2.5 py-2 rounded-md text-body-sm text-text-secondary hover:text-text-primary hover:bg-surface-alt transition-colors flex items-center gap-2.5"
                      >
                        <Bot size={14} className="text-text-muted" />
                        <span>DevPilot Agent</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={handleLogout}
                      disabled={isLoggingOut}
                      className="w-full text-left px-2.5 py-2 rounded-md text-body-sm text-danger-text hover:bg-danger-soft transition-colors flex items-center gap-2.5 disabled:opacity-50"
                      aria-label="Sign out"
                    >
                      <LogOut size={14} />
                      <span>{isLoggingOut ? 'Signing out...' : 'Sign out'}</span>
                    </button>
                  </div>

                  <div className="pt-2 border-t border-border flex items-center justify-between text-[11px] font-mono text-text-muted">
                    <span className="flex items-center gap-1.5">
                      <Shield size={11} className="text-semantic-green" />
                      Session active
                    </span>
                    <Link
                      href="/login"
                      onClick={() => setIsProfileOpen(false)}
                      className="hover:text-text-primary"
                    >
                      Auth status
                    </Link>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </header>
  );
};
