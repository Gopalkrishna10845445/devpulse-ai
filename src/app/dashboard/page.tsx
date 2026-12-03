'use client';

import React, { Suspense, useState, useEffect, useCallback } from 'react';
import dynamic from 'next/dynamic';
import { useRouter, useSearchParams } from 'next/navigation';
import { DashboardLayout } from '@/components/DashboardLayout';
import { NavSection } from '@/components/Sidebar';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { OverviewTab } from '@/components/OverviewTab';
import { TelemetrySkeletonGrid } from '@/components/ui/Primitives';

const AgentTab = dynamic(() => import('@/components/AgentTab').then((m) => m.AgentTab), {
  loading: () => <TelemetrySkeletonGrid rows={4} />,
});
const CodebaseIntelligenceTab = dynamic(
  () => import('@/components/CodebaseIntelligenceTab').then((m) => m.CodebaseIntelligenceTab),
  { loading: () => <TelemetrySkeletonGrid rows={5} /> }
);
const CodebaseQATab = dynamic(() => import('@/components/CodebaseQATab').then((m) => m.CodebaseQATab), {
  loading: () => <TelemetrySkeletonGrid rows={3} />,
});
const EngineeringIntelligenceTab = dynamic(
  () => import('@/components/EngineeringIntelligenceTab').then((m) => m.EngineeringIntelligenceTab),
  { loading: () => <TelemetrySkeletonGrid rows={4} /> }
);
const SecurityIntelligenceTab = dynamic(
  () => import('@/components/SecurityIntelligenceTab').then((m) => m.SecurityIntelligenceTab),
  { loading: () => <TelemetrySkeletonGrid rows={4} /> }
);
const PullRequestReviewTab = dynamic(
  () => import('@/components/PullRequestReviewTab').then((m) => m.PullRequestReviewTab),
  { loading: () => <TelemetrySkeletonGrid rows={3} /> }
);
const RepositoryEventsTab = dynamic(
  () => import('@/components/RepositoryEventsTab').then((m) => m.RepositoryEventsTab),
  { loading: () => <TelemetrySkeletonGrid rows={3} /> }
);
const RepositoryIngestionTab = dynamic(
  () => import('@/components/RepositoryIngestionTab').then((m) => m.RepositoryIngestionTab),
  { loading: () => <TelemetrySkeletonGrid rows={3} /> }
);
const SettingsTab = dynamic(() => import('@/components/SettingsTab').then((m) => m.SettingsTab), {
  loading: () => <TelemetrySkeletonGrid rows={3} />,
});

const VALID_SECTIONS: NavSection[] = [
  'overview',
  'agent',
  'codebase',
  'qa',
  'engineering',
  'security',
  'pullrequests',
  'events',
  'settings',
  'ingestion',
  'intelligence',
  'rag',
  'github',
  'skills',
  'aireview',
  'activity',
  'insights',
];

function DashboardWorkspaceContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const paramSection = searchParams.get('section') as NavSection | null;
  const paramRepo = searchParams.get('repo');

  const [activeSection, setActiveSection] = useState<NavSection>(
    paramSection && VALID_SECTIONS.includes(paramSection) ? paramSection : 'overview'
  );
  const [currentRepo, setCurrentRepo] = useState<string>(
    paramRepo || 'Gopalkrishna10845445/devpulse-ai'
  );
  const [refreshKey, setRefreshKey] = useState<number>(0);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  useEffect(() => {
    if (paramSection && VALID_SECTIONS.includes(paramSection)) {
      setActiveSection(paramSection);
    }
  }, [paramSection]);

  useEffect(() => {
    if (paramRepo) {
      setCurrentRepo(paramRepo);
    } else {
      try {
        const raw = window.localStorage.getItem('devpulse_workspace_prefs_v1');
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed?.defaultRepo) setCurrentRepo(parsed.defaultRepo);
        }
      } catch {
        // Ignore storage read error
      }
    }
  }, [paramRepo]);

  const updateUrl = useCallback(
    (nextSection: NavSection, nextRepo: string) => {
      const qs = new URLSearchParams();
      if (nextSection !== 'overview') qs.set('section', nextSection);
      if (nextRepo) qs.set('repo', nextRepo);
      const query = qs.toString();
      router.replace(query ? `/dashboard?${query}` : '/dashboard', { scroll: false });
    },
    [router]
  );

  const handleSelectSection = useCallback(
    (section: NavSection) => {
      setActiveSection(section);
      updateUrl(section, currentRepo);
    },
    [currentRepo, updateUrl]
  );

  const handleSelectRepo = useCallback(
    (repoFullName: string) => {
      setCurrentRepo(repoFullName);
      updateUrl(activeSection, repoFullName);
    },
    [activeSection, updateUrl]
  );

  const handleRefresh = useCallback(() => {
    setIsRefreshing(true);
    setRefreshKey((prev) => prev + 1);
    setTimeout(() => setIsRefreshing(false), 500);
  }, []);

  return (
    <ErrorBoundary fallbackTitle="DevPulse Workspace Exception">
      <DashboardLayout
        activeSection={activeSection}
        onSelectSection={handleSelectSection}
        currentRepo={currentRepo}
        onSelectRepo={handleSelectRepo}
        onRefresh={handleRefresh}
        isRefreshing={isRefreshing}
      >
        {activeSection === 'overview' && (
          <div className="stagger-fade-up" key={`overview-${currentRepo}-${refreshKey}`}>
            <ErrorBoundary fallbackTitle="Overview Error">
              <OverviewTab
                onNavigateSection={handleSelectSection}
                currentRepo={currentRepo}
                onSelectRepo={handleSelectRepo}
              />
            </ErrorBoundary>
          </div>
        )}

        {activeSection === 'agent' && (
          <div className="stagger-fade-up" key={`agent-${currentRepo}-${refreshKey}`}>
            <ErrorBoundary fallbackTitle="Agent Workspace Error">
              <AgentTab initialRepoFullName={currentRepo} />
            </ErrorBoundary>
          </div>
        )}

        {activeSection === 'ingestion' && (
          <div className="stagger-fade-up" key={`ingestion-${currentRepo}-${refreshKey}`}>
            <ErrorBoundary fallbackTitle="Repository Ingestion Error">
              <RepositoryIngestionTab initialRepoFullName={currentRepo} />
            </ErrorBoundary>
          </div>
        )}

        {(activeSection === 'codebase' || activeSection === 'intelligence') && (
          <div className="stagger-fade-up" key={`codebase-${currentRepo}-${refreshKey}`}>
            <ErrorBoundary fallbackTitle="Codebase Intelligence Error">
              <CodebaseIntelligenceTab initialRepoFullName={currentRepo} />
            </ErrorBoundary>
          </div>
        )}

        {(activeSection === 'qa' || activeSection === 'rag') && (
          <div className="stagger-fade-up" key={`qa-${currentRepo}-${refreshKey}`}>
            <ErrorBoundary fallbackTitle="Q&A Workspace Error">
              <CodebaseQATab initialRepoFullName={currentRepo} />
            </ErrorBoundary>
          </div>
        )}

        {(activeSection === 'engineering' ||
          activeSection === 'github' ||
          activeSection === 'skills' ||
          activeSection === 'aireview' ||
          activeSection === 'activity' ||
          activeSection === 'insights') && (
          <div className="stagger-fade-up" key={`engineering-${currentRepo}-${refreshKey}`}>
            <ErrorBoundary fallbackTitle="Engineering Intelligence Error">
              <EngineeringIntelligenceTab initialRepoFullName={currentRepo} />
            </ErrorBoundary>
          </div>
        )}

        {activeSection === 'security' && (
          <div className="stagger-fade-up" key={`security-${currentRepo}-${refreshKey}`}>
            <ErrorBoundary fallbackTitle="Security Intelligence Error">
              <SecurityIntelligenceTab initialRepoFullName={currentRepo} />
            </ErrorBoundary>
          </div>
        )}

        {activeSection === 'pullrequests' && (
          <div className="stagger-fade-up" key={`pullrequests-${currentRepo}-${refreshKey}`}>
            <ErrorBoundary fallbackTitle="Pull Request Review Error">
              <PullRequestReviewTab initialRepoFullName={currentRepo} />
            </ErrorBoundary>
          </div>
        )}

        {activeSection === 'events' && (
          <div className="stagger-fade-up" key={`events-${refreshKey}`}>
            <ErrorBoundary fallbackTitle="Events Stream Error">
              <RepositoryEventsTab />
            </ErrorBoundary>
          </div>
        )}

        {activeSection === 'settings' && (
          <div className="stagger-fade-up" key={`settings-${refreshKey}`}>
            <ErrorBoundary fallbackTitle="Settings Error">
              <SettingsTab />
            </ErrorBoundary>
          </div>
        )}
      </DashboardLayout>
    </ErrorBoundary>
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-bg p-8">
          <TelemetrySkeletonGrid rows={4} />
        </div>
      }
    >
      <DashboardWorkspaceContent />
    </Suspense>
  );
}
