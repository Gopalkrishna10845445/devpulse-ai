'use client';

import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface DiffViewerProps {
  diff: string;
  className?: string;
}

export const DiffViewer: React.FC<DiffViewerProps> = ({ diff, className = '' }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(diff);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  const lines = diff.split('\n');

  return (
    <div className={`relative rounded-lg border border-border bg-surface-alt font-mono text-[12px] overflow-hidden ${className}`}>
      <div className="flex items-center justify-between px-3 py-2 border-b border-border bg-surface text-caption text-text-muted">
        <span className="font-semibold text-text-primary text-[11px]">Unified diff</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 text-[11px] font-medium text-text-secondary hover:text-text-primary transition-colors cursor-pointer"
          aria-label="Copy diff to clipboard"
        >
          {copied ? (
            <>
              <Check size={12} className="text-semantic-green" />
              <span className="text-semantic-green">Copied</span>
            </>
          ) : (
            <>
              <Copy size={12} />
              <span>Copy diff</span>
            </>
          )}
        </button>
      </div>

      <div className="p-3 overflow-x-auto max-h-80 space-y-0.5 thin-scrollbar">
        {lines.map((line, idx) => {
          let lineStyle = 'text-text-secondary';
          let bgStyle = '';

          if (line.startsWith('---') || line.startsWith('+++')) {
            lineStyle = 'font-semibold text-text-primary';
          } else if (line.startsWith('@@')) {
            lineStyle = 'text-primary-ink font-semibold';
            bgStyle = 'bg-primary-soft -mx-3 px-3';
          } else if (line.startsWith('+')) {
            lineStyle = 'text-success-text';
            bgStyle = 'bg-success-soft -mx-3 px-3';
          } else if (line.startsWith('-')) {
            lineStyle = 'text-danger-text';
            bgStyle = 'bg-danger-soft -mx-3 px-3';
          }

          return (
            <div key={idx} className={`whitespace-pre font-mono leading-relaxed ${lineStyle} ${bgStyle}`}>
              {line || ' '}
            </div>
          );
        })}
      </div>
    </div>
  );
};
