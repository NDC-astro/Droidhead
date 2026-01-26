// Core message types
export interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
  isStreaming?: boolean;
  error?: string;
}

// Conversation/thread types
export interface Conversation {
  id: string;
  title: string;
  messages: Message[];
  createdAt: Date;
  updatedAt: Date;
  systemPrompt?: string;
}

// API configuration types
export interface ChatConfig {
  provider?: 'openai' | 'anthropic';
  model: string;
  temperature: number;
  maxTokens: number;
  systemPrompt?: string;
}

// API request/response types
export interface ChatRequest {
  messages: Array<{
    role: 'user' | 'assistant' | 'system';
    content: string;
  }>;
  config: ChatConfig;
  conversationId?: string;
}

export interface ChatResponse {
  content: string;
  finished: boolean;
  error?: string;
}

// UI State types
export interface ChatState {
  conversations: Conversation[];
  activeConversationId: string | null;
  isStreaming: boolean;
  config: ChatConfig;
}

// Theme types
export type Theme = 'light' | 'dark';

// Storage types
export interface StorageMessage {
  id: string;
  role: string;
  content: string;
  timestamp: string;
  error?: string;
}

export interface StorageConversation {
  id: string;
  title: string;
  messages: StorageMessage[];
  createdAt: string;
  updatedAt: string;
  systemPrompt?: string;
}

// Default configuration
export const DEFAULT_CONFIG: ChatConfig = {
  provider: 'openai',
  model: 'gpt-5.2',
  temperature: 0.7,
  maxTokens: 2048,
  systemPrompt: 'You are a helpful AI assistant.',
};

// Error types
export class ChatError extends Error {
  constructor(
    message: string,
    public code?: string,
    public status?: number
  ) {
    super(message);
    this.name = 'ChatError';
  }
}