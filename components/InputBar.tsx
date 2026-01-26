'use client';

import React, { useState, useRef, useEffect, KeyboardEvent, ChangeEvent } from 'react';
import { Send, Square, Paperclip, X, FileText, Image as ImageIcon } from 'lucide-react';
import { cn, estimateTokenCount } from '@/lib/utils';

interface InputBarProps {
  onSendMessage: (content: string, files?: File[]) => void;
  onStopGeneration?: () => void;
  isStreaming?: boolean;
  disabled?: boolean;
  placeholder?: string;
  maxLength?: number;
  showTokenCount?: boolean;
  allowAttachments?: boolean;
}

export function InputBar({
  onSendMessage,
  onStopGeneration,
  isStreaming = false,
  disabled = false,
  placeholder = 'Type your message...',
  maxLength = 4000,
  showTokenCount = true,
  allowAttachments = true,
}: InputBarProps) {
  const [input, setInput] = useState('');
  const [attachedFiles, setAttachedFiles] = useState<File[]>([]);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Auto-resize textarea
  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    textarea.style.height = 'auto';
    const newHeight = Math.min(textarea.scrollHeight, 200); // Max 200px
    textarea.style.height = `${newHeight}px`;
  }, [input]);

  // Focus textarea on mount
  useEffect(() => {
    textareaRef.current?.focus();
  }, []);

  const handleSend = () => {
    const trimmed = input.trim();
    if (!trimmed && attachedFiles.length === 0) return;
    if (disabled || isStreaming) return;

    onSendMessage(trimmed, attachedFiles.length > 0 ? attachedFiles : undefined);
    setInput('');
    setAttachedFiles([]);
    
    // Reset textarea height
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    // Enter without Shift = send
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
    
    // Ctrl/Cmd + Enter = send
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleFileSelect = (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    // Add to existing files (allow multiple)
    setAttachedFiles((prev) => [...prev, ...files]);
    
    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleRemoveFile = (index: number) => {
    setAttachedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleAttachClick = () => {
    fileInputRef.current?.click();
  };

  const characterCount = input.length;
  const estimatedTokens = estimateTokenCount(input);
  const isOverLimit = characterCount > maxLength;
  const canSend = (input.trim() || attachedFiles.length > 0) && !disabled && !isStreaming && !isOverLimit;

  return (
    <div className="border-t border-border bg-background">
      <div className="max-w-3xl mx-auto p-4">
        {/* Attached files preview */}
        {attachedFiles.length > 0 && (
          <div className="mb-3 flex flex-wrap gap-2">
            {attachedFiles.map((file, index) => (
              <FilePreview
                key={`${file.name}-${index}`}
                file={file}
                onRemove={() => handleRemoveFile(index)}
              />
            ))}
          </div>
        )}

        {/* Input area */}
        <div className="flex gap-2 items-end">
          {/* Attachment button */}
          {allowAttachments && (
            <>
              <button
                onClick={handleAttachClick}
                disabled={disabled || isStreaming}
                className={cn(
                  'btn btn-ghost p-2 shrink-0 mb-3',
                  'disabled:opacity-50 disabled:cursor-not-allowed'
                )}
                aria-label="Attach file"
                title="Attach file"
              >
                <Paperclip className="w-5 h-5" />
              </button>
              <input
                ref={fileInputRef}
                type="file"
                onChange={handleFileSelect}
                className="hidden"
                multiple
                accept="image/*,.pdf,.txt,.doc,.docx,.json,.csv"
              />
            </>
          )}

          {/* Textarea container */}
          <div className="flex-1 relative">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={placeholder}
              disabled={disabled}
              rows={1}
              className={cn(
                'w-full px-4 py-3 pr-12 rounded-lg',
                'border border-input bg-background',
                'resize-none overflow-y-auto',
                'focus-ring transition-colors',
                'disabled:opacity-50 disabled:cursor-not-allowed',
                isOverLimit && 'border-destructive focus:ring-destructive'
              )}
              style={{ minHeight: '52px', maxHeight: '200px' }}
            />

            {/* Character/token counter */}
            {showTokenCount && input && (
              <div
                className={cn(
                  'absolute bottom-2 right-2 text-xs',
                  'bg-background/80 backdrop-blur px-2 py-1 rounded',
                  isOverLimit ? 'text-destructive' : 'text-muted-foreground'
                )}
              >
                {characterCount}/{maxLength}
                <span className="mx-1">•</span>
                ~{estimatedTokens} tokens
              </div>
            )}
          </div>

          {/* Send/Stop button */}
          {isStreaming ? (
            <button
              onClick={onStopGeneration}
              className="btn btn-destructive p-3 shrink-0 gap-2 mb-3"
              aria-label="Stop generation"
            >
              <Square className="w-5 h-5" />
              <span className="hidden sm:inline">Stop</span>
            </button>
          ) : (
            <button
              onClick={handleSend}
              disabled={!canSend}
              className={cn(
                'btn btn-primary p-3 shrink-0 gap-2 mb-3',
                'disabled:opacity-50 disabled:cursor-not-allowed'
              )}
              aria-label="Send message"
            >
              <Send className="w-5 h-5" />
              <span className="hidden sm:inline">Send</span>
            </button>
          )}
        </div>

        {/* Keyboard shortcuts hint */}
        <div className="mt-2 text-xs text-muted-foreground text-center hidden">
          <kbd className="px-1.5 py-0.5 bg-muted rounded border border-border font-mono">
            Enter
          </kbd>
          {' '}to send •{' '}
          <kbd className="px-1.5 py-0.5 bg-muted rounded border border-border font-mono">
            Shift + Enter
          </kbd>
          {' '}for new line
          {allowAttachments && (
            <>
              {' '}•{' '}
              <kbd className="px-1.5 py-0.5 bg-muted rounded border border-border font-mono">
                Ctrl + V
              </kbd>
              {' '}to paste images
            </>
          )}
        </div>
      </div>
    </div>
  );
}

interface FilePreviewProps {
  file: File;
  onRemove: () => void;
}

function FilePreview({ file, onRemove }: FilePreviewProps) {
  const [preview, setPreview] = useState<string | null>(null);

  useEffect(() => {
    // Generate preview for images
    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setPreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }

    return () => {
      if (preview) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [file]);

  const isImage = file.type.startsWith('image/');
  const fileSize = formatFileSize(file.size);

  return (
    <div className="group relative flex items-center gap-2 px-3 py-2 bg-muted rounded-lg border border-border max-w-xs">
      {/* File icon/preview */}
      <div className="shrink-0">
        {isImage && preview ? (
          <img
            src={preview}
            alt={file.name}
            className="w-10 h-10 rounded object-cover"
          />
        ) : (
          <div className="w-10 h-10 bg-background rounded flex items-center justify-center">
            {isImage ? (
              <ImageIcon className="w-5 h-5 text-muted-foreground" />
            ) : (
              <FileText className="w-5 h-5 text-muted-foreground" />
            )}
          </div>
        )}
      </div>

      {/* File info */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium truncate">{file.name}</p>
        <p className="text-xs text-muted-foreground">{fileSize}</p>
      </div>

      {/* Remove button */}
      <button
        onClick={onRemove}
        className="shrink-0 p-1 rounded hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
        aria-label="Remove file"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}

function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}