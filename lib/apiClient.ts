import type { ChatConfig } from './types';

export interface StreamCallbacks {
  onContent: (content: string) => void;
  onFinish: () => void;
  onError: (error: string) => void;
}

/**
 * Send a chat message and stream the response
 */
export async function streamChatCompletion(
  messages: Array<{ role: string; content: string }>,
  config: ChatConfig,
  callbacks: StreamCallbacks
): Promise<void> {
  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messages,
        config,
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || `HTTP ${response.status}`);
    }

    if (!response.body) {
      throw new Error('No response body');
    }

    // Read the stream
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const jsonStr = line.slice(6);
          
          try {
            const data = JSON.parse(jsonStr);
            
            if (data.error) {
              callbacks.onError(data.error);
              return;
            }
            
            if (data.content) {
              callbacks.onContent(data.content);
            }
            
            if (data.finished) {
              callbacks.onFinish();
              return;
            }
          } catch (e) {
            console.error('Failed to parse SSE data:', e);
          }
        }
      }
    }

    // If we exit the loop without finishing, call onFinish
    callbacks.onFinish();
  } catch (error) {
    console.error('Stream error:', error);
    callbacks.onError(
      error instanceof Error ? error.message : 'Failed to connect to API'
    );
  }
}

/**
 * Abort controller for cancelling streams
 */
export class StreamController {
  private controller: AbortController;
  
  constructor() {
    this.controller = new AbortController();
  }

  get signal() {
    return this.controller.signal;
  }

  abort() {
    this.controller.abort();
  }

  /**
   * Stream with abort capability
   */
  async stream(
    messages: Array<{ role: string; content: string }>,
    config: ChatConfig,
    callbacks: StreamCallbacks
  ): Promise<void> {
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages,
          config,
        }),
        signal: this.signal,
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || `HTTP ${response.status}`);
      }

      if (!response.body) {
        throw new Error('No response body');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const jsonStr = line.slice(6);
            
            try {
              const data = JSON.parse(jsonStr);
              
              if (data.error) {
                callbacks.onError(data.error);
                return;
              }
              
              if (data.content) {
                callbacks.onContent(data.content);
              }
              
              if (data.finished) {
                callbacks.onFinish();
                return;
              }
            } catch (e) {
              console.error('Failed to parse SSE data:', e);
            }
          }
        }
      }

      callbacks.onFinish();
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        // Stream was aborted - this is expected
        return;
      }
      
      console.error('Stream error:', error);
      callbacks.onError(
        error instanceof Error ? error.message : 'Failed to connect to API'
      );
    }
  }
}

/**
 * Test API connection
 */
export async function testConnection(
  provider: string = 'openai'
): Promise<{ success: boolean; error?: string }> {
  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messages: [{ role: 'user', content: 'Hello' }],
        config: {
          provider,
          model: provider === 'openai' ? 'gpt-5' : 'claude-sonnet-4-5',
          temperature: 0.7,
          maxTokens: 50,
        },
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      return { success: false, error: error.error || 'Connection failed' };
    }

    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Connection failed',
    };
  }
}