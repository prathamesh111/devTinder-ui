# Feature Specification: Review Improvements

**Feature Branch**: `001-review-improvements`

**Created**: 2026-12-26

**Status**: Draft, awaiting maintainer review

**Input**: "Add all the reviewed points" from the architecture review of this app.

## User Scenarios & Testing

### User Story 1 - Clear messages and no dead ends (Priority: P1)

People always see a page and an understandable message when something goes wrong.

**Why this priority**: These are small, visible bugs that need no new architecture.

**Independent Test**: Stop the API, then try to log out and save a profile. Open an unknown URL.

**Acceptance Scenarios**:

1. **Given** I am logged in, **When** I open an unknown URL, **Then** I see "Page not found" and a link to the feed.
2. **Given** the API is down, **When** I log out, **Then** I stay on the page and see that logout failed.
3. **Given** the API is down, **When** I save my profile, **Then** I see an error.
4. **Given** a save failed, **When** the next save succeeds, **Then** the old error disappears.

---

### User Story 2 - Predictable sessions (Priority: P1)

Only logged-in people reach the app's pages, and an expired session leads to login.

**Why this priority**: Every other page depends on knowing who is logged in.

**Independent Test**: Open `/requests` logged out, log in, then delete the cookie and use another page.

**Acceptance Scenarios**:

1. **Given** I am logged out, **When** I open `/requests`, **Then** I go to login and no request data is loaded.
2. **Given** I was sent to login from `/requests`, **When** I log in, **Then** I return to `/requests`.
3. **Given** my session expired, **When** a page asks the API for data, **Then** I go to login.
4. **Given** I am logged in, **When** I open `/login`, **Then** I go to the feed.
5. **Given** the API is down, **When** I open the app, **Then** I see an error with a retry button, not the login page.

---

### User Story 3 - Up-to-date lists (Priority: P2)

The feed, requests and connections match what is on the server.

**Why this priority**: Stale lists make successful actions look broken.

**Independent Test**: Use an account with more than 10 people in its feed and at least one pending request.

**Acceptance Scenarios**:

1. **Given** I have already opened Connections, **When** I accept a request and go back, **Then** the new person is listed.
2. **Given** I reject a request, **When** I go back to Connections, **Then** the list is unchanged.
3. **Given** someone accepted my request, **When** I next open Connections, **Then** they are listed.
4. **Given** I have acted on all 10 loaded profiles, **When** more people exist, **Then** more profiles load automatically.
5. **Given** nobody is left, **When** I act on the last profile, **Then** I see the end-of-feed message.
6. **Given** an action fails, **When** I look at the list, **Then** the person is still there and I see an error.

---

### User Story 4 - Easier forms and buttons (Priority: P2)

Forms work with the keyboard, and actions cannot be sent twice by accident.

**Why this priority**: Improves every visit, but nothing is blocked without it.

**Independent Test**: Log in using only the keyboard, and double-click each action on a slow connection.

**Acceptance Scenarios**:

1. **Given** I filled in the login form, **When** I press Enter, **Then** it submits.
2. **Given** an action is running, **When** I click its button again, **Then** no second request is sent.

---

### User Story 5 - Reliable chat (Priority: P3)

Two connected people can exchange messages.

**Why this priority**: It cannot be finished until the API supports chat.

**Independent Test**: Open one chat in two browsers with two accounts and send messages both ways.

**Acceptance Scenarios**:

1. **Given** a chat is open, **When** I send several messages, **Then** only one connection is used.
2. **Given** a chat is open on both sides, **When** I send a message, **Then** both people see it once.
3. **Given** I leave the chat, **When** the page closes, **Then** the connection closes.

### Edge Cases

- The server gives no response, an empty response, or an HTML error page.
- A different person logs in on the same browser: they must not see the previous person's data.
- The connection drops during a chat.

## Requirements

### Functional Requirements

- **FR-001**: Unknown URLs MUST show a "Page not found" page. Logged-out visitors go to login.
- **FR-002**: Every failed action MUST show a readable message, even with no server response.
- **FR-003**: Pages other than login MUST NOT load data until the session is confirmed.
- **FR-004**: Login MUST return people to the page they first asked for. Signup goes to the profile page.
- **FR-005**: An expired session on any page MUST lead to login.
- **FR-006**: Cached data MUST be cleared on logout and when another person logs in.
- **FR-007**: Accepting a request MUST refresh connections. Rejecting one MUST NOT.
- **FR-008**: The feed MUST load more people until none are left.
- **FR-009**: Forms MUST submit with Enter, and buttons MUST be disabled while their action runs.
- **FR-010**: Each open chat MUST use one connection and close it on leaving.
- **FR-011**: The app MUST NOT send the sender's identity in chat messages. The API gets it from the session.
- **FR-012**: Login, sending a request and accepting a request MUST have automated tests.

### Key Entities

- **User**: a person's profile. The logged-in user is also a User.
- **Connection request**: links two users, with a status of ignored, interested, accepted or rejected.
- **Message**: text sent by one user to another.

## Success Criteria

- **SC-001**: No action or URL leads to a blank page.
- **SC-002**: After accepting a request, the person appears on the next visit to Connections without a refresh.
- **SC-003**: A person can browse the whole feed without refreshing.
- **SC-004**: Double-clicking any action sends one request.
- **SC-005**: Lint, build and all tests pass.

## Assumptions and Dependencies

These changes belong to the **backend repository** and have no tasks here:

- **BD-1**: Stop returning the password hash from signup, login and profile. Until then, it still reaches the browser.
- **BD-2**: Return 401, not 500, for an invalid token. Until then, that case shows the retry error instead of login.
- **BD-3**: Add Socket.IO that identifies the sender from the cookie and only allows chat between connections. **Blocks finishing User Story 5.**

Out of scope: TypeScript, which needs its own spec under the constitution.
