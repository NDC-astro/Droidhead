'use client';

import React, { useRef, useEffect, useState } from 'react';
import { ArrowDown, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ChatWindowProps {
  children: React.ReactNode;
  isStreaming?: boolean;
  isEmpty?: boolean;
}

export function ChatWindow({ children, isStreaming, isEmpty }: ChatWindowProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [showScrollButton, setShowScrollButton] = useState(false);
  const [isNearBottom, setIsNearBottom] = useState(true);

  // Auto-scroll to bottom when new messages arrive (if already near bottom)
  useEffect(() => {
    if (isNearBottom && scrollRef.current) {
      scrollToBottom();
    }
  }, [children, isNearBottom]);

  // Check if user is near bottom of chat
  const handleScroll = () => {
    if (!scrollRef.current) return;

    const { scrollTop, scrollHeight, clientHeight } = scrollRef.current;
    const distanceFromBottom = scrollHeight - scrollTop - clientHeight;
    const nearBottom = distanceFromBottom < 100;

    setIsNearBottom(nearBottom);
    setShowScrollButton(!nearBottom && scrollHeight > clientHeight);
  };

  const scrollToBottom = () => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: 'smooth',
    });
  };

  return (
    <div className="relative flex-1 flex flex-col overflow-hidden">
      {/* Messages container */}
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto px-4 py-6"
      >
        <div className="max-w-3xl mx-auto space-y-6">
          {isEmpty ? (
            <EmptyState />
          ) : (
            children
          )}
        </div>
      </div>

      {/* Scroll to bottom button */}
      {showScrollButton && (
        <button
          onClick={scrollToBottom}
          className={cn(
            'absolute bottom-24 right-8',
            'p-3 rounded-full bg-primary text-primary-foreground',
            'shadow-lg hover:shadow-xl transition-all duration-200',
            'focus-ring z-10',
            'animate-in fade-in slide-in-from-bottom-2'
          )}
          aria-label="Scroll to bottom"
        >
          <ArrowDown className="w-5 h-5" />
        </button>
      )}

      {/* Streaming indicator */}
      {isStreaming && (
        <div className="absolute bottom-20 left-1/2 -translate-x-1/2 z-10">
          <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-muted border border-border shadow-sm">
            <Loader2 className="w-4 h-4 animate-spin text-primary" />
            <span className="text-sm text-muted-foreground">AI is thinking...</span>
          </div>
        </div>
      )}
    </div>
  );
}

function EmptyState() {
  const suggestions = [
    {
      title: '💡 Explain a concept',
      prompt: 'Explain quantum computing in simple terms',
    },
    {
      title: '✍️ Write content',
      prompt: 'Write a professional email about project updates',
    },
    {
      title: '🔍 Analyze data',
      prompt: 'Help me understand this data and find insights',
    },
    {
      title: '🐛 Debug code',
      prompt: 'Help me debug this code snippet',
    },
  ];

  return (
    <div className="flex flex-col items-center justify-center min-h-full py-12">
      {/* Welcome message */}
      <div className="text-center mb-12">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-linear-to-br from-primary to-primary/60 mb-4">
          <span className="text-3xl text-primary-foreground font-bold">AI</span>
        </div>
        <h1 className="text-3xl font-bold mb-2 gradient-text">
          Welcome to DroidHead Chat
        </h1>
        <p className="text-muted-foreground text-lg">
          How can I help you today?
        </p>
      </div>

      {/* Suggestion cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full max-w-2xl">
        {suggestions.map((suggestion, idx) => (
          <button
            key={idx}
            className={cn(
              'group p-4 rounded-xl border border-border',
              'bg-card hover:bg-muted/50',
              'transition-all duration-200',
              'hover:shadow-md hover:scale-[1.02]',
              'focus-ring text-left'
            )}
            onClick={() => {
              // This will be handled by parent component
              console.log('Suggestion clicked:', suggestion.prompt);
            }}
          >
            <div className="font-medium mb-1 text-sm">{suggestion.title}</div>
            <div className="text-sm text-muted-foreground group-hover:text-foreground transition-colors">
              {suggestion.prompt}
            </div>
          </button>
        ))}
      </div>

      {/* Feature highlights */}
      <div className="mt-12 flex flex-wrap justify-center gap-6 text-sm text-muted-foreground">
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-primary" />
          Markdown support
        </div>
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-primary" />
          Code highlighting
        </div>
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-primary" />
          Conversation history
        </div>
      </div>
    </div>
  );
}