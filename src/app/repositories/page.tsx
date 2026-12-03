'use client';

import React, { Suspense, useState, useEffect, useCallback, useMemo } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  ArrowRight,
  Code2,
  ExternalLink,
  FolderGit2,
  GitBranch,
  Lock,
  Play,
  Search,
  Shield,
} from 'lucide-react';
import { DashboardLayout } from '@/components/DashboardLayout';
import { RepositoryIngestionTab } from '@/components/RepositoryIngestionTab';
import { Badge, Button, InlineAlert, TelemetrySkeletonGrid } from '@/components/ui/Primitives';
import { useSession } from '@/lib/auth/useSession';
import {
  analyzeRepositoryBundle,
  getAllCachedRepositories,
  getCachedRepositoryBundle,
} from '@/lib/workspaceCache';
import { normalizeErrorMessage } from '@/lib/errorUtils';

interface ListedRepo {
  name: string;
  owner: string;
  fullName: string;
  description: string;
  defaultBranch: string;
  language: string;
  stars: number;
  forks: number;
  isPrivate: boolean;
  updatedAt: string;
}

const CURATED_REPOSITORIES: ListedRepo[] = [
  {
    name: 'devpulse-ai',
    owner: 'Gopalkrishna10845445',
    fullName: 'Gopalkrishna10845445/devpulse-ai',
    description: 'Repository observability, AST intelligence, grounded RAG, and bounded developer agent.',
    defaultBranch: 'main',
    language: 'TypeScript',
    stars: 0,
    forks: 0,
    isPrivate: false,
    updatedAt: '',
  },
  {
    name: 'react',
    owner: 'facebook',
    fullName: 'facebook/react',
    description: 'The library for web and native user interfaces.',
    defaultBranch: 'main',
    language: 'JavaScript',
    stars: 0,
    forks: 0,
    isPrivate: false,
    updatedAt: '',
  },
  {
    name: 'next.js',
    owner: 'vercel',
    fullName: 'vercel/next.js',
    description: 'The React Framework for the Web.',
    defaultBranch: 'canary',
    language: 'TypeScript',
    stars: 0,
    forks: 0,
    isPrivate: false,
    updatedAt: '',
  },
  {
    name: 'tailwindcss',
    owner: 'tailwindlabs',
    fullName: 'tailwindlabs/tailwindcss',
    description: 'A utility-first CSS framework for rapid UI development.',
    defaultBranch: 'main',
    language: 'TypeScript',
    stars: 0,
    forks: 0,
    isPrivate: false,
    updatedAt: '',
  },
];

function RepositoriesContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, authenticated } = useSession();

  const [currentRepo, setCurrentRepo] = useState<string>(
    searchParams.get('repo') || 'Gopalkrishna10845445/devpulse-ai'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [languageFilter, setLanguageFilter] = useState('ALL');
  const [githubOwnerQuery, setGithubOwnerQuery] = useState('');
  const [githubRepos, setGithubRepos] = useState<ListedRepo[]>([]);
  const [isLoadingList, setIsLoadingList] = useState(false);
  const [listError, setListError] = useState<string | null>(null);
  const [analyzingRepo, setAnalyzingRepo] = useState<string | null>(null);
  const [analyzeError, setAnalyzeError] = useState<string | null>(null);
  const [showIngestion, setShowIngestion] = useState(false);
  const [cachedBundles, setCachedBundles] = useState(() => getAllCachedRepositories());

  const loadGitHubRepos = useCallback(async (username: string) => {
    const clean = username.trim();
    if (!clean) return;
    setIsLoadingList(true);
    setListError(null);
    try {
      const res = await fetch(`/api/repository/list?username=${encodeURIComponent(clean)}`);
      const data = await res.json().catch(() => ({}));
      if (res.ok && Array.isArray(data.repos)) {
        setGithubRepos(data.repos);
      } else {
        setListError(normalizeErrorMessage(data?.error, 'Failed to load repositories for user.'));
      }
    } catch (err: any) {
      setListError(normalizeErrorMessage(err?.message, 'Network error loading repositories.'));
    } finally {
      setIsLoadingList(false);
    }
  }, []);

  useEffect(() => {
    if (authenticated && user?.githubLogin && user.githubLogin !== 'devpilot-developer') {
      loadGitHubRepos(user.githubLogin);
    }
  }, [authenticated, user?.githubLogin, loadGitHubRepos]);

  const combinedRepos = useMemo(() => {
    const byName = new Map<string, ListedRepo>();
    CURATED_REPOSITORIES.forEach((r) => byName.set(r.fullName.toLowerCase(), r));
    githubRepos.forEach((r) => byName.set(r.fullName.toLowerCase(), r));

    // Include any session-analyzed custom repos
    cachedBundles.forEach((b) => {
      const key = b.repositoryId.toLowerCase();
      if (!byName.has(key) && b.index?.repository) {
        const meta = b.index.repository;
        byName.set(key, {
          name: meta.name,
          owner: meta.owner,
          fullName: meta.fullName,
          description: meta.description || '',
          defaultBranch: meta.defaultBranch || 'main',
          language: b.index.languages?.[0]?.name || 'Unknown',
          stars: meta.stars || 0,
          forks: meta.forks || 0,
          isPrivate: meta.isPrivate,
          updatedAt: meta.updatedAt ? meta.updatedAt.split('T')[0] : '',
        });
      }
    });

    return Array.from(byName.values());
  }, [githubRepos, cachedBundles]);

  const languages = useMemo(() => {
    const set = new Set<string>();
    combinedRepos.forEach((r) => {
      if (r.language && r.language !== 'Unknown') set.add(r.language);
    });
    return ['ALL', ...Array.from(set)];
  }, [combinedRepos]);

  const filteredRepos = useMemo(() => {
    return combinedRepos.filter((r) => {
      if (languageFilter !== 'ALL' && r.language !== languageFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          r.fullName.toLowerCase().includes(q) ||
          r.description.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [combinedRepos, languageFilter, searchQuery]);

  const handleQuickAnalyze = async (fullName: string) => {
    setAnalyzingRepo(fullName);
    setAnalyzeError(null);
    try {
      await analyzeRepositoryBundle(fullName);
      setCurrentRepo(fullName);
      setCachedBundles(getAllCachedRepositories());
    } catch (err: any) {
      setAnalyzeError(normalizeErrorMessage(err?.message, `Failed to analyze ${fullName}.`));
    } finally {
      setAnalyzingRepo(null);
    }
  };

  return (
    <DashboardLayout
      activeSection="repositories"
      currentRepo={currentRepo}
      onSelectRepo={(repo) => setCurrentRepo(repo)}
    >
      <div className="space-y-6 stagger-fade-up">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-heading-xl text-text-primary">Repositories</h1>
            <p className="text-body-sm text-text-secondary mt-1">
              Manage active repository targets, inspect analysis coverage, or ingest a custom GitHub tree.
            </p>
          </div>
          <Button
            variant={showIngestion ? 'secondary' : 'primary'}
            size="md"
            onClick={() => setShowIngestion((prev) => !prev)}
          >
            {showIngestion ? 'Hide tree ingestor' : 'Ingest custom repository'}
          </Button>
        </div>

        {showIngestion && (
          <div className="p-5 rounded-lg bg-surface border border-border">
            <RepositoryIngestionTab initialRepoFullName={currentRepo} />
          </div>
        )}

        {analyzeError && (
          <InlineAlert tone="error" message={analyzeError} onDismiss={() => setAnalyzeError(null)} />
        )}
        {listError && (
          <InlineAlert tone="warning" message={listError} onDismiss={() => setListError(null)} />
        )}

        {/* Filter & GitHub User Fetch Bar */}
        <div className="p-4 rounded-lg bg-surface border border-border grid grid-cols-1 lg:grid-cols-12 gap-3">
          <div className="lg:col-span-5 relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" aria-hidden="true" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter listed repositories"
              aria-label="Filter repositories"
              className="w-full h-9 pl-9 pr-3 rounded-md bg-surface-alt border border-border text-body-sm text-text-primary focus:border-primary"
            />
          </div>

          <div className="lg:col-span-2">
            <select
              value={languageFilter}
              onChange={(e) => setLanguageFilter(e.target.value)}
              aria-label="Filter by primary language"
              className="w-full h-9 px-2.5 rounded-md bg-surface-alt border border-border text-body-sm text-text-primary focus:border-primary"
            >
              {languages.map((lang) => (
                <option key={lang} value={lang}>
                  {lang === 'ALL' ? 'All languages' : lang}
                </option>
              ))}
            </select>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              loadGitHubRepos(githubOwnerQuery);
            }}
            className="lg:col-span-5 flex items-center gap-2"
          >
            <input
              type="text"
              value={githubOwnerQuery}
              onChange={(e) => setGithubOwnerQuery(e.target.value)}
              placeholder="Fetch GitHub user repos (e.g. vercel)"
              aria-label="GitHub username to list repositories"
              className="flex-1 h-9 px-3 rounded-md bg-surface-alt border border-border text-caption font-mono text-text-primary focus:border-primary"
            />
            <Button type="submit" variant="outline" size="md" isLoading={isLoadingList}>
              Fetch user
            </Button>
          </form>
        </div>

        {/* Repository List */}
        <div className="bg-surface border border-border rounded-lg divide-y divide-border overflow-hidden">
          {filteredRepos.length === 0 ? (
            <div className="p-10 text-center space-y-2">
              <FolderGit2 size={22} className="mx-auto text-text-muted" />
              <p className="text-body-sm font-medium text-text-primary">No repositories match the filter</p>
              <p className="text-caption text-text-muted">
                Clear the search filter or enter a GitHub username above to load public repositories.
              </p>
            </div>
          ) : (
            filteredRepos.map((repo) => {
              const cached = getCachedRepositoryBundle(repo.fullName);
              const isSelected = repo.fullName.toLowerCase() === currentRepo.toLowerCase();
              const isAnalyzingThis = analyzingRepo === repo.fullName;

              return (
                <div
                  key={repo.fullName}
                  className={`p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 transition-colors ${
                    isSelected ? 'bg-primary-soft/40' : 'hover:bg-surface-alt/60'
                  }`}
                >
                  <div className="min-w-0 space-y-1.5">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span className="font-mono font-semibold text-body-md text-text-primary truncate">
                        {repo.fullName}
                      </span>
                      {repo.isPrivate && (
                        <Badge tone="neutral">
                          <Lock size={10} />
                          Private
                        </Badge>
                      )}
                      {isSelected && <Badge tone="primary">Active target</Badge>}
                      {cached ? (
                        <Badge tone="success">Analyzed</Badge>
                      ) : (
                        <Badge tone="neutral">Unindexed</Badge>
                      )}
                      <a
                        href={`https://github.com/${repo.fullName}`}
                        target="_blank"
                        rel="noreferrer"
                        className="text-text-muted hover:text-primary"
                        aria-label={`Open ${repo.fullName} on GitHub`}
                      >
                        <ExternalLink size={13} />
                      </a>
                    </div>

                    {repo.description && (
                      <p className="text-body-sm text-text-secondary line-clamp-2 max-w-2xl">
                        {repo.description}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-4 text-caption font-mono text-text-muted pt-0.5">
                      <span className="inline-flex items-center gap-1">
                        <GitBranch size={12} />
                        {repo.defaultBranch}
                      </span>
                      <span>{repo.language}</span>
                      {cached?.engineering && (
                        <span className="text-text-primary">
                          Modularity {cached.engineering.architecture.modularityScore}/100
                        </span>
                      )}
                      {cached?.security && (
                        <span className="text-text-primary">
                          {cached.security.summary.totalFindingsCount} security findings
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 flex-shrink-0">
                    <Button
                      variant="outline"
                      size="sm"
                      isLoading={isAnalyzingThis}
                      onClick={() => handleQuickAnalyze(repo.fullName)}
                      leftIcon={!isAnalyzingThis ? <Play size={12} /> : undefined}
                    >
                      {isAnalyzingThis ? 'Analyzing...' : cached ? 'Refresh' : 'Analyze'}
                    </Button>

                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => router.push(`/dashboard?section=codebase&repo=${encodeURIComponent(repo.fullName)}`)}
                      leftIcon={<Code2 size={13} />}
                    >
                      AST
                    </Button>

                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => router.push(`/dashboard?section=security&repo=${encodeURIComponent(repo.fullName)}`)}
                      leftIcon={<Shield size={13} />}
                    >
                      Security
                    </Button>

                    <Link
                      href={`/dashboard?repo=${encodeURIComponent(repo.fullName)}`}
                      className="inline-flex items-center gap-1.5 h-8 px-3 rounded-md bg-primary text-white hover:bg-primary-hover text-caption font-medium transition-colors"
                    >
                      <span>Open</span>
                      <ArrowRight size={12} />
                    </Link>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}

export default function RepositoriesPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-bg p-8">
          <TelemetrySkeletonGrid rows={4} />
        </div>
      }
    >
      <RepositoriesContent />
    </Suspense>
  );
}
