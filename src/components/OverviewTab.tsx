'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import Link from 'next/link';
import { NavSection } from './Sidebar';
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  Clock,
  Code2,
  ExternalLink,
  FileCode,
  FolderGit2,
  GitBranch,
  GitPullRequest,
  Layers,
  MessageSquare,
  Play,
  Shield,
  Zap,
} from 'lucide-react';
import {
  analyzeRepositoryBundle,
  getCachedRepositoryBundle,
  RepositoryWorkspaceBundle,
} from '@/lib/workspaceCache';
import { RepositoryAnalysisJob } from '@/lib/webhook/types';
import { Badge, Button, InlineAlert, TelemetrySkeletonGrid } from './ui/Primitives';
import { TelemetryBarChart, BarDatum } from './ObservabilityCharts';
import { CHART_SERIES_COLORS, SEVERITY_CHART_COLORS } from '@/lib/colorTokens';
import { normalizeErrorMessage } from '@/lib/errorUtils';

interface OverviewTabProps {
  onNavigateSection: (section: NavSection) => void;
  currentRepo: string;
  onSelectRepo: (repo: string) => void;
}

export const OverviewTab: React.FC<OverviewTabProps> = ({
  onNavigateSection,
  currentRepo,
  onSelectRepo,
}) => {
  const [repoInput, setRepoInput] = useState(currentRepo);
  const [bundle, setBundle] = useState<RepositoryWorkspaceBundle | null>(() =>
    getCachedRepositoryBundle(currentRepo)
  );
  const [recentJobs, setRecentJobs] = useState<RepositoryAnalysisJob[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [warnings, setWarnings] = useState<string[]>([]);

  useEffect(() => {
    setRepoInput(currentRepo);
    setBundle(getCachedRepositoryBundle(currentRepo));
    setErrorMsg(null);
    setWarnings([]);
  }, [currentRepo]);

  // Fetch real webhook / job events (non-blocking, zero GitHub API quota cost)
  useEffect(() => {
    let active = true;
    fetch('/api/github/webhook/events')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.success && Array.isArray(data.jobs)) {
          setRecentJobs(data.jobs.slice(0, 5));
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [currentRepo]);

  const handleAnalyze = useCallback(
    async (target = currentRepo) => {
      if (!target.trim() || isAnalyzing) return;
      setIsAnalyzing(true);
      setErrorMsg(null);
      setWarnings([]);

      try {
        const { bundle: result, errors } = await analyzeRepositoryBundle(target.trim());
        setBundle(result);
        if (errors.length > 0) setWarnings(errors);
      } catch (err: any) {
        setErrorMsg(
          normalizeErrorMessage(
            err?.message,
            'Unable to analyze repository. Verify the repository slug or configure GITHUB_TOKEN.'
          )
        );
      } finally {
        setIsAnalyzing(false);
      }
    },
    [currentRepo, isAnalyzing]
  );

  const handleRepoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = repoInput.trim();
    if (cleaned && cleaned !== currentRepo) {
      onSelectRepo(cleaned);
    } else if (cleaned) {
      handleAnalyze(cleaned);
    }
  };

  const repoMeta = bundle?.index?.repository || bundle?.intelligence?.repository;
  const eng = bundle?.engineering;
  const sec = bundle?.security;
  const intel = bundle?.intelligence;

  const languageChartData: BarDatum[] = useMemo(() => {
    const langs = bundle?.index?.languages || [];
    return langs.slice(0, 5).map((l, idx) => ({
      name: l.name,
      value: l.fileCount,
      color: CHART_SERIES_COLORS[idx % CHART_SERIES_COLORS.length],
      meta: `${l.percentage}% by bytes`,
    }));
  }, [bundle?.index?.languages]);

  const securityChartData: BarDatum[] = useMemo(() => {
    if (!sec) return [];
    const s = sec.summary.findingsBySeverity;
    return [
      { name: 'Critical', value: s.critical, color: SEVERITY_CHART_COLORS.critical },
      { name: 'High', value: s.high, color: SEVERITY_CHART_COLORS.high },
      { name: 'Medium', value: s.medium, color: SEVERITY_CHART_COLORS.medium },
      { name: 'Low', value: s.low, color: SEVERITY_CHART_COLORS.low },
      { name: 'Info', value: s.info, color: SEVERITY_CHART_COLORS.info },
    ];
  }, [sec]);

  const topFindings = useMemo(() => {
    if (!sec?.findings) return [];
    const order = { critical: 0, high: 1, medium: 2, low: 3, info: 4 };
    return [...sec.findings]
      .sort((a, b) => (order[a.severity] ?? 9) - (order[b.severity] ?? 9))
      .slice(0, 4);
  }, [sec?.findings]);

  return (
    <div className="space-y-6">
      {/* Header Strip: Repository Target + Primary Action */}
      <section className="bg-surface border border-border rounded-lg p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="min-w-0 space-y-1.5">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-heading-xl text-text-primary truncate font-mono">
                {repoMeta?.fullName || currentRepo}
              </h1>
              <a
                href={`https://github.com/${repoMeta?.fullName || currentRepo}`}
                target="_blank"
                rel="noreferrer"
                className="text-text-muted hover:text-primary transition-colors p-1"
                aria-label="Open repository on GitHub"
              >
                <ExternalLink size={15} />
              </a>
              {bundle ? (
                <Badge tone="success">Indexed</Badge>
              ) : (
                <Badge tone="neutral">Not analyzed</Badge>
              )}
            </div>

            <p className="text-body-sm text-text-secondary max-w-2xl leading-relaxed">
              {repoMeta?.description ||
                'Run an on-demand AST, maintainability, and 6-layer security analysis to inspect real repository telemetry.'}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-shrink-0">
            <form onSubmit={handleRepoSubmit} className="flex items-center gap-2">
              <input
                type="text"
                value={repoInput}
                onChange={(e) => setRepoInput(e.target.value)}
                placeholder="owner/repo"
                aria-label="Target GitHub repository"
                className="w-full sm:w-64 lg:w-72 h-9 px-3 rounded-md bg-surface-alt border border-border text-caption font-mono text-text-primary placeholder:text-text-muted focus:border-primary"
              />
              <Button type="submit" variant="outline" size="md">
                Switch
              </Button>
            </form>

            <Button
              variant="primary"
              size="md"
              onClick={() => handleAnalyze(currentRepo)}
              isLoading={isAnalyzing}
              leftIcon={!isAnalyzing ? <Play size={14} /> : undefined}
            >
              {isAnalyzing ? 'Analyzing...' : bundle ? 'Re-analyze' : 'Run full analysis'}
            </Button>
          </div>
        </div>

        {/* Metadata Bar */}
        <div className="pt-3 border-t border-border flex flex-wrap items-center justify-between gap-3 text-caption font-mono text-text-secondary">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5">
              <GitBranch size={13} className="text-text-muted" aria-hidden="true" />
              <span>{repoMeta?.defaultBranch || 'main'}</span>
            </span>
            {eng?.summary?.commitSha && (
              <span>
                SHA <strong className="text-text-primary">{eng.summary.commitSha.slice(0, 7)}</strong>
              </span>
            )}
            {intel?.architecture?.pattern && (
              <span className="inline-flex items-center gap-1.5 text-text-primary">
                <Layers size={13} className="text-primary" aria-hidden="true" />
                {intel.architecture.pattern}
              </span>
            )}
            {bundle?.index?.frameworks?.slice(0, 3).map((fw) => (
              <Badge key={fw.name} tone="neutral">
                {fw.name}
              </Badge>
            ))}
          </div>

          <div className="flex items-center gap-1.5 text-text-muted">
            <Clock size={12} aria-hidden="true" />
            <span>
              {bundle?.analyzedAt
                ? `Analyzed ${new Date(bundle.analyzedAt).toLocaleTimeString()}`
                : 'Awaiting initial run'}
            </span>
          </div>
        </div>
      </section>

      {errorMsg && (
        <InlineAlert
          tone="error"
          title="Repository analysis could not complete"
          message={errorMsg}
          onDismiss={() => setErrorMsg(null)}
        />
      )}

      {warnings.length > 0 && (
        <InlineAlert
          tone="warning"
          title="Partial telemetry warning"
          message={warnings.join(' · ')}
          onDismiss={() => setWarnings([])}
        />
      )}

      {/* Loading Skeleton */}
      {isAnalyzing && !bundle && <TelemetrySkeletonGrid rows={4} />}

      {/* Empty State when repository hasn't been analyzed in this session */}
      {!bundle && !isAnalyzing && (
        <section className="bg-surface border border-border rounded-lg p-6 sm:p-8 space-y-6">
          <div className="max-w-xl space-y-2">
            <h3 className="text-heading-lg text-text-primary">
              No live telemetry loaded for {currentRepo}
            </h3>
            <p className="text-body-sm text-text-secondary leading-relaxed">
              DevPulse AI never displays placeholder metrics. Run a repository analysis to populate deterministic AST symbol graphs, modularity scoring, and 6-layer security findings directly from the repository tree.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button
              variant="primary"
              size="lg"
              onClick={() => handleAnalyze(currentRepo)}
              leftIcon={<Play size={15} />}
            >
              Run full repository analysis
            </Button>
            <Button
              variant="outline"
              size="lg"
              onClick={() => onNavigateSection('agent')}
              leftIcon={<Bot size={15} />}
            >
              Open DevPilot Agent
            </Button>
            <Link
              href={`/repositories?repo=${encodeURIComponent(currentRepo)}`}
              className="text-body-sm font-medium text-primary hover:underline px-2 py-1.5"
            >
              Browse repository directory
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-border">
            <button
              type="button"
              onClick={() => onNavigateSection('codebase')}
              className="p-4 rounded-lg bg-surface-alt border border-border hover:border-border-strong text-left transition-colors space-y-1"
            >
              <div className="flex items-center justify-between text-text-primary font-medium text-body-sm">
                <span>AST &amp; Symbol Graph</span>
                <Code2 size={15} className="text-primary" />
              </div>
              <p className="text-caption text-text-muted">
                Inspect exported functions, classes, and module dependencies.
              </p>
            </button>

            <button
              type="button"
              onClick={() => onNavigateSection('qa')}
              className="p-4 rounded-lg bg-surface-alt border border-border hover:border-border-strong text-left transition-colors space-y-1"
            >
              <div className="flex items-center justify-between text-text-primary font-medium text-body-sm">
                <span>Grounded RAG Q&amp;A</span>
                <MessageSquare size={15} className="text-primary" />
              </div>
              <p className="text-caption text-text-muted">
                Query architecture and files with verified line-range citations.
              </p>
            </button>

            <button
              type="button"
              onClick={() => onNavigateSection('pullrequests')}
              className="p-4 rounded-lg bg-surface-alt border border-border hover:border-border-strong text-left transition-colors space-y-1"
            >
              <div className="flex items-center justify-between text-text-primary font-medium text-body-sm">
                <span>PR Impact Review</span>
                <GitPullRequest size={15} className="text-primary" />
              </div>
              <p className="text-caption text-text-muted">
                Evaluate diff blast radius, security risk, and test coverage gaps.
              </p>
            </button>
          </div>
        </section>
      )}

      {/* Real Telemetry Dashboard (Shown once analyzed) */}
      {bundle && (
        <>
          {/* Tier 1: High-Signal Metric Strip (4 distinct real metrics) */}
          <section aria-label="Key repository metrics" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <button
              type="button"
              onClick={() => onNavigateSection('engineering')}
              className="bg-surface border border-border hover:border-border-strong rounded-lg p-4 text-left transition-colors space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="text-caption text-text-muted">Modularity score</span>
                {eng && (
                  <Badge tone={eng.architecture.modularityScore >= 70 ? 'success' : 'warning'}>
                    {eng.summary.overallStatus}
                  </Badge>
                )}
              </div>
              <p className="text-heading-xl font-mono text-text-primary tabular-nums">
                {eng ? `${eng.architecture.modularityScore}/100` : '—'}
              </p>
              <p className="text-caption font-mono text-text-muted">
                {eng
                  ? `${eng.architecture.circularDependencies.length} cycles · ${eng.hotspots.length} hotspots`
                  : 'Engineering report pending'}
              </p>
            </button>

            <button
              type="button"
              onClick={() => onNavigateSection('security')}
              className="bg-surface border border-border hover:border-border-strong rounded-lg p-4 text-left transition-colors space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="text-caption text-text-muted">Security posture</span>
                {sec && (
                  <Badge
                    tone={
                      sec.summary.overallStatus === 'critical'
                        ? 'danger'
                        : sec.summary.overallStatus === 'warning'
                        ? 'warning'
                        : 'success'
                    }
                  >
                    {sec.summary.overallStatus}
                  </Badge>
                )}
              </div>
              <p className="text-heading-xl font-mono text-text-primary tabular-nums">
                {sec ? sec.summary.totalFindingsCount : '—'}
              </p>
              <p className="text-caption font-mono text-text-muted">
                {sec
                  ? `${sec.summary.findingsBySeverity.critical} critical · ${sec.summary.findingsBySeverity.high} high`
                  : 'Security scan pending'}
              </p>
            </button>

            <button
              type="button"
              onClick={() => onNavigateSection('codebase')}
              className="bg-surface border border-border hover:border-border-strong rounded-lg p-4 text-left transition-colors space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="text-caption text-text-muted">Indexed AST symbols</span>
                <Code2 size={14} className="text-text-muted" aria-hidden="true" />
              </div>
              <p className="text-heading-xl font-mono text-text-primary tabular-nums">
                {intel ? intel.symbols.length.toLocaleString() : '—'}
              </p>
              <p className="text-caption font-mono text-text-muted">
                {bundle.index
                  ? `${bundle.index.ingestion.indexedFilesCount} files · ${bundle.index.modules.length} modules`
                  : 'AST index pending'}
              </p>
            </button>

            <button
              type="button"
              onClick={() => onNavigateSection('engineering')}
              className="bg-surface border border-border hover:border-border-strong rounded-lg p-4 text-left transition-colors space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="text-caption text-text-muted">Test coverage ratio</span>
                <FolderGit2 size={14} className="text-text-muted" aria-hidden="true" />
              </div>
              <p className="text-heading-xl font-mono text-text-primary tabular-nums">
                {eng ? `${Math.round(eng.testing.testToFileRatio * 100)}%` : '—'}
              </p>
              <p className="text-caption font-mono text-text-muted">
                {eng
                  ? `${eng.testing.totalTestFiles} test files / ${eng.testing.totalSourceFiles} source`
                  : 'Test ratio pending'}
              </p>
            </button>
          </section>

          {/* Tier 2: Asymmetric Primary Telemetry Charts (7 cols + 5 cols) */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-7">
              <TelemetryBarChart
                title="Language file distribution"
                subtitle="Indexed source files grouped by detected language"
                data={languageChartData}
                layout="vertical"
                valueSuffix=" files"
                emptyMessage="No source language distribution extracted."
              />
            </div>
            <div className="lg:col-span-5">
              <TelemetryBarChart
                title="Security findings by severity"
                subtitle="6-layer deterministic scanner output"
                data={securityChartData}
                emptyMessage="Zero findings recorded across all severity levels."
              />
            </div>
          </section>

          {/* Tier 3: Prioritized Security Findings & Live Webhook Stream */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-7 bg-surface border border-border rounded-lg p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-border pb-3">
                <div>
                  <h3 className="text-heading-sm text-text-primary">Prioritized findings</h3>
                  <p className="text-caption text-text-muted">
                    Highest-severity items returned from the security scanner
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigateSection('security')}
                  className="text-caption font-medium text-primary hover:underline inline-flex items-center gap-1"
                >
                  <span>Inspect all</span>
                  <ArrowRight size={12} />
                </button>
              </div>

              {topFindings.length === 0 ? (
                <div className="p-6 rounded-md bg-surface-alt border border-border text-center space-y-1.5">
                  <CheckCircle2 size={20} className="mx-auto text-semantic-green" />
                  <p className="text-body-sm font-medium text-text-primary">No active findings</p>
                  <p className="text-caption text-text-muted">
                    6-layer static security rules found zero issues in indexed files.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-border">
                  {topFindings.map((f) => (
                    <div key={f.id} className="py-3 first:pt-0 last:pb-0 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <Badge
                            tone={
                              f.severity === 'critical' || f.severity === 'high'
                                ? 'danger'
                                : f.severity === 'medium'
                                ? 'warning'
                                : 'neutral'
                            }
                          >
                            {f.severity.toUpperCase()}
                          </Badge>
                          <span className="text-body-sm font-medium text-text-primary truncate">
                            {f.title}
                          </span>
                        </div>
                        <span className="text-[11px] font-mono text-text-muted flex-shrink-0">
                          {f.deterministicRule}
                        </span>
                      </div>

                      {f.filePath && (
                        <div className="flex items-center gap-1.5 text-caption font-mono text-text-secondary">
                          <FileCode size={12} className="text-text-muted" aria-hidden="true" />
                          <span>
                            {f.filePath}
                            {f.lineStart ? `:${f.lineStart}` : ''}
                          </span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="lg:col-span-5 bg-surface border border-border rounded-lg p-5 space-y-4 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-border pb-3">
                  <div>
                    <h3 className="text-heading-sm text-text-primary">Recent webhook jobs</h3>
                    <p className="text-caption text-text-muted">Live pipeline delivery stream</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigateSection('events')}
                    className="text-caption font-medium text-primary hover:underline inline-flex items-center gap-1"
                  >
                    <span>Event log</span>
                    <ArrowRight size={12} />
                  </button>
                </div>

                {recentJobs.length === 0 ? (
                  <div className="p-5 rounded-md bg-surface-alt border border-border text-center space-y-1.5">
                    <Zap size={18} className="mx-auto text-text-muted" />
                    <p className="text-body-sm font-medium text-text-primary">No webhook deliveries yet</p>
                    <p className="text-caption text-text-muted">
                      Configure a GitHub webhook to `/api/github/webhook` to stream live push and PR events.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {recentJobs.map((job) => (
                      <div
                        key={job.id}
                        className="p-2.5 rounded-md bg-surface-alt border border-border flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <p className="text-caption font-mono font-medium text-text-primary truncate">
                            {job.repositoryId}
                          </p>
                          <p className="text-[11px] font-mono text-text-muted">
                            {job.eventType} · {job.status}
                          </p>
                        </div>
                        <span className="text-[11px] font-mono text-text-muted flex-shrink-0">
                          {new Date(job.createdAt).toLocaleTimeString()}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-border flex items-center justify-between gap-3">
                <div className="text-caption text-text-secondary">
                  Need targeted investigation or a patch diff?
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => onNavigateSection('agent')}
                  leftIcon={<Bot size={13} />}
                >
                  Open Agent
                </Button>
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  );
};
