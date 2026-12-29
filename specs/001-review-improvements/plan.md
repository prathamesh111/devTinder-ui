# Implementation Plan: Review Improvements

**Branch**: `001-review-improvements` | **Date**: 2026-12-26 | **Spec**: [spec.md](spec.md)

## Summary

Fix the visible bugs first. Then move API data from four hand-written slices to one RTK Query API, which
gives one place for caching, refreshing and expired sessions. Move files last, so paths stay stable.

## Technical Context

- **Language**: JavaScript (JSX), Node.js 22.22+ or 24+
- **Existing dependencies**: React 19, Redux Toolkit 2 (includes RTK Query), React Router 8, Tailwind CSS 4, daisyUI 5, socket.io-client 4
- **Remove**: `socket.io` (unused server package), and `axios` once nothing imports it
- **Add (dev only)**: `vitest`, `jsdom`, `@testing-library/react`, `@testing-library/user-event`, `@testing-library/jest-dom`, `msw`
- **Storage**: none in the browser. The session is an httpOnly cookie.
- **Target**: modern browsers

## Constitution Check

| Principle | Result |
|---|---|
| I. Learning First | Pass. The maintainer writes the code, and tasks describe outcomes. |
| II. One Source of Truth | Pass. RTK Query replaces the duplicated caching. |
| III. Every State Is Handled | Pass. Covered by User Stories 1 to 4. |
| IV. Simple Components | Pass. Test packages are justified by FR-012. |
| V. Safe and Accessible | Pass here. Fully met only after backend item BD-1. |

## Design Decisions

1. **API layer**: `src/services/api.js` uses `createApi` with `fetchBaseQuery`, base URL `/api` and `credentials: "include"`. Set `responseHandler: "content-type"`, because the API sends some errors as plain text.
2. **Tags**: `User`, `Feed`, `Requests`, `Connections`.
   - Login and signup invalidate all four.
   - Accepting invalidates `Requests` and `Connections`. Rejecting invalidates only `Requests`.
   - Logout resets the whole API cache.
3. **Expired session**: a base query wrapper invalidates `User` when any endpoint **except** `getProfile`, `login` and `signup` returns 401. The profile is then fetched again, fails with 401, and `ProtectedRoute` redirects. The exceptions prevent an endless loop.
4. **ProtectedRoute** checks the error before the data, because RTK Query keeps the last good data after a failed refetch. A 401 redirects. Any other error shows a retry button.
5. **Feed**: always request page 1. The API already leaves out people you have acted on, so asking for page 2 would **skip** 10 people. Remove each person from the cache after success, and refetch when the list is empty. Show the end message only when a refetch returns nobody.
6. **Connections** also refetches each time the page opens, to pick up requests that others accepted.
7. **Error messages**: one helper, `src/utils/getErrorMessage.js`, accepts plain text, `{ message }` and `{ response }`. It uses a fallback for empty and HTML bodies.
8. **Chat events**: the app emits `joinChat { targetUserId }` and `sendMessage { targetUserId, text }`. It listens for `messageReceived { senderId, text }`. The last name is a proposal to agree with the backend.

## Project Structure

Work in the current folders until the final phase:

```text
src/services/api.js                  new
src/utils/getErrorMessage.js         new
src/components/NotFound.jsx          new
src/components/ProtectedRoute.jsx    new
tests/                               new
```

Final layout, made by the last phase:

```text
src/
├── features/
│   ├── auth/          Login, ProtectedRoute
│   ├── chat/          Chat, socket
│   ├── connections/   Connections
│   ├── feed/          Feed
│   ├── profile/       Profile, ProfileForm
│   └── requests/      Requests
├── components/        Footer, Loader, Navbar, NotFound, UserCard, Wrapper
├── services/          api
└── utils/             appStore, constants, getErrorMessage
```

## Complexity Tracking

No violations.
