'use client';

import React, { useState } from 'react';
import { User, Bot, Copy, Check, RotateCcw, AlertCircle } from 'lucide-react';
import { MarkdownContent } from './MarkdownContent';
import { formatTimestamp, formatFullTimestamp, copyToClipboard, cn } from '@/lib/utils';
import type { Message } from '@/lib/types';

interface MessageBubbleProps {
  message: Message;
  onRetry?: () => void;
  showRetry?: boolean;
}

export function MessageBubble({ message, onRetry, showRetry }: MessageBubbleProps) {
  const [copied, setCopied] = useState(false);
  const [showFullTimestamp, setShowFullTimestamp] = useState(false);
  
  const isUser = message.role === 'user';
  const isSystem = message.role === 'system';
  const hasError = !!message.error;

  const handleCopyMessage = async () => {
    const success = await copyToClipboard(message.content);
    if (success) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // System messages (if any) - minimal styling
  if (isSystem) {
    return (
      <div className="flex justify-center my-4">
        <div className="px-4 py-2 rounded-lg bg-muted/50 text-xs text-muted-foreground max-w-md text-center">
          {message.content}
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        'group relative flex gap-4 animate-message-in',
        isUser ? 'flex-row-reverse' : 'flex-row'
      )}
    >
      {/* Avatar */}
      <div
        className={cn(
          'flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center',
          isUser
            ? 'bg-primary text-primary-foreground'
            : 'bg-muted text-muted-foreground'
        )}
      >
        {isUser ? (
          <User className="w-4 h-4" />
        ) : (
          <Bot className="w-4 h-4" />
        )}
      </div>

      {/* Message content */}
      <div className={cn('flex-1 min-w-0', isUser ? 'items-end' : 'items-start')}>
        {/* Header with role and timestamp */}
        <div
          className={cn(
            'flex items-center gap-2 mb-2',
            isUser ? 'justify-end' : 'justify-start'
          )}
        >
          <span className="text-sm font-semibold">
            {isUser ? 'You' : 'AI Assistant'}
          </span>
          <button
            onClick={() => setShowFullTimestamp(!showFullTimestamp)}
            className="text-xs text-muted-foreground hover:text-foreground transition-colors"
            title={formatFullTimestamp(message.timestamp)}
          >
            {showFullTimestamp
              ? formatFullTimestamp(message.timestamp)
              : formatTimestamp(message.timestamp)}
          </button>
        </div>

        {/* Message bubble */}
        <div
          className={cn(
            'rounded-2xl px-4 py-3 relative',
            isUser
              ? 'bg-[hsl(var(--user-message-bg))] text-[hsl(var(--user-message-fg))]'
              : 'bg-[hsl(var(--assistant-message-bg))] text-[hsl(var(--assistant-message-fg))] border border-border',
            hasError && 'border-destructive bg-destructive/5'
          )}
        >
          {/* Error indicator */}
          {hasError && (
            <div className="flex items-center gap-2 mb-3 text-destructive text-sm">
              <AlertCircle className="w-4 h-4" />
              <span className="font-medium">{message.error}</span>
            </div>
          )}

          {/* Streaming indicator */}
          {message.isStreaming ? (
            <div className="flex items-center gap-2">
              <div className="flex gap-1">
                <div className="w-2 h-2 bg-current rounded-full animate-bounce [animation-delay:-0.3s]" />
                <div className="w-2 h-2 bg-current rounded-full animate-bounce [animation-delay:-0.15s]" />
                <div className="w-2 h-2 bg-current rounded-full animate-bounce" />
              </div>
              <span className="text-sm text-muted-foreground">Thinking...</span>
            </div>
          ) : (
            <MarkdownContent content={message.content} />
          )}
        </div>

        {/* Actions */}
        {!message.isStreaming && (
          <div
            className={cn(
              'flex items-center gap-2 mt-2 opacity-0 group-hover:opacity-100 transition-opacity',
              isUser ? 'justify-end' : 'justify-start'
            )}
          >
            {/* Copy button */}
            <button
              onClick={handleCopyMessage}
              className="btn btn-ghost p-1.5 text-xs gap-1.5"
              aria-label="Copy message"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy</span>
                </>
              )}
            </button>

            {/* Retry button for failed assistant messages */}
            {showRetry && hasError && !isUser && onRetry && (
              <button
                onClick={onRetry}
                className="btn btn-ghost p-1.5 text-xs gap-1.5 text-destructive hover:text-destructive"
                aria-label="Retry message"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Retry</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Spacer for alignment */}
      <div className="w-8 flex-shrink-0" />
    </div>
  );
}