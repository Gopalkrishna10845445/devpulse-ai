'use client';

import React, { useState } from 'react';
import { CodeFixProposal } from '@/lib/fixes/types';
import {
  AlertTriangle,
  Shield,
  Terminal,
  Wrench,
  X,
} from 'lucide-react';
import { DiffViewer } from './DiffViewer';
import { normalizeErrorMessage } from '@/lib/errorUtils';
import { Badge, Button, Dialog, InlineAlert } from './ui/Primitives';

interface CodeFixProposalModalProps {
  proposal: CodeFixProposal | null;
  isOpen?: boolean;
  onClose: () => void;
  onApprove?: (proposalId: string) => Promise<void>;
  onReject?: (proposalId: string, reason?: string) => Promise<void>;
  onApply?: (proposalId: string) => Promise<void>;
}

export const CodeFixProposalModal: React.FC<CodeFixProposalModalProps> = ({
  proposal,
  isOpen = true,
  onClose,
  onApprove,
  onReject,
  onApply,
}) => {
  const [activeView, setActiveView] = useState<'diff' | 'before_after' | 'validation'>('diff');
  const [isProcessing, setIsProcessing] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [showRejectInput, setShowRejectInput] = useState(false);
  const [confirmApply, setConfirmApply] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  if (!isOpen || !proposal) return null;

  const handleApprove = async () => {
    if (!onApprove) return;
    setIsProcessing(true);
    setActionError(null);
    try {
      await onApprove(proposal.id);
    } catch (err: any) {
      setActionError(normalizeErrorMessage(err?.message, 'Failed to approve proposal.'));
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReject = async () => {
    if (!onReject) return;
    setIsProcessing(true);
    setActionError(null);
    try {
      await onReject(proposal.id, rejectionReason.trim() || undefined);
      setShowRejectInput(false);
    } catch (err: any) {
      setActionError(normalizeErrorMessage(err?.message, 'Failed to reject proposal.'));
    } finally {
      setIsProcessing(false);
    }
  };

  const handleApply = async () => {
    if (!onApply || !confirmApply) return;
    setIsProcessing(true);
    setActionError(null);
    try {
      await onApply(proposal.id);
    } catch (err: any) {
      setActionError(normalizeErrorMessage(err?.message, 'Failed to apply proposal.'));
    } finally {
      setIsProcessing(false);
    }
  };

  const getStatusBadge = () => {
    switch (proposal.status) {
      case 'applied':
        return <Badge tone="success">Applied</Badge>;
      case 'approved':
        return <Badge tone="primary">Approved</Badge>;
      case 'rejected':
        return <Badge tone="danger">Rejected</Badge>;
      case 'stale':
        return <Badge tone="warning">Stale</Badge>;
      case 'failed':
        return <Badge tone="danger">Validation failed</Badge>;
      case 'proposed':
      default:
        return <Badge tone="neutral">Proposed</Badge>;
    }
  };

  return (
    <Dialog isOpen={isOpen} onClose={onClose} titleId="fix-proposal-title" maxWidthClass="max-w-3xl">
      {/* Header */}
      <div className="px-5 py-4 border-b border-border flex items-start justify-between gap-4">
        <div className="space-y-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <Wrench size={15} className="text-primary" aria-hidden="true" />
            <span className="font-semibold text-caption text-text-secondary">
              Code fix proposal
            </span>
            {getStatusBadge()}
          </div>
          <h3 id="fix-proposal-title" className="text-heading-md text-text-primary">
            {proposal.title}
          </h3>
          <p className="text-caption font-mono text-text-muted truncate">
            {proposal.targetFile} {proposal.startLine ? `(Line ${proposal.startLine})` : ''}
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close proposal dialog"
          className="p-1.5 rounded-md text-text-muted hover:text-text-primary hover:bg-surface-alt transition-colors"
        >
          <X size={18} />
        </button>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto p-5 space-y-4 thin-scrollbar">
        {actionError && (
          <InlineAlert tone="error" message={actionError} onDismiss={() => setActionError(null)} />
        )}

        {proposal.warnings && proposal.warnings.length > 0 && (
          <div className="p-3.5 rounded-lg bg-warning-soft border border-warning-border text-body-sm text-warning-text space-y-1">
            <div className="flex items-center gap-1.5 font-semibold text-caption">
              <AlertTriangle size={14} aria-hidden="true" />
              <span>Remediation notice</span>
            </div>
            <ul className="list-disc list-inside text-caption space-y-0.5">
              {proposal.warnings.map((w, i) => (
                <li key={i}>{w}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="space-y-1.5">
          <p className="text-body-sm text-text-secondary leading-relaxed">{proposal.explanation}</p>
          <p className="text-caption text-text-muted">
            <strong className="text-text-primary font-medium">Rationale: </strong>
            {proposal.rationale}
          </p>
        </div>

        {/* View Tabs */}
        <div role="tablist" aria-label="Proposal inspection views" className="border-b border-border flex gap-4">
          {[
            { id: 'diff' as const, label: 'Unified diff' },
            { id: 'before_after' as const, label: 'Before / after' },
            { id: 'validation' as const, label: 'Validation checks' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeView === tab.id}
              onClick={() => setActiveView(tab.id)}
              className={`pb-2.5 text-body-sm font-medium border-b-2 transition-colors ${
                activeView === tab.id
                  ? 'border-primary text-primary'
                  : 'border-transparent text-text-muted hover:text-text-primary'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeView === 'diff' && <DiffViewer diff={proposal.unifiedDiff} />}

        {activeView === 'before_after' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="rounded-lg border border-border bg-surface-alt overflow-hidden">
              <div className="px-3 py-1.5 border-b border-border bg-surface text-[11px] font-mono font-semibold text-semantic-red">
                Before
              </div>
              <pre className="p-3 text-[12px] font-mono text-text-secondary overflow-x-auto max-h-72">
                {proposal.beforeCode || 'No original snippet available'}
              </pre>
            </div>
            <div className="rounded-lg border border-border bg-surface-alt overflow-hidden">
              <div className="px-3 py-1.5 border-b border-border bg-surface text-[11px] font-mono font-semibold text-semantic-green">
                After
              </div>
              <pre className="p-3 text-[12px] font-mono text-text-primary overflow-x-auto max-h-72">
                {proposal.afterCode}
              </pre>
            </div>
          </div>
        )}

        {activeView === 'validation' && (
          <div className="space-y-3">
            <div className="p-3.5 rounded-lg bg-surface-alt border border-border space-y-2 text-caption">
              <div className="flex justify-between">
                <span className="text-text-muted">Diff SHA-256 hash</span>
                <span className="font-mono text-text-primary">{proposal.diffHash.slice(0, 16)}...</span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-muted">Base commit SHA</span>
                <span className="font-mono text-text-primary">{proposal.commitSha}</span>
              </div>
            </div>

            <div className="space-y-2">
              {proposal.validationPlan?.map((item, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-md bg-surface-alt border border-border space-y-1.5 text-caption"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Terminal size={13} className="text-text-muted" aria-hidden="true" />
                      <span className="font-medium text-text-primary">{item.description}</span>
                    </div>
                    <Badge tone="neutral">{item.type.toUpperCase()}</Badge>
                  </div>
                  {item.command && (
                    <div className="text-[11px] font-mono text-text-secondary bg-surface px-2.5 py-1.5 rounded border border-border">
                      {item.command}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Footer Actions */}
      <div className="px-5 py-4 border-t border-border bg-surface-alt flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="text-caption text-text-muted flex items-center gap-1.5">
          <Shield size={13} className="text-semantic-green" aria-hidden="true" />
          <span>Human approval required before write execution</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {proposal.status === 'proposed' && (
            <>
              {showRejectInput ? (
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="Reason for rejection"
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    className="h-8 px-2.5 text-caption bg-surface border border-border rounded-md"
                  />
                  <Button variant="danger" size="sm" onClick={handleReject} isLoading={isProcessing}>
                    Confirm reject
                  </Button>
                </div>
              ) : (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowRejectInput(true)}
                  disabled={isProcessing}
                >
                  Reject
                </Button>
              )}

              {onApprove && (
                <Button variant="primary" size="sm" onClick={handleApprove} isLoading={isProcessing}>
                  Approve patch
                </Button>
              )}
            </>
          )}

          {proposal.status === 'approved' && onApply && (
            <div className="flex items-center gap-3">
              <label className="flex items-center gap-1.5 text-caption text-text-primary cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={confirmApply}
                  onChange={(e) => setConfirmApply(e.target.checked)}
                  className="rounded border-border text-primary focus:ring-primary"
                />
                <span>Confirm diff application</span>
              </label>
              <Button
                variant="primary"
                size="sm"
                onClick={handleApply}
                disabled={!confirmApply || isProcessing}
                isLoading={isProcessing}
              >
                Apply patch
              </Button>
            </div>
          )}

          {(proposal.status === 'applied' || proposal.status === 'rejected') && (
            <Button variant="outline" size="sm" onClick={onClose}>
              Close
            </Button>
          )}
        </div>
      </div>
    </Dialog>
  );
};
