'use client';

import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  Activity,
  Bot,
  Code2,
  ExternalLink,
  FolderGit2,
  GitBranch,
  GitPullRequest,
  LayoutDashboard,
  MessageSquare,
  Search,
  Settings,
  Shield,
  Zap,
} from 'lucide-react';

interface CommandItem {
  id: string;
  label: string;
  description?: string;
  icon: React.ReactNode;
  action: () => void;
  group: string;
}

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (section: string) => void;
  onSelectRepo?: (repo: string) => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  onNavigate,
  onSelectRepo,
}) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const items: CommandItem[] = useMemo(() => {
    const base: CommandItem[] = [
      {
        id: 'overview',
        label: 'Overview Dashboard',
        description: 'Repository health and active telemetry',
        icon: <LayoutDashboard size={15} />,
        action: () => {
          onNavigate('overview');
          onClose();
        },
        group: 'Workspace',
      },
      {
        id: 'repositories',
        label: 'Repositories Directory',
        description: 'Browse, filter, and ingest repositories',
        icon: <FolderGit2 size={15} />,
        action: () => {
          onNavigate('repositories');
          onClose();
        },
        group: 'Workspace',
      },
      {
        id: 'analytics',
        label: 'Observability & Analytics',
        description: 'Charts, complexity distributions, and webhook trends',
        icon: <Activity size={15} />,
        action: () => {
          onNavigate('analytics');
          onClose();
        },
        group: 'Workspace',
      },
      {
        id: 'agent',
        label: 'DevPilot Agent',
        description: 'Bounded ReAct developer workflows and diff fixes',
        icon: <Bot size={15} />,
        action: () => {
          onNavigate('agent');
          onClose();
        },
        group: 'Intelligence',
      },
      {
        id: 'codebase',
        label: 'Codebase AST & Topology',
        description: 'Symbols, imports, layers, and file tree',
        icon: <Code2 size={15} />,
        action: () => {
          onNavigate('codebase');
          onClose();
        },
        group: 'Intelligence',
      },
      {
        id: 'qa',
        label: 'Grounded Codebase Q&A',
        description: 'Citation-verified RAG answers',
        icon: <MessageSquare size={15} />,
        action: () => {
          onNavigate('qa');
          onClose();
        },
        group: 'Intelligence',
      },
      {
        id: 'engineering',
        label: 'Engineering Health',
        description: 'Maintainability, circular cycles, and hotspots',
        icon: <GitBranch size={15} />,
        action: () => {
          onNavigate('engineering');
          onClose();
        },
        group: 'Intelligence',
      },
      {
        id: 'security',
        label: 'Security Audit',
        description: '6-layer secret, CVE, and pattern scanner',
        icon: <Shield size={15} />,
        action: () => {
          onNavigate('security');
          onClose();
        },
        group: 'Intelligence',
      },
      {
        id: 'pullrequests',
        label: 'Pull Request Review',
        description: 'Diff inspection and blast radius scorecard',
        icon: <GitPullRequest size={15} />,
        action: () => {
          onNavigate('pullrequests');
          onClose();
        },
        group: 'Intelligence',
      },
      {
        id: 'events',
        label: 'Webhooks & Jobs',
        description: 'HMAC-verified delivery stream and BullMQ queue',
        icon: <Zap size={15} />,
        action: () => {
          onNavigate('events');
          onClose();
        },
        group: 'Intelligence',
      },
      {
        id: 'settings',
        label: 'Settings & Integrations',
        description: 'Profile, API status, guardrails, and preferences',
        icon: <Settings size={15} />,
        action: () => {
          onNavigate('settings');
          onClose();
        },
        group: 'Platform',
      },
      {
        id: 'github',
        label: 'View Source on GitHub',
        description: 'Gopalkrishna10845445/devpulse-ai',
        icon: <ExternalLink size={15} />,
        action: () => {
          window.open('https://github.com/Gopalkrishna10845445/devpulse-ai', '_blank', 'noopener,noreferrer');
          onClose();
        },
        group: 'Platform',
      },
    ];

    if (onSelectRepo) {
      ['Gopalkrishna10845445/devpulse-ai', 'facebook/react', 'vercel/next.js'].forEach((repo) => {
        base.push({
          id: `repo-${repo}`,
          label: `Switch to ${repo}`,
          description: 'Set active workspace repository',
          icon: <GitBranch size={15} />,
          action: () => {
            onSelectRepo(repo);
            onClose();
          },
          group: 'Repositories',
        });
      });
    }

    return base;
  }, [onNavigate, onClose, onSelectRepo]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        (item.description && item.description.toLowerCase().includes(q)) ||
        item.group.toLowerCase().includes(q)
    );
  }, [items, query]);

  const groups = useMemo(() => {
    return filtered.reduce<Record<string, CommandItem[]>>((acc, item) => {
      if (!acc[item.group]) acc[item.group] = [];
      acc[item.group].push(item);
      return acc;
    }, {});
  }, [filtered]);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((i) => (filtered.length > 0 ? Math.min(i + 1, filtered.length - 1) : 0));
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((i) => Math.max(i - 1, 0));
      }
      if (e.key === 'Enter' && filtered[selectedIndex]) {
        e.preventDefault();
        filtered[selectedIndex].action();
      }
    },
    [filtered, selectedIndex, onClose]
  );

  // Instant 0ms focus on open (per keyboard-initiated action craft rule)
  useEffect(() => {
    if (!isOpen) return;
    const prevFocus = document.activeElement as HTMLElement | null;
    setQuery('');
    setSelectedIndex(0);
    inputRef.current?.focus();
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      if (prevFocus && typeof prevFocus.focus === 'function') {
        prevFocus.focus();
      }
    };
  }, [isOpen, handleKeyDown]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  if (!isOpen) return null;

  let flatIndex = 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[16vh] px-4 command-overlay"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        className="w-full max-w-lg bg-surface rounded-xl border border-border-strong shadow-modal overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 h-12 border-b border-border">
          <Search size={16} className="text-text-muted flex-shrink-0" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to view, capability, or repository"
            aria-label="Filter commands"
            className="flex-1 bg-transparent text-body-sm text-text-primary outline-none placeholder:text-text-muted"
          />
          <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded bg-surface-alt border border-border text-mono-meta font-mono text-text-muted">
            esc
          </kbd>
        </div>

        <div className="max-h-[340px] overflow-y-auto py-2 thin-scrollbar">
          {filtered.length === 0 ? (
            <p className="px-4 py-8 text-body-sm text-text-muted text-center">
              No matching commands.
            </p>
          ) : (
            Object.entries(groups).map(([group, groupItems]) => (
              <div key={group} className="mb-1">
                <p className="px-4 pt-2 pb-1 text-[11px] font-medium text-text-muted">
                  {group}
                </p>
                {groupItems.map((item) => {
                  const currentIndex = flatIndex++;
                  const isSelected = currentIndex === selectedIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={item.action}
                      onMouseEnter={() => setSelectedIndex(currentIndex)}
                      className={`w-full flex items-center gap-3 px-4 py-2 text-left text-body-sm transition-colors ${
                        isSelected
                          ? 'bg-primary-soft text-primary-ink'
                          : 'text-text-secondary hover:bg-surface-alt'
                      }`}
                    >
                      <span className={`flex-shrink-0 ${isSelected ? 'text-primary-ink' : 'text-text-muted'}`}>
                        {item.icon}
                      </span>
                      <div className="flex-1 min-w-0 flex items-baseline justify-between gap-2">
                        <span className="font-medium text-text-primary truncate">{item.label}</span>
                        {item.description && (
                          <span className="text-caption text-text-muted truncate hidden sm:inline">
                            {item.description}
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
