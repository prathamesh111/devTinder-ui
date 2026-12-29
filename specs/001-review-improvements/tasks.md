# Tasks: Review Improvements

**Input**: [spec.md](spec.md), [plan.md](plan.md)

**Status**: Draft. The maintainer will review this list before starting.

**Tests**: Included, because FR-012 asks for them.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: can be done alongside other tasks (different files, nothing unfinished to wait for)
- **[Story]**: the user story in spec.md

---

## Phase 1: Setup

**Purpose**: Start from clean lint and safe dependencies.

- [x] T001 [P] Fix the 8 unused-parameter lint errors in src/utils/userSlice.js, src/utils/feedSlice.js, src/utils/requestsSlice.js and src/utils/connectionsSlice.js
- [x] T002 [P] Fix the unused `setMessage` error and the `useEffect` dependency warning in src/components/chat.jsx
- [ ] T003 Uninstall `socket.io` (keep `socket.io-client`), run `npm audit fix`, then run `npm audit` again and record anything left in the pull request; changes package.json and package-lock.json

**Checkpoint**: `npm run lint` and `npm run build` pass.

---

## Phase 2: User Story 1 - Clear messages and no dead ends (Priority: P1) 🎯 MVP

**Goal**: No blank pages or silent failures.

**Independent Test**: Stop the API, then log out and save a profile. Open `/abc`.

- [ ] T004 [P] [US1] Create the error message helper described in plan.md decision 7 in src/utils/getErrorMessage.js
- [ ] T005 [P] [US1] Create a "Page not found" page with a link to the feed in src/components/NotFound.jsx
- [ ] T006 [US1] Add a catch-all route for NotFound inside the Wrapper route in src/App.jsx (depends on T005)
- [ ] T007 [US1] When logout fails, stay on the page and show an error instead of going to `/error` in src/components/Navbar.jsx (depends on T004)
- [ ] T008 [P] [US1] Use the helper for save errors and clear the old error when a new save starts in src/components/ProfileForm.jsx (depends on T004)
- [ ] T009 [P] [US1] Use the helper for login and signup errors in src/components/Login.jsx (depends on T004)
- [ ] T010 [P] [US1] Show an error when sending a request fails, and keep the person on screen, in src/components/Feed.jsx (depends on T004)
- [ ] T011 [P] [US1] When a review fails, show the error above the list instead of replacing the whole page in src/components/Requests.jsx (depends on T004)

**Checkpoint**: All User Story 1 scenarios pass in the browser.

---

## Phase 3: Foundational for User Stories 2 to 4

**Purpose**: Shared API layer and test tools. User Story 1 does not need this phase.

- [x] T012 Install the test packages listed in plan.md and add a `test` script in package.json
- [x] T013 Configure Vitest with jsdom in vite.config.js and add the shared setup, including the mock API server, in tests/setup.js (depends on T012)
- [ ] T014 Create the RTK Query API with the base query, tags and the `getProfile`, `login`, `signup` and `logout` endpoints (plan.md decisions 1 and 2) in src/services/api.js
- [ ] T015 Add the expired-session wrapper, with its three exceptions (plan.md decision 3), in src/services/api.js (depends on T014)
- [ ] T016 Register the API reducer and middleware in src/utils/appStore.js (depends on T014)

**Checkpoint**: The app works as before, and `npm test` runs.

---

## Phase 4: User Story 2 - Predictable sessions (Priority: P1)

**Goal**: One place decides who can see a page.

**Independent Test**: Open `/requests` logged out and log in. Then delete the cookie and open another page.

### Tests

> Write these first and check that they fail.

- [ ] T017 [P] [US2] Test login success, a wrong password, and returning to the requested page in tests/login.test.jsx
- [ ] T018 [P] [US2] Test that a logged-out visit loads no page data, a 401 leads to login without looping, and an API failure shows retry in tests/protectedRoute.test.jsx

### Implementation

- [ ] T019 [US2] Create the route guard with loader, login redirect that remembers the page, and retry error (plan.md decision 4) in src/components/ProtectedRoute.jsx
- [ ] T020 [US2] Put every route except login, including the catch-all, inside ProtectedRoute in src/App.jsx (depends on T019)
- [ ] T021 [US2] Remove the profile request and redirect, leaving only the layout, in src/components/Wrapper.jsx (depends on T020)
- [ ] T022 [US2] Use the login and signup mutations, return people to the page they asked for, and send logged-in visitors to the feed in src/components/Login.jsx
- [ ] T023 [P] [US2] Read the user from `getProfile` in src/components/Profile.jsx and src/components/chat.jsx
- [ ] T024 [US2] Add an `updateProfile` mutation that refreshes `User` in src/services/api.js and use it in src/components/ProfileForm.jsx
- [ ] T025 [US2] Read the user from `getProfile`, use the logout mutation, and reset the API cache in src/components/Navbar.jsx; keep clearing the feed, requests and connections slices until T034
- [ ] T026 [US2] Delete src/utils/userSlice.js and remove it from src/utils/appStore.js (depends on T021 to T025)

**Checkpoint**: All User Story 2 scenarios pass. Logging in as someone else shows none of the previous person's data.

---

## Phase 5: User Story 3 - Up-to-date lists (Priority: P2)

**Goal**: Lists always match the server.

**Independent Test**: Accept a request and return to Connections. Act on more than 10 feed profiles.

### Tests

- [ ] T027 [P] [US3] Test that accepting refreshes connections, rejecting does not, and a failure keeps the request visible in tests/requests.test.jsx
- [ ] T028 [P] [US3] Test sending a request, loading more after the last profile, and the end-of-feed message in tests/feed.test.jsx

### Implementation

