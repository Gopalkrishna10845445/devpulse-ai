'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import {
  Activity,
  BarChart3,
  Bot,
  Code2,
  FolderGit2,
  GitBranch,
  GitPullRequest,
  Github,
  LayoutDashboard,
  MessageSquare,
  Settings,
  Shield,
  X,
  Zap,
} from 'lucide-react';
import { useSession } from '@/lib/auth/useSession';
import { DevPulseLogo } from './ui/Primitives';

export type NavSection =
  | 'overview'
  | 'repositories'
  | 'analytics'
  | 'agent'
  | 'codebase'
  | 'qa'
  | 'engineering'
  | 'security'
  | 'pullrequests'
  | 'events'
  | 'settings'
  | 'ingestion'
  | 'intelligence'
  | 'rag'
  | 'github'
  | 'skills'
  | 'aireview'
  | 'activity'
  | 'insights';

interface NavItem {
  id: NavSection;
  label: string;
  icon: React.ReactNode;
  href?: string;
  tag?: string;
}

interface SidebarProps {
  activeSection: NavSection;
  onSelectSection?: (section: NavSection) => void;
  currentRepo?: string;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
}

const workspaceItems: NavItem[] = [
  { id: 'overview', label: 'Overview', icon: <LayoutDashboard size={16} strokeWidth={1.75} />, href: '/dashboard' },
  { id: 'repositories', label: 'Repositories', icon: <FolderGit2 size={16} strokeWidth={1.75} />, href: '/repositories' },
  { id: 'analytics', label: 'Observability', icon: <Activity size={16} strokeWidth={1.75} />, href: '/analytics' },
];

const intelligenceItems: NavItem[] = [
  { id: 'agent', label: 'DevPilot Agent', icon: <Bot size={16} strokeWidth={1.75} />, tag: 'ReAct' },
  { id: 'codebase', label: 'Codebase AST', icon: <Code2 size={16} strokeWidth={1.75} /> },
  { id: 'qa', label: 'Codebase Q&A', icon: <MessageSquare size={16} strokeWidth={1.75} /> },
  { id: 'engineering', label: 'Engineering', icon: <BarChart3 size={16} strokeWidth={1.75} /> },
  { id: 'security', label: 'Security', icon: <Shield size={16} strokeWidth={1.75} /> },
  { id: 'pullrequests', label: 'Pull Requests', icon: <GitPullRequest size={16} strokeWidth={1.75} /> },
  { id: 'events', label: 'Webhooks & Jobs', icon: <Zap size={16} strokeWidth={1.75} /> },
];

