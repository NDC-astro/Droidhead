'use client';

import React, { useState } from 'react';
import { MessageSquare, Trash2, X, MoreVertical, Download, Upload } from 'lucide-react';
import { cn, formatTimestamp } from '@/lib/utils';
import type { Conversation } from '@/lib/types';

interface SidebarProps {
  conversations: Conversation[];
  activeConversationId: string | null;
  isOpen: boolean;
  onClose: () => void;
  onSelectConversation: (id: string) => void;
  onDeleteConversation: (id: string) => void;
  onClearAll: () => void;
  onExport?: () => void;
  onImport?: (file: File) => void;
}

export function Sidebar({
  conversations,
  activeConversationId,
  isOpen,
  onClose,
  onSelectConversation,
  onDeleteConversation,
  onClearAll,
  onExport,
  onImport,
}: SidebarProps) {
  const [showMenu, setShowMenu] = useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleImportClick = () => {
    fileInputRef.current?.click();
    setShowMenu(false);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && onImport) {
      onImport(file);
    }
    // Reset input
    e.target.value = '';
  };

  return (
    <>
      {/* Backdrop for mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed lg:sticky top-0 left-0 z-40 h-screen lg:h-[calc(100vh-4rem)]',
          'w-80 bg-card border-r border-border',
          'transition-transform duration-300 ease-in-out',
          'flex flex-col',
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        {/* Sidebar header */}
        <div className="flex items-center justify-between p-4 border-b border-border">
          <h2 className="font-semibold text-lg">Conversations</h2>
          <div className="flex items-center gap-2">
            {/* Menu */}
            <div className="relative">
              <button
                onClick={() => setShowMenu(!showMenu)}
                className="btn btn-ghost p-2"
                aria-label="More options"
              >
                <MoreVertical className="w-4 h-4" />
              </button>

              {showMenu && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setShowMenu(false)}
                  />
                  <div className="absolute right-0 mt-2 w-48 bg-popover border border-border rounded-lg shadow-lg z-20 overflow-hidden">
                    <button
                      onClick={() => {
                        onExport?.();
                        setShowMenu(false);
                      }}
                      className="w-full flex items-center gap-2 px-4 py-2 hover:bg-muted text-sm transition-colors text-left"
                    >
                      <Download className="w-4 h-4" />
                      Export Chats
                    </button>
                    <button
                      onClick={handleImportClick}
                      className="w-full flex items-center gap-2 px-4 py-2 hover:bg-muted text-sm transition-colors text-left"
                    >
                      <Upload className="w-4 h-4" />
                      Import Chats
                    </button>
                    <div className="border-t border-border" />
                    <button
                      onClick={() => {
                        if (confirm('Are you sure you want to delete all conversations?')) {
                          onClearAll();
                        }
                        setShowMenu(false);
                      }}
                      className="w-full flex items-center gap-2 px-4 py-2 hover:bg-destructive/10 text-destructive text-sm transition-colors text-left"
                    >
                      <Trash2 className="w-4 h-4" />
                      Clear All
                    </button>
                  </div>
                </>
              )}
            </div>

            {/* Close button (mobile only) */}
            <button
              onClick={onClose}
              className="lg:hidden btn btn-ghost p-2"
              aria-label="Close sidebar"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Hidden file input */}
          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>

        {/* Conversations list */}
        <div className="flex-1 overflow-y-auto">
          {conversations.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full p-8 text-center">
              <MessageSquare className="w-12 h-12 text-muted-foreground mb-3" />
              <p className="text-sm text-muted-foreground">
                No conversations yet
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Start a new chat to begin
              </p>
            </div>
          ) : (
            <div className="p-2 space-y-1">
              {conversations.map((conversation) => (
                <ConversationItem
                  key={conversation.id}
                  conversation={conversation}
                  isActive={conversation.id === activeConversationId}
                  onSelect={() => {
                    onSelectConversation(conversation.id);
                    onClose(); // Close sidebar on mobile after selection
                  }}
                  onDelete={() => onDeleteConversation(conversation.id)}
                />
              ))}
            </div>
          )}
        </div>
      </aside>
    </>
  );
}

interface ConversationItemProps {
  conversation: Conversation;
  isActive: boolean;
  onSelect: () => void;
  onDelete: () => void;
}

function ConversationItem({
  conversation,
  isActive,
  onSelect,
  onDelete,
}: ConversationItemProps) {
  const [showDelete, setShowDelete] = useState(false);

  return (
    <div
      className={cn(
        'group relative rounded-lg transition-colors',
        isActive
          ? 'bg-muted'
          : 'hover:bg-muted/50'
      )}
      onMouseEnter={() => setShowDelete(true)}
      onMouseLeave={() => setShowDelete(false)}
    >
      <button
        onClick={onSelect}
        className="w-full text-left p-3 pr-10 focus-ring rounded-lg"
        aria-current={isActive ? 'page' : undefined}
      >
        <div className="flex items-start gap-2">
          <MessageSquare className="w-4 h-4 mt-0.5 flex-shrink-0 text-muted-foreground" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">
              {conversation.title}
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">
              {formatTimestamp(conversation.updatedAt)}
            </p>
          </div>
        </div>
      </button>

      {/* Delete button */}
      {showDelete && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            if (confirm('Are you sure you want to delete this conversation?')) {
              onDelete();
            }
          }}
          className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-md hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors focus-ring"
          aria-label="Delete conversation"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}