- [ ] T029 [US3] Add the `getFeed`, `getRequests`, `getConnections`, `sendRequest` and `reviewRequest` endpoints with their tags (plan.md decision 2) in src/services/api.js
- [ ] T030 [P] [US3] Use `getConnections`, refetch on each visit, and correct the empty message to say there are no connections in src/components/Connections.jsx (depends on T029)
- [ ] T031 [P] [US3] Use `getRequests` and `reviewRequest` in src/components/Requests.jsx (depends on T029)
- [ ] T032 [US3] After a successful `sendRequest`, remove that person from the cached feed in src/services/api.js (depends on T029)
- [ ] T033 [US3] Use `getFeed` and `sendRequest`, refetching page 1 when the list is empty (plan.md decision 5), in src/components/Feed.jsx (depends on T032)
- [ ] T034 [US3] Delete src/utils/feedSlice.js, src/utils/requestsSlice.js and src/utils/connectionsSlice.js, and remove their uses from src/utils/appStore.js and src/components/Navbar.jsx (depends on T030, T031 and T033)
- [ ] T035 [US3] Confirm nothing imports `axios`, then uninstall it; changes package.json and package-lock.json (depends on T034)

**Checkpoint**: All User Story 3 scenarios pass with two real accounts.

---

## Phase 6: User Story 4 - Easier forms and buttons (Priority: P2)

**Goal**: Keyboard-friendly forms and no duplicate actions.

**Independent Test**: Log in with only the keyboard. Double-click each action with the network slowed down.

- [ ] T036 [P] [US4] Use a real form that submits with Enter, and disable the button while submitting, in src/components/Login.jsx
- [ ] T037 [P] [US4] Use a real form and disable the button while saving in src/components/ProfileForm.jsx
- [ ] T038 [US4] Let each page pass its own buttons to UserCard, and remove `cardType` and the action props, in src/components/UserCard.jsx, src/components/Feed.jsx, src/components/Requests.jsx and src/components/Connections.jsx
- [ ] T039 [US4] Disable Ignore, Interested, Accept and Reject while their request runs in src/components/Feed.jsx and src/components/Requests.jsx (depends on T038)
- [ ] T040 [P] [US4] Disable Logout while it runs in src/components/Navbar.jsx

**Checkpoint**: All User Story 4 scenarios pass.

---

## Phase 7: User Story 5 - Reliable chat (Priority: P3)

**Goal**: Messages reach both people over one connection.

**Independent Test**: Chat between two accounts in two browsers.

**⚠️ Blocked in part**: T043 and T044 need backend item BD-3.

- [ ] T041 [US5] Keep one socket for each open chat, reuse it for every message, and close it on leaving in src/components/chat.jsx
- [ ] T042 [US5] Send only the fields in plan.md decision 8, clear the input after sending, submit with Enter, and remove the "hello world" message and `console.log` in src/components/chat.jsx (depends on T041)
- [ ] T043 [US5] Agree the incoming event name with the backend, update plan.md decision 8 if it changes, and show incoming messages in src/components/chat.jsx (depends on T042 and BD-3)
- [ ] T044 [US5] Show when the connection is lost or refused, and rejoin the chat after reconnecting, in src/components/chat.jsx (depends on T043)

**Checkpoint**: All User Story 5 scenarios pass.

---

## Phase 8: Polish

**Purpose**: Naming, structure and docs. Do this when no other branch is open, because it moves most files.

- [ ] T045 [P] Change the page title to "DevTinder" in index.html
- [ ] T046 Rename src/components/chat.jsx to Chat.jsx and src/components/loader.jsx to Loader.jsx with `git mv` through a temporary name, because macOS ignores letter case, and update the imports
- [ ] T047 Move files into the final layout in plan.md under src/features/ and update the imports in src/App.jsx and tests/ (depends on T046)
- [ ] T048 [P] Update the features, tech stack, scripts and project structure in README.md (depends on T047)
- [ ] T049 Run lint, build and tests, then check every scenario in specs/001-review-improvements/spec.md in the browser (depends on T047)

---

## Dependencies & Execution Order

```text
Setup → US1 → Foundational → US2 → US3 → US4 → Polish
                               └→ US5 (backend BD-3 needed to finish)
```

- **US1** needs only Setup.
- **US2** needs Foundational. **US3** follows US2, because both change the API layer and Navbar.
- **US4** follows US3, because both change the same pages.
- **US5** needs US2. It can wait without holding up Polish.

## Parallel Examples

- **Setup**: T001 and T002
- **US1**: T004 and T005, then T008 to T011
- **US2**: T017 and T018
- **US3**: T027 and T028, then T030 and T031
- **US4**: T036, T037 and T040
- **US5**: none, as every task changes the same file

## Implementation Strategy

1. **MVP**: finish Setup and US1, test, and merge. This fixes the visible bugs without new architecture.
2. Merge each later story as its own small pull request.
3. Backend items BD-1 to BD-3 in spec.md belong in the backend repository. Do BD-1 first, as it is a security fix.

## Review Coverage

| Review point | Tasks |
|---|---|
| Stale connections | T027, T029 to T031 |
| Blank page after failed logout, unknown URLs | T005 to T007 |
| Hidden profile errors | T004, T008 |
| Chat opens a connection per message | T041, T042 |
| Expired session | T015, T018, T019 |
| Feed ends after 10 people | T028, T032, T033 |
| ProtectedRoute | T019 to T021 |
| RTK Query | T014 to T016, T024 to T026, T029 to T035 |
| Split UserCard | T038 |
| Group files by feature | T047 |
| Forms and disabled buttons | T036, T037, T039, T040 |
| Dependencies | T003, T035 |
| Lint, wording, title, file names | T001, T002, T030, T045, T046 |
| Tests | T012, T013, T017, T018, T027, T028 |
| Password hash, chat identity | BD-1, BD-3, T042 |
