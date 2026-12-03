'use client';

import React, { Suspense, useState, useEffect, useMemo, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import { Play, RefreshCw } from 'lucide-react';
import { DashboardLayout } from '@/components/DashboardLayout';
import { TelemetryBarChart, BarDatum } from '@/components/ObservabilityCharts';
import {
  CHART_SERIES_COLORS,
  CHART_TOKENS,
  JOB_STATUS_CHART_COLORS,
  SEVERITY_CHART_COLORS,
} from '@/lib/colorTokens';
import { Badge, Button, InlineAlert, TelemetrySkeletonGrid } from '@/components/ui/Primitives';
import {
  analyzeRepositoryBundle,
  getCachedRepositoryBundle,
  RepositoryWorkspaceBundle,
} from '@/lib/workspaceCache';
import { RepositoryAnalysisJob } from '@/lib/webhook/types';
import { normalizeErrorMessage } from '@/lib/errorUtils';

function AnalyticsContent() {
  const searchParams = useSearchParams();
  const [currentRepo, setCurrentRepo] = useState<string>(
    searchParams.get('repo') || 'Gopalkrishna10845445/devpulse-ai'
  );
  const [bundle, setBundle] = useState<RepositoryWorkspaceBundle | null>(() =>
    getCachedRepositoryBundle(searchParams.get('repo') || 'Gopalkrishna10845445/devpulse-ai')
  );
  const [jobs, setJobs] = useState<RepositoryAnalysisJob[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setBundle(getCachedRepositoryBundle(currentRepo));
  }, [currentRepo]);

  const fetchJobs = useCallback(async () => {
    try {
      const res = await fetch('/api/github/webhook/events');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data?.jobs)) setJobs(data.jobs);
      }
    } catch {
      // Non-fatal
    }
  }, []);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  const handleRunTelemetry = async () => {
    if (isAnalyzing) return;
    setIsAnalyzing(true);
    setErrorMsg(null);
    try {
      const { bundle: next } = await analyzeRepositoryBundle(currentRepo);
      setBundle(next);
      await fetchJobs();
    } catch (err: any) {
      setErrorMsg(normalizeErrorMessage(err?.message, 'Unable to compute analytics for repository.'));
    } finally {
      setIsAnalyzing(false);
    }
  };

  const languageData: BarDatum[] = useMemo(() => {
    const langs = bundle?.index?.languages || [];
    return langs.slice(0, 6).map((l, idx) => ({
      name: l.name,
      value: l.fileCount,
      color: CHART_SERIES_COLORS[idx % CHART_SERIES_COLORS.length],
      meta: `${l.percentage}% of codebase`,
    }));
  }, [bundle?.index?.languages]);

  const symbolKindData: BarDatum[] = useMemo(() => {
    const symbols = bundle?.intelligence?.symbols || [];
    const counts = new Map<string, number>();
    symbols.forEach((s) => counts.set(s.kind, (counts.get(s.kind) || 0) + 1));
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([kind, count]) => ({
        name: kind,
        value: count,
        color: CHART_TOKENS.primary,
      }));
  }, [bundle?.intelligence?.symbols]);

  const securitySeverityData: BarDatum[] = useMemo(() => {
    const s = bundle?.security?.summary?.findingsBySeverity;
    if (!s) return [];
    return [
      { name: 'Critical', value: s.critical, color: SEVERITY_CHART_COLORS.critical },
      { name: 'High', value: s.high, color: SEVERITY_CHART_COLORS.high },
      { name: 'Medium', value: s.medium, color: SEVERITY_CHART_COLORS.medium },
      { name: 'Low', value: s.low, color: SEVERITY_CHART_COLORS.low },
      { name: 'Info', value: s.info, color: SEVERITY_CHART_COLORS.info },
    ];
  }, [bundle?.security?.summary?.findingsBySeverity]);

  const webhookStatusData: BarDatum[] = useMemo(() => {
    if (jobs.length === 0) return [];
    const counts: Record<string, number> = {
      completed: 0,
      processing: 0,
      queued: 0,
      failed: 0,
      duplicate: 0,
    };
    jobs.forEach((j) => {
      if (j.status in counts) counts[j.status] += 1;
    });
    return [
      { name: 'Completed', value: counts.completed, color: JOB_STATUS_CHART_COLORS.completed },
      { name: 'Processing', value: counts.processing, color: JOB_STATUS_CHART_COLORS.processing },
      { name: 'Queued', value: counts.queued, color: JOB_STATUS_CHART_COLORS.queued },
      { name: 'Failed', value: counts.failed, color: JOB_STATUS_CHART_COLORS.failed },
      { name: 'Duplicate', value: counts.duplicate, color: JOB_STATUS_CHART_COLORS.duplicate },
    ];
  }, [jobs]);

  const eng = bundle?.engineering;

  return (
    <DashboardLayout
      activeSection="analytics"
      currentRepo={currentRepo}
      onSelectRepo={(r) => setCurrentRepo(r)}
      onRefresh={fetchJobs}
    >
      <div className="space-y-6 stagger-fade-up">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-heading-xl text-text-primary">Observability &amp; Analytics</h1>
            <p className="text-body-sm text-text-secondary mt-1">
              Real-time AST symbol breakdown, engineering posture, security severity, and webhook execution metrics.
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <Button
              variant="outline"
              size="md"
              onClick={fetchJobs}
              leftIcon={<RefreshCw size={14} />}
            >
              Sync queue
            </Button>
            <Button
              variant="primary"
              size="md"
              isLoading={isAnalyzing}
              onClick={handleRunTelemetry}
              leftIcon={!isAnalyzing ? <Play size={14} /> : undefined}
            >
              {isAnalyzing ? 'Collecting...' : bundle ? 'Refresh analytics' : 'Analyze repository'}
            </Button>
          </div>
        </div>

        {errorMsg && (
          <InlineAlert tone="error" message={errorMsg} onDismiss={() => setErrorMsg(null)} />
        )}

        {/* Engineering Summary Matrix */}
        {eng && (
          <section className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="p-4 rounded-lg bg-surface border border-border space-y-1">
              <span className="text-caption text-text-muted">Modularity score</span>
              <p className="text-heading-xl font-mono text-text-primary tabular-nums">
                {eng.architecture.modularityScore}/100
              </p>
              <Badge tone={eng.architecture.circularDependencies.length === 0 ? 'success' : 'warning'}>
                {eng.architecture.circularDependencies.length} circular cycles
              </Badge>
            </div>
            <div className="p-4 rounded-lg bg-surface border border-border space-y-1">
              <span className="text-caption text-text-muted">Average file size</span>
              <p className="text-heading-xl font-mono text-text-primary tabular-nums">
                {eng.maintainability.averageFileLoc} LOC
              </p>
              <span className="text-caption font-mono text-text-muted">
                {eng.maintainability.oversizedFilesCount} oversized (&gt;400 LOC)
              </span>
            </div>
            <div className="p-4 rounded-lg bg-surface border border-border space-y-1">
              <span className="text-caption text-text-muted">Testing coverage</span>
              <p className="text-heading-xl font-mono text-text-primary tabular-nums">
                {Math.round(eng.testing.testToFileRatio * 100)}%
              </p>
              <span className="text-caption font-mono text-text-muted">
                {eng.testing.totalTestFiles} test files
              </span>
            </div>
            <div className="p-4 rounded-lg bg-surface border border-border space-y-1">
              <span className="text-caption text-text-muted">Identified hotspots</span>
              <p className="text-heading-xl font-mono text-text-primary tabular-nums">
                {eng.hotspots.length}
              </p>
              <span className="text-caption font-mono text-text-muted">
                {eng.coupling.tightCouplingPairs.length} tight pairs
              </span>
            </div>
          </section>
        )}

        {/* 2x2 Analytical Charts Grid */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <TelemetryBarChart
            title="Language composition"
            subtitle={`File distribution for ${currentRepo}`}
            data={languageData}
            layout="vertical"
            valueSuffix=" files"
            emptyMessage="Click 'Analyze repository' to extract language distribution."
          />

          <TelemetryBarChart
            title="Extracted AST symbol kinds"
            subtitle="Parsed functions, classes, interfaces, types, and components"
            data={symbolKindData}
            emptyMessage="Click 'Analyze repository' to inspect AST symbol distribution."
          />

          <TelemetryBarChart
            title="Security findings by severity"
            subtitle="Deterministic 6-layer vulnerability and secret scan"
            data={securitySeverityData}
            emptyMessage="No security scan data loaded for this repository yet."
          />

          <TelemetryBarChart
            title="Webhook & background job pipeline"
            subtitle="Live delivery job statuses from /api/github/webhook/events"
            data={webhookStatusData}
            emptyMessage="No webhook deliveries received on this server instance yet."
          />
        </section>
      </div>
    </DashboardLayout>
  );
}

export default function AnalyticsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-bg p-8">
          <TelemetrySkeletonGrid rows={4} />
        </div>
      }
    >
      <AnalyticsContent />
    </Suspense>
  );
}
