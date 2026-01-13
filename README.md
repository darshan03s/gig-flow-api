# GigFlow API

**GigFlow API** is the backend service for the GigFlow mini-freelance marketplace platform.

It provides authentication, gig management, bidding, and hiring logic with JWT-based auth using HttpOnly cookies.

---

## Tech Stack

- **Node.js**
- **Express.js**
- **TypeScript**
- **MongoDB** (Mongoose)
- **Authentication**: JWT (HttpOnly cookies)
- **Real-time**: Socket.io
- **Environment Config**: dotenv

---

## Features

- User registration and login
- JWT authentication via HttpOnly cookies
- Gig CRUD operations
- Search gigs by title
- Bid submission on gigs
- View bids for owned gigs only
- Hiring logic

---

## Environment Variables

Create a `.env` file using the example below.

### `.env.example`

```
MONGO_URI=
NODE_ENV=
PORT=3000
JWT_SECRET=
FRONTEND_URL=
```

## Installation

### 1. Clone the repository

```
mkdir gigflow
cd gigflow
git clone https://github.com/darshan03s/gig-flow-api backend
cd backend
```

### 2. Install dependencies

```
pnpm install
```

### 3. Configure environment variables

```
cp .env.example .env
```

Fill in the required values.

---

## Running the Server

### Development

```
pnpm dev
```

Server will start on:

```
http://localhost:3000
```

(Or the port defined in `.env`)

---

### Production Build

```
pnpm build
pnpm start
```
