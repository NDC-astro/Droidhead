import { openDB, DBSchema, IDBPDatabase } from 'idb';
import type { Conversation, StorageConversation } from './types';
import { serializeConversation, deserializeConversation } from './utils';

// IndexedDB Schema
interface ChatDB extends DBSchema {
  conversations: {
    key: string;
    value: StorageConversation;
    indexes: { 'by-date': Date };
  };
  settings: {
    key: string;
    value: any;
  };
}

const DB_NAME = 'ai-chat-db';
const DB_VERSION = 1;

class ChatStorage {
  private dbPromise: Promise<IDBPDatabase<ChatDB>> | null = null;

  /**
   * Initialize the database
   */
  private async getDB(): Promise<IDBPDatabase<ChatDB>> {
    if (!this.dbPromise) {
      this.dbPromise = openDB<ChatDB>(DB_NAME, DB_VERSION, {
        upgrade(db) {
          // Create conversations store
          if (!db.objectStoreNames.contains('conversations')) {
            const conversationStore = db.createObjectStore('conversations', {
              keyPath: 'id',
            });
            conversationStore.createIndex('by-date', 'updatedAt');
          }

          // Create settings store
          if (!db.objectStoreNames.contains('settings')) {
            db.createObjectStore('settings');
          }
        },
      });
    }
    return this.dbPromise;
  }

  /**
   * Save a conversation
   */
  async saveConversation(conversation: Conversation): Promise<void> {
    try {
      const db = await this.getDB();
      const serialized = serializeConversation(conversation);
      await db.put('conversations', serialized);
    } catch (error) {
      console.error('Failed to save conversation:', error);
      throw new Error('Failed to save conversation');
    }
  }

  /**
   * Get a conversation by ID
   */
  async getConversation(id: string): Promise<Conversation | null> {
    try {
      const db = await this.getDB();
      const stored = await db.get('conversations', id);
      return stored ? deserializeConversation(stored) : null;
    } catch (error) {
      console.error('Failed to get conversation:', error);
      return null;
    }
  }

  /**
   * Get all conversations sorted by date
   */
  async getAllConversations(): Promise<Conversation[]> {
    try {
      const db = await this.getDB();
      const stored = await db.getAllFromIndex('conversations', 'by-date');
      // Sort by most recent first
      return stored
        .map(deserializeConversation)
        .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
    } catch (error) {
      console.error('Failed to get conversations:', error);
      return [];
    }
  }

  /**
   * Delete a conversation
   */
  async deleteConversation(id: string): Promise<void> {
    try {
      const db = await this.getDB();
      await db.delete('conversations', id);
    } catch (error) {
      console.error('Failed to delete conversation:', error);
      throw new Error('Failed to delete conversation');
    }
  }

  /**
   * Delete all conversations
   */
  async clearAllConversations(): Promise<void> {
    try {
      const db = await this.getDB();
      const tx = db.transaction('conversations', 'readwrite');
      await tx.objectStore('conversations').clear();
      await tx.done;
    } catch (error) {
      console.error('Failed to clear conversations:', error);
      throw new Error('Failed to clear conversations');
    }
  }

  /**
   * Save a setting
   */
  async saveSetting(key: string, value: any): Promise<void> {
    try {
      const db = await this.getDB();
      await db.put('settings', value, key);
    } catch (error) {
      console.error('Failed to save setting:', error);
      throw new Error('Failed to save setting');
    }
  }

  /**
   * Get a setting
   */
  async getSetting<T>(key: string, defaultValue?: T): Promise<T | undefined> {
    try {
      const db = await this.getDB();
      const value = await db.get('settings', key);
      return value !== undefined ? value : defaultValue;
    } catch (error) {
      console.error('Failed to get setting:', error);
      return defaultValue;
    }
  }

  /**
   * Export all data as JSON
   */
  async exportData(): Promise<string> {
    try {
      const conversations = await this.getAllConversations();
      const db = await this.getDB();
      const settingsKeys = await db.getAllKeys('settings');
      const settings: Record<string, any> = {};
      
      for (const key of settingsKeys) {
        settings[key] = await db.get('settings', key);
      }

      return JSON.stringify(
        {
          version: DB_VERSION,
          exportDate: new Date().toISOString(),
          conversations: conversations.map(serializeConversation),
          settings,
        },
        null,
        2
      );
    } catch (error) {
      console.error('Failed to export data:', error);
      throw new Error('Failed to export data');
    }
  }

  /**
   * Import data from JSON
   */
  async importData(jsonData: string): Promise<void> {
    try {
      const data = JSON.parse(jsonData);
      const db = await this.getDB();

      // Import conversations
      if (data.conversations && Array.isArray(data.conversations)) {
        const tx = db.transaction('conversations', 'readwrite');
        for (const conv of data.conversations) {
          await tx.store.put(conv);
        }
        await tx.done;
      }

      // Import settings
      if (data.settings && typeof data.settings === 'object') {
        const tx = db.transaction('settings', 'readwrite');
        for (const [key, value] of Object.entries(data.settings)) {
          await tx.store.put(value, key);
        }
        await tx.done;
      }
    } catch (error) {
      console.error('Failed to import data:', error);
      throw new Error('Failed to import data');
    }
  }

  /**
   * Get storage size estimate
   */
  async getStorageEstimate(): Promise<{ usage: number; quota: number } | null> {
    if ('storage' in navigator && 'estimate' in navigator.storage) {
      try {
        const estimate = await navigator.storage.estimate();
        return {
          usage: estimate.usage || 0,
          quota: estimate.quota || 0,
        };
      } catch (error) {
        console.error('Failed to get storage estimate:', error);
      }
    }
    return null;
  }
}

// Export singleton instance
export const storage = new ChatStorage();

// Export for testing or special cases
export default storage;