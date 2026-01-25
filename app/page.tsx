'use client';

import React, { useState, useEffect } from 'react';
import { Header } from '@/components/Header';
import { Sidebar } from '@/components/Sidebar';
import { ChatWindow } from '@/components/ChatWindow';
import { MessageBubble } from '@/components/MessageBubble';
import { storage } from '@/lib/storage';
import { generateId, generateConversationTitle } from '@/lib/utils';
import type { Conversation, Message } from '@/lib/types';
import { createSampleConversation } from '@/lib/testData';


export default function Home() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isStreaming, setIsStreaming] = useState(false);

  // Load conversations from storage on mount
  useEffect(() => {
    loadConversations();
  }, []);

  const loadConversations = async () => {
    try {
      const loaded = await storage.getAllConversations();
      setConversations(loaded);
      
      // Set active conversation to the most recent one
      if (loaded.length > 0 && !activeConversationId) {
        setActiveConversationId(loaded[0].id);
      }
    } catch (error) {
      console.error('Failed to load conversations:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const activeConversation = conversations.find(
    (c) => c.id === activeConversationId
  );

  const handleNewChat = () => {
    const newConversation: Conversation = {
      id: generateId(),
      title: 'New Conversation',
      messages: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    setConversations((prev) => [newConversation, ...prev]);
    setActiveConversationId(newConversation.id);
    
    // Save to storage
    storage.saveConversation(newConversation);
  };

  const handleSelectConversation = (id: string) => {
    setActiveConversationId(id);
  };

  const handleDeleteConversation = async (id: string) => {
    try {
      await storage.deleteConversation(id);
      setConversations((prev) => prev.filter((c) => c.id !== id));
      
      // If deleted conversation was active, switch to another
      if (id === activeConversationId) {
        const remaining = conversations.filter((c) => c.id !== id);
        setActiveConversationId(remaining.length > 0 ? remaining[0].id : null);
      }
    } catch (error) {
      console.error('Failed to delete conversation:', error);
    }
  };

  const handleClearAll = async () => {
    try {
      await storage.clearAllConversations();
      setConversations([]);
      setActiveConversationId(null);
    } catch (error) {
      console.error('Failed to clear conversations:', error);
    }
  };

  const handleExport = async () => {
    try {
      const data = await storage.exportData();
      const blob = new Blob([data], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ai-chat-backup-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Failed to export data:', error);
      alert('Failed to export conversations');
    }
  };

  const handleImport = async (file: File) => {
    try {
      const text = await file.text();
      await storage.importData(text);
      await loadConversations();
      alert('Conversations imported successfully');
    } catch (error) {
      console.error('Failed to import data:', error);
      alert('Failed to import conversations. Please check the file format.');
    }
  };

  const handleOpenSettings = () => {
    // TODO: Implement settings modal
    console.log('Open settings');
  };

  const handleRetryMessage = (messageId: string) => {
    // TODO: Implement retry logic in next step
    console.log('Retry message:', messageId);
  };

  const handleTest = async () => {
    const sample = createSampleConversation();
    await storage.saveConversation(sample);
    setConversations([sample]);
    setActiveConversationId(sample.id);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-linear-to-br from-primary to-primary/60 flex items-center justify-center animate-pulse">
            <span className="text-3xl text-primary-foreground font-bold">AI</span>
          </div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Sidebar */}
      <Sidebar
        conversations={conversations}
        activeConversationId={activeConversationId}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        onSelectConversation={handleSelectConversation}
        onDeleteConversation={handleDeleteConversation}
        onClearAll={handleClearAll}
        onExport={handleExport}
        onImport={handleImport}
      />

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header
          onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
          onNewChat={handleNewChat}
          onOpenSettings={handleOpenSettings}
          isSidebarOpen={isSidebarOpen}
        />

        <ChatWindow
          isEmpty={!activeConversation || activeConversation.messages.length === 0}
          isStreaming={isStreaming}
        >
          {activeConversation && activeConversation.messages.length > 0 && (
            <>
              {activeConversation.messages.map((message) => (
                <MessageBubble
                  key={message.id}
                  message={message}
                  onRetry={() => handleRetryMessage(message.id)}
                  showRetry={!!message.error}
                />
              ))}
            </>
          )}
        </ChatWindow>

        {/* Input bar placeholder - will be implemented in next step */}
        <div className="border-t border-border p-4 bg-background">
          <div className="max-w-3xl mx-auto">
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Type your message... (Input component coming in Step 5)"
                className="flex-1 px-4 py-3 rounded-lg border border-input bg-background focus-ring"
                disabled
              />
              <button onClick={handleTest}
                className="btn btn-primary px-6"
                
              >
                Send
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}