const platformItems: NavItem[] = [
  { id: 'settings', label: 'Settings', icon: <Settings size={16} strokeWidth={1.75} />, href: '/settings' },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeSection,
  onSelectSection,
  currentRepo = 'Gopalkrishna10845445/devpulse-ai',
  isOpenMobile,
  onCloseMobile,
}) => {
  const { user, authenticated, loading } = useSession();
  const resolvedSection = resolveSection(activeSection);

  useEffect(() => {
    if (!isOpenMobile) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseMobile();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpenMobile, onCloseMobile]);

  const renderNavItem = (item: NavItem) => {
    const isActive = resolvedSection === item.id;
    const baseClasses = `w-full flex items-center justify-between px-2.5 h-9 rounded-md text-body-sm transition-colors duration-150 ${
      isActive
        ? 'bg-primary-soft text-primary-ink font-medium border border-primary-border'
        : 'text-text-secondary hover:text-foreground hover:bg-surface-secondary border border-transparent'
    }`;

    const inner = (
      <>
        <span className="flex items-center gap-2.5 min-w-0">
          <span className={`w-4 flex items-center justify-center flex-shrink-0 ${isActive ? 'text-primary-ink' : 'text-muted-foreground'}`}>
            {item.icon}
          </span>
          <span className="truncate">{item.label}</span>
        </span>
        {item.tag && (
          <span
            className={`text-mono-meta font-mono px-1.5 py-0.5 rounded border ${
              isActive
                ? 'bg-surface text-primary-ink border-primary-border'
                : 'bg-surface-secondary text-muted-foreground border-border'
            }`}
          >
            {item.tag}
          </span>
        )}
      </>
    );

    if (item.href) {
      const targetHref =
        item.id === 'overview'
          ? `/dashboard?repo=${encodeURIComponent(currentRepo)}`
          : `${item.href}?repo=${encodeURIComponent(currentRepo)}`;

      return (
        <Link
          key={item.id}
          href={targetHref}
          onClick={() => {
            if (item.id === 'overview' && onSelectSection) {
              onSelectSection('overview');
            }
            onCloseMobile();
          }}
          aria-current={isActive ? 'page' : undefined}
          className={baseClasses}
        >
          {inner}
        </Link>
      );
    }

    if (onSelectSection) {
      return (
        <button
          key={item.id}
          type="button"
          onClick={() => {
            onSelectSection(item.id);
            onCloseMobile();
          }}
          aria-current={isActive ? 'page' : undefined}
          className={baseClasses}
        >
          {inner}
        </button>
      );
    }

    return (
      <Link
        key={item.id}
        href={`/dashboard?section=${item.id}&repo=${encodeURIComponent(currentRepo)}`}
        onClick={onCloseMobile}
        aria-current={isActive ? 'page' : undefined}
        className={baseClasses}
      >
        {inner}
      </Link>
    );
  };

  const content = (
    <div className="flex flex-col h-full bg-surface border-r border-border select-none">
      {/* Brand Header */}
      <div className="h-topbar-h px-4 flex items-center justify-between border-b border-border flex-shrink-0">
        <Link href="/" className="flex items-center gap-2.5 group" aria-label="DevPulse AI Home">
          <DevPulseLogo size={28} />
          <div className="flex flex-col">
            <span className="font-semibold text-body-sm text-text-primary leading-tight tracking-tight group-hover:text-primary transition-colors">
              DevPulse AI
            </span>
            <span className="text-mono-meta font-mono text-text-muted leading-tight">
              Observability
            </span>
          </div>
        </Link>
        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden p-1.5 rounded-md text-text-muted hover:text-text-primary hover:bg-surface-alt"
          aria-label="Close navigation menu"
        >
          <X size={16} />
        </button>
      </div>

      {/* Navigation */}
      <nav
        className="flex-1 py-4 px-3 overflow-y-auto thin-scrollbar"
        role="navigation"
        aria-label="Primary workspace navigation"
      >
        <div>
          <p className="px-2.5 pb-1.5 text-label font-medium text-text-muted">Workspace</p>
          <div className="space-y-1">{workspaceItems.map(renderNavItem)}</div>
        </div>

        <div className="mt-5">
          <p className="px-2.5 pb-1.5 text-label font-medium text-text-muted">Intelligence</p>
          <div className="space-y-1">{intelligenceItems.map(renderNavItem)}</div>
        </div>

        <div className="mt-5">
          <p className="px-2.5 pb-1.5 text-label font-medium text-text-muted">Platform</p>
          <div className="space-y-1">{platformItems.map(renderNavItem)}</div>
        </div>
      </nav>

      {/* Bottom Target Repo + Identity */}
      <div className="p-3 border-t border-border bg-surface-alt/60 space-y-3 flex-shrink-0">
        <Link
          href={`/repositories?repo=${encodeURIComponent(currentRepo)}`}
          onClick={onCloseMobile}
          className="block p-2.5 rounded-lg bg-surface border border-border hover:border-border-strong transition-colors space-y-1"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-text-muted flex items-center gap-1.5">
              <GitBranch size={12} className="text-text-muted" aria-hidden="true" />
              Active target
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] font-mono text-semantic-green">
              <span className="w-1.5 h-1.5 rounded-full bg-semantic-green" />
              Scoped
            </span>
          </div>
          <p className="font-mono text-caption font-medium text-text-primary truncate" title={currentRepo}>
            {currentRepo}
          </p>
        </Link>

        {loading ? (
          <div className="flex items-center gap-2.5 px-1 py-1">
            <div className="w-7 h-7 rounded-full bg-surface-hover animate-pulse flex-shrink-0" />
            <div className="space-y-1.5 flex-1">
              <div className="h-3 w-20 bg-surface-hover animate-pulse rounded" />
              <div className="h-2.5 w-14 bg-surface-hover animate-pulse rounded" />
            </div>
          </div>
        ) : !authenticated || !user ? (
          <Link
            href="/login"
            onClick={onCloseMobile}
            className="flex items-center justify-center gap-2 w-full h-9 px-3 rounded-md bg-surface border border-border hover:border-border-strong hover:bg-surface-alt text-caption font-medium text-text-primary transition-colors"
          >
            <Github size={14} aria-hidden="true" />
            <span>Sign in with GitHub</span>
          </Link>
        ) : (
          <Link
            href="/settings"
            onClick={onCloseMobile}
            className="flex items-center justify-between px-1.5 py-1 rounded-md hover:bg-surface transition-colors"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-7 h-7 rounded-full overflow-hidden border border-border flex-shrink-0 bg-surface flex items-center justify-center">
                {user.avatarUrl ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={user.avatarUrl}
                    alt={user.displayName || user.githubLogin || 'User'}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-[11px] font-mono font-semibold text-text-primary">
                    {((user.displayName || user.githubLogin || 'U').trim()[0] || 'U').toUpperCase()}
                  </span>
                )}
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-caption font-medium text-text-primary truncate leading-tight">
                  {user.displayName || user.githubLogin}
                </span>
                <span className="text-[11px] text-text-muted font-mono truncate leading-tight">
                  @{user.githubLogin}
                </span>
              </div>
            </div>
            <span className="w-2 h-2 rounded-full bg-semantic-green flex-shrink-0" title="Session active" />
          </Link>
        )}
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-sidebar-w fixed left-0 top-0 bottom-0 z-40">
        {content}
      </aside>

      {isOpenMobile && (
        <div
          className="lg:hidden fixed inset-0 z-50 flex"
          role="dialog"
          aria-modal="true"
          aria-label="Workspace navigation"
        >
          <div
            className="fixed inset-0 bg-foreground/35"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative w-sidebar-w max-w-[85vw] flex-1 h-full z-10 shadow-modal">
            {content}
          </div>
        </div>
      )}
    </>
  );
};

export function resolveSection(section: NavSection): NavSection {
  switch (section) {
    case 'ingestion':
      return 'repositories';
    case 'intelligence':
      return 'codebase';
    case 'rag':
      return 'qa';
    case 'github':
    case 'skills':
    case 'aireview':
    case 'activity':
    case 'insights':
      return 'engineering';
    default:
      return section;
  }
}
