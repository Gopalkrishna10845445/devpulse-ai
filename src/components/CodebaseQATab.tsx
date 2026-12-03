'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Send, User, Bot, FileText, ChevronDown, ChevronUp } from 'lucide-react';
import { normalizeErrorMessage } from '@/lib/errorUtils';
import { Badge, Button } from './ui/Primitives';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  citations?: CitationItem[];
  confidence?: string | number;
  retrievedChunks?: RetrievedChunkItem[];
}

interface CitationItem {
  filePath?: string;
  file?: string;
  startLine?: number;
  endLine?: number;
  lineRange?: string;
  symbol?: string;
  snippet?: string;
  isValid?: boolean;
}

interface RetrievedChunkItem {
  filePath?: string;
  file?: string;
  startLine?: number;
  endLine?: number;
  symbolName?: string;
  content?: string;
  score?: number;
  matchReason?: string;
}

interface CodebaseQATabProps {
  initialRepoFullName?: string;
  repositoryUrl?: string;
  isIndexed?: boolean;
  onAskQuestion?: (question: string) => Promise<any>;
}

export const CodebaseQATab: React.FC<CodebaseQATabProps> = ({
  initialRepoFullName = 'Gopalkrishna10845445/devpulse-ai',
  repositoryUrl,
  isIndexed = true,
  onAskQuestion,
}) => {
  const effectiveRepo = initialRepoFullName || repositoryUrl || 'Gopalkrishna10845445/devpulse-ai';
  const [repoName, setRepoName] = useState(effectiveRepo);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [expandedChunks, setExpandedChunks] = useState<number | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setRepoName(effectiveRepo);
    setMessages([]);
    setInput('');
    setExpandedChunks(null);
  }, [effectiveRepo]);

  const suggestedPrompts = [
    'What is the high-level architecture of this project?',
    'Explain the authentication and session flow.',
    'List the main API routes and their purpose.',
    'What testing patterns and frameworks are used?',
  ];

  const handleSubmit = async (question: string) => {
    if (!question.trim() || isLoading) return;

    const userMessage: Message = { role: 'user', content: question };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      let result;
      if (onAskQuestion) {
        result = await onAskQuestion(question);
      } else {
        const res = await fetch('/api/repository/ask', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            repositoryId: repoName,
            question,
          }),
        });
        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(normalizeErrorMessage(errData?.error, 'Failed to ask question.'));
        }
        result = await res.json();
      }
      const assistantMessage: Message = {
        role: 'assistant',
        content: result?.answer || 'No answer available. Ensure the repository is indexed.',
        citations: result?.citations || [],
        confidence: result?.confidence,
        retrievedChunks: result?.retrievedChunks || [],
      };
      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: normalizeErrorMessage(
            err?.message,
            'Could not process your question. Verify repository ingestion status.'
          ),
        },
      ]);
    } finally {
      setIsLoading(false);
      setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 80);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-heading-lg text-text-primary">Grounded Codebase Q&amp;A</h2>
          <p className="text-body-sm text-text-secondary mt-0.5">
            Hybrid pgvector + BM25 retrieval grounded in indexed files with line-range citations.
          </p>
        </div>
        <Badge tone="neutral">{repoName}</Badge>
      </div>

      {/* Prompt Input */}
      <div className="bg-surface border border-border rounded-lg p-3">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSubmit(input);
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              isIndexed
                ? 'Ask a question about files, symbols, or architecture'
                : 'Index a repository first to enable Q&A'
            }
            aria-label="Ask a codebase question"
            disabled={!isIndexed || isLoading}
            className="flex-1 h-9 px-3 bg-surface-alt border border-border rounded-md text-body-sm text-text-primary outline-none placeholder:text-text-muted focus:border-primary disabled:opacity-50"
          />
          <Button
            type="submit"
            variant="primary"
            size="md"
            disabled={!input.trim() || isLoading || !isIndexed}
            isLoading={isLoading}
            aria-label="Send question"
            leftIcon={!isLoading ? <Send size={14} /> : undefined}
          >
            Ask
          </Button>
        </form>
      </div>

      {/* Suggested Prompts */}
      {messages.length === 0 && (
        <div className="bg-surface border border-border rounded-lg p-5 space-y-3">
          <p className="text-caption font-medium text-text-secondary">Suggested questions</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {suggestedPrompts.map((prompt, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSubmit(prompt)}
                disabled={!isIndexed || isLoading}
                className="p-3 rounded-md bg-surface-alt border border-border hover:border-border-strong text-left text-body-sm text-text-primary transition-colors disabled:opacity-45 cursor-pointer"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Conversation Thread */}
      {messages.length > 0 && (
        <div className="space-y-4">
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`p-5 rounded-lg border space-y-3 ${
                msg.role === 'user'
                  ? 'bg-surface-alt border-border'
                  : 'bg-surface border-border'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  {msg.role === 'user' ? (
                    <User size={15} className="text-text-secondary" aria-hidden="true" />
                  ) : (
                    <Bot size={15} className="text-primary" aria-hidden="true" />
                  )}
                  <span className="text-caption font-semibold text-text-primary">
                    {msg.role === 'user' ? 'Question' : 'Grounded answer'}
                  </span>
                </div>
                {msg.confidence && (
                  <Badge tone="info">Confidence: {String(msg.confidence)}</Badge>
                )}
              </div>

              <div className="text-body-sm text-text-primary whitespace-pre-line leading-relaxed">
                {msg.content}
              </div>

              {msg.citations && msg.citations.length > 0 && (
                <div className="pt-2 border-t border-border space-y-2">
                  <p className="text-[11px] font-mono text-text-muted">Verified citations</p>
                  <div className="flex flex-wrap gap-2">
                    {msg.citations.map((c, cIdx) => (
                      <span
                        key={cIdx}
                        className="inline-flex items-center gap-1.5 px-2 py-1 rounded bg-surface-alt border border-border text-[11px] font-mono text-primary-ink"
                      >
                        <FileText size={12} aria-hidden="true" />
                        <span>
                          {c.filePath || c.file}
                          {c.startLine ? `:${c.startLine}-${c.endLine || c.startLine}` : ''}
                        </span>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {msg.retrievedChunks && msg.retrievedChunks.length > 0 && (
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => setExpandedChunks(expandedChunks === idx ? null : idx)}
                    className="inline-flex items-center gap-1 text-caption font-medium text-text-secondary hover:text-text-primary"
                  >
                    {expandedChunks === idx ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                    <span>
                      {expandedChunks === idx ? 'Hide' : 'Inspect'} {msg.retrievedChunks.length} retrieved chunks
                    </span>
                  </button>

                  {expandedChunks === idx && (
                    <div className="mt-2.5 space-y-2">
                      {msg.retrievedChunks.map((chunk, rIdx) => (
                        <div
                          key={rIdx}
                          className="p-3 rounded-md bg-surface-alt border border-border text-caption font-mono space-y-1"
                        >
                          <div className="flex items-center justify-between text-text-primary font-medium">
                            <span>
                              {chunk.filePath || chunk.file}
                              {chunk.startLine ? `:${chunk.startLine}-${chunk.endLine || chunk.startLine}` : ''}
                            </span>
                            {typeof chunk.score === 'number' && (
                              <span className="text-text-muted">score {chunk.score.toFixed(2)}</span>
                            )}
                          </div>
                          {chunk.content && (
                            <pre className="text-[11px] text-text-secondary overflow-x-auto max-h-36">
                              {chunk.content}
                            </pre>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>
      )}
    </div>
  );
};
