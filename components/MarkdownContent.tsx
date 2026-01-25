'use client';

import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { CodeBlock } from './CodeBlock';
import 'katex/dist/katex.min.css';

interface MarkdownContentProps {
  content: string;
}

export function MarkdownContent({ content }: MarkdownContentProps) {
  return (
    <div className="message-content">
    <ReactMarkdown
      
      remarkPlugins={[remarkGfm, remarkMath]}
      rehypePlugins={[rehypeKatex]}
      components={{
        // code blocks logic update
        code(props) {
        const { children, className, node, ...rest } = props;
        const match = /language-(\w+)/.exec(className || '');
        const inline = !match; // If there's no language match, it's inline

        const value = String(children).replace(/\n$/, '');

        return (
            <CodeBlock
            {...rest}
            language={match ? match[1] : undefined}
            value={value}
            inline={inline}
            />
        );
        },

        // Tables
        table({ children }) {
          return (
            <div className="overflow-x-auto my-4">
              <table className="w-full border-collapse">
                {children}
              </table>
            </div>
          );
        },

        // Links - open in new tab
        a({ href, children }) {
          return (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary underline hover:text-primary/80 transition-colors"
            >
              {children}
            </a>
          );
        },

        // Blockquotes
        blockquote({ children }) {
          return (
            <blockquote className="border-l-4 border-primary/50 pl-4 italic my-4 text-muted-foreground">
              {children}
            </blockquote>
          );
        },

        // Headings with anchor links
        h1({ children }) {
          return (
            <h1 className="text-2xl font-bold mt-6 mb-4 first:mt-0">
              {children}
            </h1>
          );
        },
        h2({ children }) {
          return (
            <h2 className="text-xl font-bold mt-5 mb-3 first:mt-0">
              {children}
            </h2>
          );
        },
        h3({ children }) {
          return (
            <h3 className="text-lg font-semibold mt-4 mb-2 first:mt-0">
              {children}
            </h3>
          );
        },
        h4({ children }) {
          return (
            <h4 className="text-base font-semibold mt-3 mb-2 first:mt-0">
              {children}
            </h4>
          );
        },

        // Lists
        ul({ children }) {
          return (
            <ul className="list-disc ml-6 my-4 space-y-2">
              {children}
            </ul>
          );
        },
        ol({ children }) {
          return (
            <ol className="list-decimal ml-6 my-4 space-y-2">
              {children}
            </ol>
          );
        },
        li({ children }) {
          return (
            <li className="pl-1">
              {children}
            </li>
          );
        },

        // Paragraphs
        p({ children }) {
          return (
            <p className="mb-4 last:mb-0 leading-relaxed">
              {children}
            </p>
          );
        },

        // Horizontal rules
        hr() {
          return <hr className="my-6 border-border" />;
        },

        // Images
        img({ src, alt }) {
          return (
            <img
              src={src}
              alt={alt || ''}
              className="max-w-full h-auto rounded-lg my-4"
              loading="lazy"
            />
          );
        },
      }}
    >
      {content}
    </ReactMarkdown>
    </div>
  );
}