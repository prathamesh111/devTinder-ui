import { screen } from "@testing-library/react";
import { http, HttpResponse } from "msw/http";
import { expect, test } from "vitest";
import { ravi } from "./fixtures";
import { server } from "./server";
import { muteConsole, renderApp } from "./utils";

test("shows a loader, then the first person", async () => {
  renderApp("/feed");
  expect(screen.getByRole("status", { name: "Loading" })).toBeInTheDocument();

  expect(await screen.findByRole("heading", { name: "Ravi Kumar" })).toBeInTheDocument();
  expect(screen.queryByRole("status", { name: "Loading" })).not.toBeInTheDocument();
  expect(screen.queryByRole("heading", { name: "Dev Kumar" })).not.toBeInTheDocument();
});

test.each([
  ["Interested", "interested"],
  ["Ignore", "ignored"],
])("%s sends the request and moves to the next person", async (button, status) => {
  let sent;
  server.use(
    http.post("*/api/request/send/:status/:userId", ({ params }) => {
      sent = { ...params };
      return HttpResponse.json({});
    }),
  );
  const { user } = renderApp("/feed");
  await screen.findByRole("heading", { name: "Ravi Kumar" });

  await user.click(screen.getByRole("button", { name: button }));

  expect(await screen.findByRole("heading", { name: "Dev Kumar" })).toBeInTheDocument();
  expect(screen.queryByRole("heading", { name: "Ravi Kumar" })).not.toBeInTheDocument();
  expect(sent).toMatchObject({ status, userId: ravi._id });
});

test("keeps the person on screen when sending fails", async () => {
  muteConsole();
  let calls = 0;
  server.use(
    http.post("*/api/request/send/:status/:userId", () => {
      calls++;
      return HttpResponse.json({}, { status: 500 });
    }),
  );
  const { user } = renderApp("/feed");
  await screen.findByRole("heading", { name: "Ravi Kumar" });

  await user.click(screen.getByRole("button", { name: "Interested" }));

  await expect.poll(() => calls).toBe(1);
  expect(screen.getByRole("heading", { name: "Ravi Kumar" })).toBeInTheDocument();
});

test("shows the end message when nobody is left", async () => {
  server.use(http.get("*/api/feed", () => HttpResponse.json({ data: [] })));
  renderApp("/feed");
  expect(await screen.findByText(/End of the Feed/)).toBeInTheDocument();
});

test("shows an error when the feed can't load", async () => {
  muteConsole();
  server.use(http.get("*/api/feed", () => HttpResponse.error()));
  renderApp("/feed");
  expect(await screen.findByRole("alert")).toHaveTextContent("Could not load the feed");
});

test.todo("loads more people after the first 10");
test.todo("shows an error when Interested or Ignore fails");
test.todo("the buttons are disabled while a request is being sent");
