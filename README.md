# DevTinder UI

The web app for DevTinder, a place for developers to find and connect with each other. Browse developer profiles, send connection requests, and accept or reject the ones you receive.

This repository is the React frontend. It needs the [DevTinder API](https://github.com/prathamesh111/devTinder-new) to run.

## Features

- Sign up, log in and log out, with a cookie-based session
- Browse a feed of developers and mark each one **Interested** or **Ignore**
- Accept or reject incoming connection requests
- View your connections
- Edit your profile with a live preview
- One-to-one chat (**in progress**: the screen exists, but messages aren't delivered yet)

## Tech stack

| Area | Tools |
|---|---|
| UI | React 19, Tailwind CSS 4, daisyUI 5 |
| State | Redux Toolkit |
| Routing | React Router 8 |
| API calls | Axios |
| Real-time | Socket.IO client (in progress) |
| Build and lint | Vite 8, ESLint 10 |

## Getting started

You need Node.js 22.22 or later in the 22.x line, or 24 and above, plus a MongoDB database for the API.

**1. Start the API**

Clone the [API repository](https://github.com/prathamesh111/devTinder-new) and add a `.env` file to it:

```env
PORT=3000
FRONTEND_URL=http://localhost:5173
MONGODB_URI=<your MongoDB connection string>
JWT_SECRET=<a long random string>
```

Then run:

```bash
npm install
npm start
```

**2. Start the frontend**

```bash
git clone https://github.com/prathamesh111/devTinder-ui.git
cd devTinder-ui
npm install
npm run dev
```

Open http://localhost:5173 and sign up. Passwords need at least 8 characters, with an uppercase letter, a lowercase letter, a number and a symbol.

## How it connects to the API

The app sends every request to `/api`. In development, Vite forwards these to `http://localhost:3000` and removes the `/api` prefix, so `/api/feed` reaches the API as `/feed`. If your API uses another port, change the proxy target in `vite.config.js`.

| Variable | Required | Purpose |
|---|---|---|
| `VITE_API_BASE_URL` | No | Server address for the chat socket only. Defaults to `http://localhost:3000` |

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Build for production into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Check the code with ESLint |

## Pages

| Path | Page |
|---|---|
| `/login` | Log in or sign up |
| `/feed` | Developer feed (the home page) |
| `/profile` | Edit your profile |
| `/requests` | Requests you have received |
| `/connections` | Your connections |
| `/chat/:targetUserId` | Chat with a connection (in progress) |

## Project structure

```
src/
  components/   Pages and shared UI (Feed, Login, Navbar, UserCard, ...)
  utils/        Redux store and slices, constants, socket setup
  App.jsx       Providers and routes
  main.jsx      Entry point
```

## Deployment

Run `npm run build` and serve `dist/` from any static host. The host must:

- forward `/api/*` to the API with the `/api` prefix removed
- serve `index.html` for unknown paths, so refreshing a page like `/feed` works

An example Nginx proxy and AWS setup steps are in the [learning notes](docs/learning-notes.md).
