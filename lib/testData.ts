import type { Conversation, Message } from './types';
import { generateId } from './utils';

/**
 * Sample messages demonstrating markdown features
 * Use this to test the MessageBubble component
 */
export function createSampleConversation(): Conversation {
  const now = new Date();
  const tenMinutesAgo = new Date(now.getTime() - 10 * 60 * 1000);
  const fiveMinutesAgo = new Date(now.getTime() - 5 * 60 * 1000);
  const twoMinutesAgo = new Date(now.getTime() - 2 * 60 * 1000);

  const messages: Message[] = [
    {
      id: generateId(),
      role: 'user',
      content: 'Can you explain React hooks with some code examples?',
      timestamp: tenMinutesAgo,
    },
    {
      id: generateId(),
      role: 'assistant',
      content: `# React Hooks Overview

React Hooks are functions that let you "hook into" React features from function components.

## Most Common Hooks

### 1. useState
Manages component state:

\`\`\`javascript
import { useState } from 'react';

function Counter() {
  const [count, setCount] = useState(0);
  
  return (
    <button onClick={() => setCount(count + 1)}>
      Count: {count}
    </button>
  );
}
\`\`\`

### 2. useEffect
Handles side effects:

\`\`\`javascript
import { useEffect, useState } from 'react';

function DataFetcher() {
  const [data, setData] = useState(null);
  
  useEffect(() => {
    fetch('/api/data')
      .then(res => res.json())
      .then(setData);
  }, []); // Empty array = run once
  
  return <div>{data?.title}</div>;
}
\`\`\`

## Key Rules

1. **Only call hooks at the top level** - Don't call them inside loops or conditions
2. **Only call hooks from React functions** - Either function components or custom hooks

> **Pro tip**: Create custom hooks to reuse stateful logic across components!

For more information, check out the [official React docs](https://react.dev/reference/react).`,
      timestamp: new Date(tenMinutesAgo.getTime() + 30 * 1000),
    },
    {
      id: generateId(),
      role: 'user',
      content: 'Can you show me a table comparing useState vs useReducer?',
      timestamp: fiveMinutesAgo,
    },
    {
      id: generateId(),
      role: 'assistant',
      content: `Here's a comparison of **useState** vs **useReducer**:

| Feature | useState | useReducer |
|---------|----------|------------|
| **Complexity** | Simple state | Complex state logic |
| **State updates** | Direct | Action-based |
| **Multiple values** | Multiple calls | Single reducer |
| **Best for** | Independent values | Related values |
| **Testing** | Inline logic | Pure function |
| **Performance** | Basic | Better for deep updates |

## When to use useReducer?

Use \`useReducer\` when:

- State logic is complex with multiple sub-values
- Next state depends on previous state
- You want to optimize performance for deep updates

### Example with useReducer:

\`\`\`typescript
type State = { count: number; name: string };
type Action = 
  | { type: 'increment' }
  | { type: 'setName'; name: string };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'increment':
      return { ...state, count: state.count + 1 };
    case 'setName':
      return { ...state, name: action.name };
    default:
      return state;
  }
}

function Component() {
  const [state, dispatch] = useReducer(reducer, {
    count: 0,
    name: ''
  });
  
  return (
    <>
      <button onClick={() => dispatch({ type: 'increment' })}>
        {state.count}
      </button>
      <input 
        value={state.name}
        onChange={(e) => dispatch({ 
          type: 'setName', 
          name: e.target.value 
        })}
      />
    </>
  );
}
\`\`\`

Both are powerful tools - choose based on your needs! 🚀`,
      timestamp: new Date(fiveMinutesAgo.getTime() + 45 * 1000),
    },
    {
      id: generateId(),
      role: 'user',
      content: 'What about mathematical formulas? Can you show the quadratic formula?',
      timestamp: twoMinutesAgo,
    },
    {
      id: generateId(),
      role: 'assistant',
      content: `Absolutely! The quadratic formula is:

$$x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$$

This formula solves equations in the form: $ax^2 + bx + c = 0$

Where:
- $a$, $b$, and $c$ are coefficients
- $x$ is the variable we're solving for
- The $\\pm$ symbol means there are two solutions

## Example Problem

Solve: $2x^2 + 5x - 3 = 0$

**Solution:**
- $a = 2$, $b = 5$, $c = -3$

Plugging into the formula:

$$x = \\frac{-5 \\pm \\sqrt{5^2 - 4(2)(-3)}}{2(2)}$$

$$x = \\frac{-5 \\pm \\sqrt{25 + 24}}{4}$$

$$x = \\frac{-5 \\pm 7}{4}$$

Therefore:
- $x_1 = \\frac{-5 + 7}{4} = \\frac{1}{2}$
- $x_2 = \\frac{-5 - 7}{4} = -3$

The solutions are $x = 0.5$ and $x = -3$ ✓`,
      timestamp: new Date(twoMinutesAgo.getTime() + 20 * 1000),
    },
  ];

  return {
    id: 'sample-conversation',
    title: 'React Hooks Tutorial',
    messages,
    createdAt: tenMinutesAgo,
    updatedAt: now,
  };
}

/**
 * Sample message with error state
 */
export function createErrorMessage(): Message {
  return {
    id: generateId(),
    role: 'assistant',
    content: 'I was trying to help, but something went wrong.',
    timestamp: new Date(),
    error: 'Network error: Failed to connect to API',
  };
}

/**
 * Sample streaming message
 */
export function createStreamingMessage(): Message {
  return {
    id: generateId(),
    role: 'assistant',
    content: '',
    timestamp: new Date(),
    isStreaming: true,
  };
}