This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.








# SyncUp - Realtime Coaching Feed Application

A fullstack realtime coaching feed app built with Node.js, Express, MongoDB, Redis, Socket.IO, and Next.js.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | Node.js + Express |
| Database | MongoDB + Mongoose |
| Cache | Redis (ioredis) |
| Realtime | Socket.IO |
| Frontend | Next.js + Tailwind CSS |

---

## Features

- GET /feed API with Redis caching (60s TTL)
- POST /feed API with input validation
- Realtime feed updates via Socket.IO (no page refresh)
- Cache invalidation on new post
- Duplicate socket event prevention
- Auto reconnection handling
- Loading and error states on frontend
- Home page to view all feeds
- Admin page to post new feeds

---

## Project Structure

```
syncup-assignment/
├── backend/
│   ├── models/
│   │   └── Feed.js         # MongoDB schema
│   ├── routes/
│   │   └── feed.js         # GET /feed and POST /feed
│   ├── utils/
│   │   └── cache.js        # Redis connection and helpers
│   ├── server.js           # Express + Socket.IO entry point
│   └── .env
│
└── frontend/
    ├── app/
    │   ├── page.tsx         # Home page - shows feeds in realtime
    │   └── admin/
    │       └── page.tsx     # Admin page - post new feed
    ├── lib/
    │   └── socket.ts        # Socket.IO client helper
    └── .env.local
```

---

## Prerequisites

- Node.js v20.9.0 or higher
- MongoDB (local or Atlas)
- Redis (local or Upstash)

---

## Setup & Run

### 1. Clone the repository

```bash
git clone <your-repo-link>
cd syncup-assignment
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create `.env` file in backend folder:

```env
PORT=4000
MONGODB_URI=mongodb://localhost:27017/syncup
REDIS_URL=redis://localhost:6379
CORS_ORIGIN=http://localhost:3000
```

Start backend:

```bash
npm run dev
```

Backend runs on: `http://localhost:4000`

### 3. Frontend Setup

```bash
cd frontend
npm install
```

Create `.env.local` file in frontend folder:

```env
NEXT_PUBLIC_BACKEND_URL=http://localhost:4000
```

Start frontend:

```bash
npm run dev
```

Frontend runs on: `http://localhost:3000`

---

## API Reference

### GET /feed
Returns all feeds. Served from Redis cache if available.

```
GET http://localhost:4000/feed
```

Response:
```json
{
  "success": true,
  "source": "cache",
  "cacheTTL": 60,
  "data": [...]
}
```

### POST /feed
Creates a new feed, invalidates cache, emits Socket.IO event.

```
POST http://localhost:4000/feed
Content-Type: application/json

{
  "title": "Feed Title",
  "content": "Feed content here",
  "author": "Author Name",
  "category": "general"
}
```

Response:
```json
{
  "success": true,
  "data": { ... }
}
```

---

## Pages

| Page | URL | Description |
|---|---|---|
| Home | http://localhost:3000 | Shows all feeds with realtime updates |
| Admin | http://localhost:3000/admin | Form to post new feed |

---

## Realtime Flow

```
Admin posts feed
      ↓
POST /feed → Save to MongoDB
      ↓
Invalidate Redis cache
      ↓
Emit "new_feed" via Socket.IO
      ↓
Home page receives event instantly
      ↓
New feed card appears without refresh ✅
```

---

## Bonus Features Implemented

- Redis reconnection with retry strategy (up to 3 retries)
- Graceful Redis fallback (app works even if Redis is down)
- Duplicate socket event prevention using connected clients Map
- Ping/pong heartbeat between client and server
- Mongoose validation with clean error messages
- Category filtering support (general, motivation, tip, announcement, update)