# Smart Interview System — Frontend

AI-powered technical interview platform frontend built with Next.js App Router.

## Tech Stack

| Technology | Version |
|------------|---------|
| **Framework** | Next.js 16 (App Router) |
| **Language** | TypeScript |
| **Styling** | TailwindCSS v4 |
| **UI Components** | shadcn/ui |
| **State Management** | Zustand |
| **Icons** | Lucide React |
| **Charts** | Recharts |
| **Notifications** | react-hot-toast |

## Project Structure

```
src/
├── app/                    # Next.js App Router
│   ├── (auth)/             # Login & Register pages
│   ├── (dashboard)/        # Dashboard, Questions, Interviews, Results, Analytics
│   ├── globals.css         # Global styles + Tailwind directives
│   ├── layout.tsx          # Root layout (metadata, Toaster)
│   └── page.tsx            # Home/landing page
├── components/
│   ├── ui/                 # shadcn/ui primitive components
│   ├── AuthPageToggles.tsx # Theme/language toggle buttons
│   └── i18n-client.tsx     # I18nProvider client wrapper
├── hooks/
│   └── useTheme.ts         # Theme state hook (dark/light mode)
├── lib/
│   ├── api/                # API client modules (auth, questions, interviews)
│   ├── i18n.tsx            # Internationalization (zh-CN / en-US)
│   └── utils.ts            # Shared utilities
├── store/
│   ├── authStore.ts        # Auth state (JWT token, user info)
│   └── interviewStore.ts   # Interview session state
```

## Getting Started

### Prerequisites

- Node.js 18+
- Backend API running (see [backend README](../README.md))

### Installation

```bash
# Install dependencies
npm install
# or
pnpm install
```

### Configuration

Copy the environment file:

```bash
cp .env.example .env.local
# or create manually:
echo "NEXT_PUBLIC_API_URL=http://localhost:8000/api" > .env.local
```

| Variable | Default | Description |
|----------|---------|-------------|
| `NEXT_PUBLIC_API_URL` | `http://localhost:8000/api` | Backend API base URL |

If your backend runs on a different host/port, update `NEXT_PUBLIC_API_URL` accordingly.

### Development

```bash
npm run dev
# or
pnpm dev

# Open http://localhost:3000
```

The app automatically reloads when you edit files.

### Troubleshooting

**`Next.js package not found` / 构建报错**

通常是因为 `.next` 缓存损坏。清除缓存后重试：

```bash
# Windows (PowerShell)
Remove-Item -Recurse -Force .next
# macOS/Linux
# rm -rf .next

npm run dev
```

**`node_modules` 缺失**

```bash
Remove-Item -Recurse -Force node_modules
npm install
```

## Features

- **Full i18n** — Chinese (zh-CN) and English (en-US) support with localStorage persistence and auto-detection
- **Dark/Light mode** — Toggle via Sun/Moon icon button; preference persists across sessions
- **Responsive layout** — Mobile-friendly navigation and card layouts
- **Streaming interviews** — SSE-based real-time AI responses
- **Auth guards** — JWT-based authentication with Zustand store

## API Client

API calls are organized by feature in `src/lib/api/`:

- `auth.ts` — Login, register, user profile
- `questions.ts` — CRUD operations for the question bank
- `interviews.ts` — Session management, messaging, streaming

## Build & Deploy

```bash
# Type checking
npx tsc --noEmit

# Production build
npm run build

# Preview production build
npm start
```

Deploy to [Vercel](https://vercel.com), Netlify, or any platform that supports Next.js.
