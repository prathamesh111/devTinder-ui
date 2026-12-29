# DevTinder UI Constitution

## Core Principles

### I. Learning First
This is a learning project. The maintainer writes the feature code and MUST be able to explain every
change. AI assistants explain, give hints and review by default. They write feature code only when the
maintainer asks for it, which includes running `/speckit-implement`.

### II. One Source of Truth for API Data
Data that belongs to the server MUST have one cached copy. An action that changes server data MUST
update or invalidate every cached list it affects. For example, accepting a request makes the
connections list out of date. New API data SHOULD use RTK Query once it is introduced. Until then,
follow the existing Redux slices.

### III. Every State Is Handled
Every screen that loads data MUST handle loading, empty, error and success. Error handlers MUST cope
with no response from the server. An expired session MUST lead to the login page. An action button MUST
be disabled while its request is running.

### IV. Simple, Focused Components
A component SHOULD have one job. Prefer composition over props that switch a component between
different roles. Component files use PascalCase names. Avoid new dependencies and abstractions unless
the plan states the problem they solve.

### V. Safe and Accessible by Default
The UI MUST NOT store or log passwords, password hashes or tokens. Hiding something in the UI is not
access control, because the API must enforce it. Forms MUST work with the keyboard, inputs MUST have
labels, and errors MUST be announced to screen readers.

## Technical Constraints

- **Stack:** React, Vite, Redux Toolkit, React Router, Axios, Tailwind CSS and daisyUI, in JavaScript.
  Moving to TypeScript needs its own spec.
- **API:** owned by the separate devTinder backend repository. HTTP requests go through `/api` and
  send cookies.
- **API changes:** a feature that needs a new or changed endpoint MUST describe it in the spec, and
  the backend change MUST be available before the UI depends on it.

## Development Workflow

1. **Use a spec** for new features, changes to user-visible behavior and larger refactors. Small bug
   fixes, typos and styling tweaks do not need one.
2. Work in order: specify, clarify if needed, plan, tasks, implement. A spec says **what** and **why**.
   The plan says **how**.
3. Before merging, `npm run lint` and `npm run build` MUST pass, and the acceptance scenarios MUST be
   checked in the running app.
4. Once a test runner is set up, behavior changes MUST include tests. Until then, record the manual
   checks that were done.

## Governance

Plans and reviews MUST check these principles. An exception MUST be written in the plan with its
reason. Changes to this file use semantic versioning: MAJOR for removed or redefined principles, MINOR
for additions and PATCH for clarifications.

**Version**: 1.0.0 | **Ratified**: 2026-12-26 | **Last Amended**: 2026-12-26
