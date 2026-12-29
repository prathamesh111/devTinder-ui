import { screen } from "@testing-library/react";
import { http, HttpResponse } from "msw/http";
import { expect, test } from "vitest";
import Navbar from "../src/components/Navbar";
import { server } from "./server";
import { clickMenuItem, fillStore, renderApp, renderWithProviders } from "./utils";

test("the home page opens the feed", async () => {
  renderApp("/");
  expect(await screen.findByRole("heading", { name: "Ravi Kumar" })).toBeInTheDocument();
  expect(window.location.pathname).toBe("/feed");
});

test.each([
  ["Profile", "/profile", "Edit Profile"],
  ["Connections", "/connections", "Connections"],
  ["Requests", "/requests", "Requests"],
])("the menu opens %s", async (item, path, heading) => {
  const { user } = renderApp("/feed");
  await clickMenuItem(user, item);
  expect(await screen.findByRole("heading", { name: heading })).toBeInTheDocument();
  expect(window.location.pathname).toBe(path);
});

// Tested on its own, because in the full app the 401 after logout also clears the data
test("the logout button clears all data", async () => {
  const { user, store } = renderWithProviders(<Navbar />);
  fillStore(store);

  await clickMenuItem(user, "Logout");

  await expect
    .poll(() => store.getState())
    .toEqual({ user: null, feed: null, connections: null, requests: null });
});

test("logging out goes to login", async () => {
  const { user } = renderApp("/feed");
  await screen.findByRole("heading", { name: "Ravi Kumar" });
  await screen.findByAltText("Tailwind CSS Navbar component");

  server.use(
    http.get("*/api/profile/view", () => new HttpResponse(null, { status: 401 })),
    http.get("*/api/feed", () => new HttpResponse(null, { status: 401 })),
  );
  await clickMenuItem(user, "Logout");

  expect(await screen.findByRole("heading", { name: "Login" })).toBeInTheDocument();
  expect(window.location.pathname).toBe("/login");
});

test("a failed logout shows the error page and keeps the person logged in", async () => {
  server.use(http.post("*/api/logout", () => HttpResponse.error()));
  const { user, store } = renderApp("/feed");
  await clickMenuItem(user, "Logout");

  expect(await screen.findByRole("heading", { name: "Something went wrong" })).toBeInTheDocument();
  expect(window.location.pathname).toBe("/error");
  expect(store.getState().user).not.toBeNull();
});

test("an unknown URL shows Page not found, with a way back to the feed", async () => {
  const { user } = renderApp("/no/such/page");
  expect(screen.getByRole("heading", { name: "Page not found" })).toBeInTheDocument();

  await user.click(screen.getByRole("link", { name: "Go to Feed" }));
  expect(await screen.findByRole("heading", { name: "Ravi Kumar" })).toBeInTheDocument();
});

test.todo("the logout button is disabled while logging out");
