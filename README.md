# Next.js 15+ AI Chat Interface

A modern, responsive, and fully functional AI chat interface built with **Next.js 15 (App Router)**, **TypeScript**, and **Tailwind CSS**. This project replicates the look and feel of premium AI assistants like ChatGPT or Claude, featuring realistic text streaming simulation, Markdown rendering, and local chat history persistence.

## ✨ Features

* **⚡️ Modern Tech Stack:** Built on Next.js 15 App Router and React Server Components.
* **🎨 UI/UX:** Clean, glassmorphic design inspired by 2026 design trends using `shadcn/ui`.
* **🔄 Realistic Streaming:** Simulates Token-by-token text generation with variable latency to mimic real LLM APIs.
* **📝 Rich Text Support:** Full Markdown rendering including tables, lists, and bold text.
* **💻 Code Highlighting:** Syntax highlighting for code blocks with copy-to-clipboard functionality (Dark/Light mode aware).
* **🌗 Dark Mode:** Fully integrated dark/light theme switching with persistence.
* **💾 Local History:** Chat sessions are persisted to `localStorage` using Zustand middleware.
* **📱 Responsive:** Collapsible sidebar and optimized layout for mobile and desktop.
* **⚙️ State Management:** Lightweight global state using **Zustand**.

## 🛠️ Tech Stack

* **Framework:** [Next.js 15](https://nextjs.org/) (App Router)
* **Language:** TypeScript
* **Styling:** Tailwind CSS, [Shadcn/UI](https://ui.shadcn.com/)
* **Icons:** Lucide React
* **State Management:** Zustand
* **Markdown:** `react-markdown`, `remark-gfm`
* **Syntax Highlighting:** `react-syntax-highlighter`
* **Animations:** Framer Motion

## 🚀 Getting Started

### Prerequisites

* Node.js 18.17 or later
* npm, yarn, or pnpm

### Installation

1. **Clone the repository:**
```bash
git clone https://github.com/NDC-astro/Droidhead.git
cd zk1-chat

```


2. **Install dependencies:**
```bash
npm install
# or
yarn install
# or
pnpm install

```


3. **Run the development server:**
```bash
npm run dev

```


4. **Open the app:**
Open [http://localhost:3000](https://www.google.com/search?q=http://localhost:3000) in your browser.

## 📂 Project Structure

```bash
├── app/
│   ├── layout.tsx         # Root layout with ThemeProvider
│   ├── page.tsx           # Main chat interface
│   └── globals.css        # Tailwind & Custom global styles
├── components/
│   ├── ui/                # Reusable Shadcn components (Button, Input, etc.)
│   ├── Chat.tsx           # Main chat message list & auto-scroll logic
│   ├── MarkdownRenderer.tsx # Handles Markdown & Syntax Highlighting
│   ├── MessageInput.tsx   # Textarea, Model selector, Send logic
│   ├── Sidebar.tsx        # Chat history navigation
│   └── theme-provider.tsx # Next-themes wrapper
├── lib/
│   ├── store.ts           # Zustand store (State, Actions, Simulation logic)
│   ├── types.ts           # TS Interfaces (Message, ChatSession, Models)
│   └── utils.ts           # Tailwind class merger
└── public/

```

## 🧩 Key Implementation Details

### 1. State Management (Zustand)

We utilize `zustand` with the `persist` middleware. This automatically saves the `chats` array to `localStorage`. This means your chat history survives page reloads without needing a database.

### 2. Streaming Simulation

Since this is a frontend-only demo, we simulate a backend LLM stream in `lib/store.ts`.

* **How it works:** The `simulateStream` function takes a hardcoded response string, splits it into an array of words, and appends them one by one to the message state with a random delay (30ms–80ms).
* **Abort Controller:** We use `AbortController` to allow the user to stop the generation mid-stream.

### 3. Markdown & Code

The `MarkdownRenderer` component intercepts code blocks in the AI response. It uses `react-syntax-highlighter` to render them beautifully. It detects the current theme (dark/light) to serve the appropriate code theme (`oneDark` vs `oneLight`).

## 🔮 Future Improvements

If you wanted to turn this into a real SaaS:

1. **Backend Integration:** Replace `simulateStream` in `store.ts` with a `fetch` call to an API Route (e.g., `/api/chat`) that calls OpenAI/Anthropic.
2. **Database:** Move chat persistence from `localStorage` to a database (PostgreSQL/Supabase) using Prisma/Drizzle.
3. **Auth:** Add authentication (Clerk/NextAuth) to sync chats across devices.

## 📄 License

This project is open source and available under the [MIT License](https://www.google.com/search?q=LICENSE).