import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterAll, afterEach, beforeAll, expect, vi } from "vitest";
import { server } from "./server";

let unhandled = [];

beforeAll(() =>
  server.listen({
    onUnhandledFrame({ frame, defaults }) {
      unhandled.push(frame.data?.request?.url ?? "unknown request");
      defaults.error();
    },
  }),
);

afterEach(() => {
  cleanup();
  server.resetHandlers();
  vi.restoreAllMocks();

  // The app catches failed requests, so check here that none were missing a handler
  const missed = unhandled;
  unhandled = [];
  expect(missed, "requests with no handler in tests/server.js").toEqual([]);
});

afterAll(() => server.close());
