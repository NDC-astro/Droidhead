'use client';

import React from 'react';
import { Menu, Plus, Settings } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';
import { cn } from '@/lib/utils';

interface HeaderProps {
  onToggleSidebar?: () => void;
  onNewChat?: () => void;
  onOpenSettings?: () => void;
  isSidebarOpen?: boolean;
}

export function Header({
  onToggleSidebar,
  onNewChat,
  onOpenSettings,
  isSidebarOpen,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex h-16 items-center px-4 gap-4">
        {/* Mobile menu toggle */}
        <button
          onClick={onToggleSidebar}
          className={cn(
            'lg:hidden p-2 rounded-lg hover:bg-muted transition-colors focus-ring',
            isSidebarOpen && 'bg-muted'
          )}
          aria-label="Toggle sidebar"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Logo and title */}
        <div className="flex items-center gap-3 flex-1">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-lg">AI</span>
            </div>
            <h1 className="text-xl font-bold gradient-text hidden sm:block">
              AI Chat
            </h1>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          {/* New chat button */}
          <button
            onClick={onNewChat}
            className="btn btn-ghost p-2 gap-2 hidden sm:flex"
            aria-label="New chat"
          >
            <Plus className="w-5 h-5" />
            <span className="hidden md:inline">New Chat</span>
          </button>

          {/* Mobile new chat */}
          <button
            onClick={onNewChat}
            className="sm:hidden btn btn-ghost p-2"
            aria-label="New chat"
          >
            <Plus className="w-5 h-5" />
          </button>

          {/* Settings */}
          <button
            onClick={onOpenSettings}
            className="btn btn-ghost p-2"
            aria-label="Settings"
            title="Settings"
          >
            <Settings className="w-5 h-5" />
          </button>

          {/* Theme toggle */}
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}