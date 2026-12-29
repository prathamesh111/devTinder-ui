import { screen, within } from "@testing-library/react";
import { http, HttpResponse } from "msw/http";
import { expect, test } from "vitest";
import { meera, meeraRequest, ravi } from "./fixtures";
import { server } from "./server";
import { clickMenuItem, renderApp } from "./utils";

const cardFor = (name) =>
  within(screen.getByRole("heading", { name }).closest("li"));

test("shows a loader, then everyone who sent a request", async () => {
  renderApp("/requests");
  expect(screen.getByRole("status", { name: "Loading" })).toBeInTheDocument();

  expect(await screen.findByRole("heading", { name: "Meera Kumar" })).toBeInTheDocument();
  expect(screen.getByRole("heading", { name: "Dev Kumar" })).toBeInTheDocument();
  expect(screen.queryByRole("status", { name: "Loading" })).not.toBeInTheDocument();
});

// Opens Connections, reviews Meera's request, then goes back to Connections
const reviewThenOpenConnections = async (button) => {
  let connections = [ravi];
  let fetches = 0;
  let reviewed;
  server.use(
    http.get("*/api/user/connections", () => {
      fetches++;
      return HttpResponse.json({ data: connections });
    }),
    http.post("*/api/request/review/:status/:requestId", ({ params }) => {
      reviewed = { ...params };
      if (params.status === "accepted") connections = [ravi, meera];
      return HttpResponse.json({});
    }),
  );

  const { user } = renderApp("/connections");
  await screen.findByRole("heading", { name: "Ravi Kumar" });
  await clickMenuItem(user, "Requests");
  await screen.findByRole("heading", { name: "Meera Kumar" });

  await user.click(cardFor("Meera Kumar").getByRole("button", { name: button }));
  await expect
    .poll(() => screen.queryByRole("heading", { name: "Meera Kumar" }))
    .not.toBeInTheDocument();
  expect(screen.getByRole("heading", { name: "Dev Kumar" })).toBeInTheDocument();

  await clickMenuItem(user, "Connections");
  await screen.findByRole("heading", { name: "Ravi Kumar" });
  return { reviewed, getFetches: () => fetches };
};

test("accepting removes the request and adds the person to Connections", async () => {
  const { reviewed, getFetches } = await reviewThenOpenConnections("Accept");

  expect(reviewed).toMatchObject({ status: "accepted", requestId: meeraRequest._id });
  expect(await screen.findByRole("heading", { name: "Meera Kumar" })).toBeInTheDocument();
  expect(getFetches()).toBe(2);
});

test("rejecting removes the request and doesn't fetch Connections again", async () => {
  const { reviewed, getFetches } = await reviewThenOpenConnections("Reject");

  expect(reviewed).toMatchObject({ status: "rejected", requestId: meeraRequest._id });
  expect(screen.queryByRole("heading", { name: "Meera Kumar" })).not.toBeInTheDocument();
  expect(getFetches()).toBe(1);
});

test("shows an error and keeps the request when a review fails", async () => {
  server.use(
    http.post("*/api/request/review/:status/:requestId", () =>
      HttpResponse.json({}, { status: 500 }),
    ),
  );
  const { user, store } = renderApp("/requests");
  await screen.findByRole("heading", { name: "Meera Kumar" });

  await user.click(cardFor("Meera Kumar").getByRole("button", { name: "Accept" }));

  expect(await screen.findByRole("alert")).toHaveTextContent("Could not review the request");
  expect(store.getState().requests).toHaveLength(2);
});

test("says so when there are no requests", async () => {
  server.use(http.get("*/api/users/requests/received", () => HttpResponse.json({ data: [] })));
  renderApp("/requests");
  expect(await screen.findByText("No requests found")).toBeInTheDocument();
});

test("shows an error when requests can't load", async () => {
  server.use(http.get("*/api/users/requests/received", () => HttpResponse.error()));
  renderApp("/requests");
  expect(await screen.findByRole("alert")).toHaveTextContent("Could not load requests");
});

test.todo("keeps the list visible when a review fails");
test.todo("the buttons are disabled while a review is being sent");
