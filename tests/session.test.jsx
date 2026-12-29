import { screen } from "@testing-library/react";
import { http, HttpResponse } from "msw/http";
import { expect, test } from "vitest";
import { server } from "./server";
import { clickMenuItem, expireSession, fillStore, muteConsole, renderApp } from "./utils";

const expectLoggedOut = async (store) => {
  expect(await screen.findByRole("heading", { name: "Login" })).toBeInTheDocument();
  expect(window.location.pathname).toBe("/login");
  expect(store.getState()).toEqual({ user: null, feed: null, connections: null, requests: null });
  expect(screen.queryByAltText("Tailwind CSS Navbar component")).not.toBeInTheDocument();
};

test("a logged-out visitor goes to login", async () => {
  expireSession();
  const { store } = renderApp("/requests");
  await expectLoggedOut(store);
});

test("an expired session during an action goes to login", async () => {
  muteConsole();
  const { store, user } = renderApp("/feed");
  await screen.findByRole("heading", { name: "Ravi Kumar" });
  await screen.findByAltText("Tailwind CSS Navbar component");
  fillStore(store);

  expireSession();
  await user.click(screen.getByRole("button", { name: "Interested" }));

  await expectLoggedOut(store);
});

// Guards the layout effect in Wrapper: a page sends its request as soon as it opens
test("an expired session found while changing page goes to login", async () => {
  muteConsole();
  const { store, user } = renderApp("/feed");
  await screen.findByRole("heading", { name: "Ravi Kumar" });
  await screen.findByAltText("Tailwind CSS Navbar component");

  expireSession();
  await clickMenuItem(user, "Connections");

  await expectLoggedOut(store);
});

test("a server error doesn't log the person out", async () => {
  muteConsole();
  const { store, user } = renderApp("/feed");
  await screen.findByRole("heading", { name: "Ravi Kumar" });

  server.use(http.get("*/api/user/connections", () => new HttpResponse(null, { status: 500 })));
  await clickMenuItem(user, "Connections");

  expect(await screen.findByRole("alert")).toBeInTheDocument();
  expect(window.location.pathname).toBe("/connections");
  expect(store.getState().user).not.toBeNull();
});
