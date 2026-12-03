import { RepositoryIndex } from '@/lib/repository/types';
import { CodebaseIntelligence } from '@/lib/intelligence/types';
import { EngineeringHealthReport } from '@/lib/engineering/types';
import { SecurityHealthReport } from '@/lib/security/types';
import { normalizeErrorMessage } from '@/lib/errorUtils';

export interface RepositoryWorkspaceBundle {
  repositoryId: string;
  analyzedAt: string;
  index?: RepositoryIndex;
  intelligence?: CodebaseIntelligence;
  engineering?: EngineeringHealthReport;
  security?: SecurityHealthReport;
}

const bundleCache = new Map<string, RepositoryWorkspaceBundle>();

export function getCachedRepositoryBundle(repositoryId: string): RepositoryWorkspaceBundle | null {
  if (!repositoryId) return null;
  return bundleCache.get(repositoryId.trim().toLowerCase()) || null;
}

export function setCachedRepositoryBundle(
  repositoryId: string,
  partial: Partial<RepositoryWorkspaceBundle>
): RepositoryWorkspaceBundle {
  const key = repositoryId.trim().toLowerCase();
  const existing = bundleCache.get(key) || {
    repositoryId: repositoryId.trim(),
    analyzedAt: new Date().toISOString(),
  };
  const next: RepositoryWorkspaceBundle = {
    ...existing,
    ...partial,
    repositoryId: repositoryId.trim(),
    analyzedAt: partial.analyzedAt || new Date().toISOString(),
  };
  bundleCache.set(key, next);
  return next;
}

export function getAllCachedRepositories(): RepositoryWorkspaceBundle[] {
  return Array.from(bundleCache.values());
}

/**
 * Runs a single repository ingestion first, then fans out AST, Engineering, and Security
 * analysis using the preloaded index to minimize GitHub API quota consumption.
 */
export async function analyzeRepositoryBundle(
  repositoryId: string,
  signal?: AbortSignal
): Promise<{ bundle: RepositoryWorkspaceBundle; errors: string[] }> {
  const trimmed = repositoryId.trim();
  const isHttp = trimmed.startsWith('http://') || trimmed.startsWith('https://');
  const hasSlash = trimmed.includes('/');

  const ingestRes = await fetch('/api/repository/ingest', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fullName: hasSlash && !isHttp ? trimmed : undefined,
      url: isHttp ? trimmed : undefined,
      owner: !hasSlash && !isHttp ? trimmed : undefined,
    }),
    signal,
  });

  const ingestJson = await ingestRes.json().catch(() => ({}));
  if (!ingestRes.ok || !ingestJson?.index) {
    throw new Error(
      normalizeErrorMessage(ingestJson?.error, `Failed to ingest repository ${trimmed}.`)
    );
  }

  const repoIndex: RepositoryIndex = ingestJson.index;
  const canonicalName = repoIndex.repository.fullName || trimmed;
  const errors: string[] = [];

  // Run Codebase Intelligence first so Engineering & Security can reuse preloadedIntelligence
  let intelligence: CodebaseIntelligence | undefined;
  try {
    const codeRes = await fetch('/api/codebase/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: canonicalName,
        index: repoIndex,
        forceRefresh: true,
      }),
      signal,
    });
    const codeJson = await codeRes.json().catch(() => ({}));
    if (codeRes.ok && codeJson?.intelligence) {
      intelligence = codeJson.intelligence;
    } else {
      errors.push(normalizeErrorMessage(codeJson?.error, 'Codebase AST analysis unavailable.'));
    }
  } catch (err: any) {
    if (err?.name === 'AbortError') throw err;
    errors.push(normalizeErrorMessage(err?.message, 'Codebase AST analysis failed.'));
  }

  // Parallel Engineering + Security analysis using preloaded artifacts
  const [engResult, secResult] = await Promise.allSettled([
    fetch('/api/repository/engineering', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        repositoryId: canonicalName,
        preloadedIndex: repoIndex,
        preloadedIntelligence: intelligence,
        refresh: true,
      }),
      signal,
    }).then(async (r) => ({ ok: r.ok, json: await r.json().catch(() => ({})) })),
    fetch('/api/repository/security', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        repositoryId: canonicalName,
        preloadedIndex: repoIndex,
        preloadedIntelligence: intelligence,
        refresh: true,
      }),
      signal,
    }).then(async (r) => ({ ok: r.ok, json: await r.json().catch(() => ({})) })),
  ]);

  let engineering: EngineeringHealthReport | undefined;
  if (engResult.status === 'fulfilled' && engResult.value.ok && engResult.value.json?.report) {
    engineering = engResult.value.json.report;
  } else if (engResult.status === 'fulfilled') {
    errors.push(normalizeErrorMessage(engResult.value.json?.error, 'Engineering audit unavailable.'));
  } else if (engResult.reason?.name !== 'AbortError') {
    errors.push(normalizeErrorMessage(engResult.reason?.message, 'Engineering audit failed.'));
  }

  let security: SecurityHealthReport | undefined;
  if (secResult.status === 'fulfilled' && secResult.value.ok && secResult.value.json?.report) {
    security = secResult.value.json.report;
  } else if (secResult.status === 'fulfilled') {
    errors.push(normalizeErrorMessage(secResult.value.json?.error, 'Security scan unavailable.'));
  } else if (secResult.reason?.name !== 'AbortError') {
    errors.push(normalizeErrorMessage(secResult.reason?.message, 'Security scan failed.'));
  }

  const bundle = setCachedRepositoryBundle(canonicalName, {
    repositoryId: canonicalName,
    analyzedAt: new Date().toISOString(),
    index: repoIndex,
    intelligence,
    engineering,
    security,
  });

  if (canonicalName.toLowerCase() !== trimmed.toLowerCase()) {
    setCachedRepositoryBundle(trimmed, bundle);
  }

  return { bundle, errors };
}
