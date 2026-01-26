'use client';

import React, { useState, useEffect } from 'react';
import { Header } from '@/components/Header';
import { Sidebar } from '@/components/Sidebar';
import { ChatWindow } from '@/components/ChatWindow';
import { MessageBubble } from '@/components/MessageBubble';
import { InputBar } from '@/components/InputBar';
import { storage } from '@/lib/storage';
import { generateId, generateConversationTitle } from '@/lib/utils';
import { StreamController } from '@/lib/apiClient';
import type { Conversation, Message } from '@/lib/types';
import { DEFAULT_CONFIG } from '@/lib/types';

export default function Home() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamController, setStreamController] = useState<StreamController | null>(null);
  const [chatConfig, setChatConfig] = useState(DEFAULT_CONFIG);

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

  const updateConversation = async (conversationId: string, updates: Partial<Conversation>) => {
    setConversations((prev) =>
      prev.map((c) =>
        c.id === conversationId
          ? { ...c, ...updates, updatedAt: new Date() }
          : c
      )
    );

    // Save to storage
    const updated = conversations.find((c) => c.id === conversationId);
    if (updated) {
      await storage.saveConversation({ ...updated, ...updates, updatedAt: new Date() });
    }
  };

  const addMessageToConversation = async (conversationId: string, message: Message) => {
    const conversation = conversations.find((c) => c.id === conversationId);
    if (!conversation) return;

    const updatedMessages = [...conversation.messages, message];
    
    // Update title if this is the first user message
    let newTitle = conversation.title;
    if (updatedMessages.length === 1 && message.role === 'user') {
      newTitle = generateConversationTitle(message.content);
    }

    await updateConversation(conversationId, {
      messages: updatedMessages,
      title: newTitle,
    });
  };

  const updateLastMessage = (conversationId: string, updates: Partial<Message>) => {
    setConversations((prev) =>
      prev.map((c) => {
        if (c.id !== conversationId) return c;
        
        const messages = [...c.messages];
        const lastIndex = messages.length - 1;
        if (lastIndex >= 0) {
          messages[lastIndex] = { ...messages[lastIndex], ...updates };
        }
        
        return { ...c, messages, updatedAt: new Date() };
      })
    );
  };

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

  const handleSendMessage = async (content: string, files?: File[]) => {
    if (!content.trim() && !files?.length) return;

    // Create or use active conversation
    let conversationId = activeConversationId;
    
    if (!conversationId) {
      // Create new conversation
      const newConversation: Conversation = {
        id: generateId(),
        title: 'New Conversation',
        messages: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      
      setConversations((prev) => [newConversation, ...prev]);
      setActiveConversationId(newConversation.id);
      await storage.saveConversation(newConversation);
      conversationId = newConversation.id;
    }

    // Add user message
    const userMessage: Message = {
      id: generateId(),
      role: 'user',
      content,
      timestamp: new Date(),
    };

    await addMessageToConversation(conversationId, userMessage);

    // Add streaming assistant message
    const assistantMessage: Message = {
      id: generateId(),
      role: 'assistant',
      content: '',
      timestamp: new Date(),
      isStreaming: true,
    };

    await addMessageToConversation(conversationId, assistantMessage);
    setIsStreaming(true);

    // Simulate API call with streaming
    try {
      await simulateStreamingResponse(conversationId, assistantMessage.id, content);
    } catch (error) {
      console.error('Failed to get response:', error);
      updateLastMessage(conversationId, {
        isStreaming: false,
        error: 'Failed to get response. Please try again.',
      });
    } finally {
      setIsStreaming(false);
    }
  };

  const simulateStreamingResponse = async (
    conversationId: string,
    messageId: string,
    userContent: string
  ) => {
    const conversation = conversations.find((c) => c.id === conversationId);
    if (!conversation) return;

    // Create new stream controller
    const controller = new StreamController();
    setStreamController(controller);

    // Prepare messages for API
    const apiMessages = conversation.messages
      .filter((m) => !m.isStreaming && !m.error)
      .map((m) => ({
        role: m.role,
        content: m.content,
      }));

    // Add system prompt if configured
    if (chatConfig.systemPrompt) {
      apiMessages.unshift({
        role: 'system',
        content: chatConfig.systemPrompt,
      });
    }

    let accumulated = '';

    try {
      await controller.stream(
        apiMessages,
        chatConfig,
        {
          onContent: (content: string) => {
            accumulated += content;
            updateLastMessage(conversationId, {
              content: accumulated,
            });
          },
          onFinish: () => {
            updateLastMessage(conversationId, {
              isStreaming: false,
            });
            
            // Save final state
            const conv = conversations.find((c) => c.id === conversationId);
            if (conv) {
              storage.saveConversation(conv);
            }
          },
          onError: (error: string) => {
            updateLastMessage(conversationId, {
              isStreaming: false,
              error: error || 'Failed to get response',
            });
          },
        }
      );
    } catch (error) {
      console.error('Stream error:', error);
      updateLastMessage(conversationId, {
        isStreaming: false,
        error: error instanceof Error ? error.message : 'Failed to get response',
      });
    } finally {
      setStreamController(null);
    }
  };

  const handleStopGeneration = () => {
    if (!activeConversationId) return;
    
    // Abort the stream
    if (streamController) {
      streamController.abort();
    }
    
    // Stop streaming
    setIsStreaming(false);
    
    const currentMessage = activeConversation?.messages[activeConversation.messages.length - 1];
    const currentContent = currentMessage?.content || '';
    
    updateLastMessage(activeConversationId, {
      isStreaming: false,
      content: currentContent + (currentContent ? '\n\n' : '') + '[Generation stopped by user]',
    });
  };

  const handleRetryMessage = async (messageId: string) => {
    if (!activeConversation) return;

    // Find the message and the user message before it
    const messageIndex = activeConversation.messages.findIndex((m) => m.id === messageId);
    if (messageIndex <= 0) return;

    const userMessage = activeConversation.messages[messageIndex - 1];
    if (userMessage.role !== 'user') return;

    // Remove failed message
    const updatedMessages = activeConversation.messages.filter((_, i) => i !== messageIndex);
    await updateConversation(activeConversation.id, {
      messages: updatedMessages,
    });

    // Retry with the same user message
    await handleSendMessage(userMessage.content);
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

        <InputBar
          onSendMessage={handleSendMessage}
          onStopGeneration={handleStopGeneration}
          isStreaming={isStreaming}
          disabled={isLoading}
          showTokenCount={true}
          allowAttachments={true}
        />
      </div>
    </div>
  );
}