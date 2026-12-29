import { screen } from "@testing-library/react";
import { http, HttpResponse } from "msw/http";
import { expect, test } from "vitest";
import { ravi } from "./fixtures";
import { server } from "./server";
import { clickMenuItem, muteConsole, renderApp } from "./utils";

test("shows a loader, then each connection with a chat link", async () => {
  renderApp("/connections");
  expect(screen.getByRole("status", { name: "Loading" })).toBeInTheDocument();

  expect(await screen.findByRole("heading", { name: "Ravi Kumar" })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Chat" })).toHaveAttribute("href", `/chat/${ravi._id}`);
});

test("doesn't fetch again when the list is already loaded", async () => {
  let fetches = 0;
  server.use(
    http.get("*/api/user/connections", () => {
      fetches++;
      return HttpResponse.json({ data: [ravi] });
    }),
  );
  const { user } = renderApp("/connections");
  await screen.findByRole("link", { name: "Chat" });

  await clickMenuItem(user, "Profile");
  await screen.findByRole("heading", { name: "Edit Profile" });
  await clickMenuItem(user, "Connections");

  expect(await screen.findByRole("link", { name: "Chat" })).toBeInTheDocument();
  expect(fetches).toBe(1);
});

test("shows a message instead of a list when there are no connections", async () => {
  server.use(http.get("*/api/user/connections", () => HttpResponse.json({ data: [] })));
  renderApp("/connections");
  expect(await screen.findByText(/^No .* found$/)).toBeInTheDocument();
  expect(screen.queryByRole("heading", { name: "Connections" })).not.toBeInTheDocument();
});

test("shows an error when connections can't load", async () => {
  muteConsole();
  server.use(http.get("*/api/user/connections", () => HttpResponse.error()));
  renderApp("/connections");
  expect(await screen.findByRole("alert")).toHaveTextContent("Could not load connections");
});

test.todo("the empty message says there are no connections, not no requests");
