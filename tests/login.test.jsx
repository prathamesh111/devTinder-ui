import { screen } from "@testing-library/react";
import { http, HttpResponse } from "msw/http";
import { beforeEach, expect, test } from "vitest";
import { me } from "./fixtures";
import { server } from "./server";
import { renderApp } from "./utils";

beforeEach(() => {
  server.use(
    http.get("*/api/profile/view", () => new HttpResponse("Please log in", { status: 401 })),
  );
});

const fillLogin = async (user) => {
  await user.type(screen.getByLabelText("Email Id"), "asha@example.com");
  await user.type(screen.getByLabelText("Password"), "Secret@123");
};

test("logs in with the typed details and opens the feed", async () => {
  let body;
  server.use(
    http.post("*/api/login", async ({ request }) => {
      body = await request.json();
      return HttpResponse.json(me);
    }),
  );
  const { user, store } = renderApp("/login");

  await fillLogin(user);
  await user.click(screen.getByRole("button", { name: "Login" }));

  expect(await screen.findByRole("heading", { name: "Ravi Kumar" })).toBeInTheDocument();
  expect(window.location.pathname).toBe("/feed");
  expect(body).toEqual({ email: "asha@example.com", password: "Secret@123" });
  expect(store.getState().user).toEqual(me);
});

test("signs up with the typed details and opens the profile", async () => {
  let body;
  server.use(
    http.post("*/api/signup", async ({ request }) => {
      body = await request.json();
      return HttpResponse.json({ data: me }, { status: 201 });
    }),
  );
  const { user } = renderApp("/login");

  await user.click(screen.getByRole("button", { name: /New User/ }));
  await user.type(screen.getByLabelText("First Name"), "Asha");
  await user.type(screen.getByLabelText("Last Name"), "Kumar");
  await fillLogin(user);
  await user.click(screen.getByRole("button", { name: "Signup" }));

  expect(await screen.findByRole("heading", { name: "Edit Profile" })).toBeInTheDocument();
  expect(window.location.pathname).toBe("/profile");
  expect(body).toEqual({
    firstName: "Asha",
    lastName: "Kumar",
    email: "asha@example.com",
    password: "Secret@123",
  });
});

test("shows the server's message when login fails, and clears it when switching forms", async () => {
  server.use(
    http.post(
      "*/api/login",
      () => new HttpResponse("Error logging in: Invalid credentials", { status: 500 }),
    ),
  );
  const { user } = renderApp("/login");

  await fillLogin(user);
  await user.click(screen.getByRole("button", { name: "Login" }));

  expect(await screen.findByRole("alert")).toHaveTextContent("Invalid credentials");
  expect(window.location.pathname).toBe("/login");

  await user.click(screen.getByRole("button", { name: /New User/ }));
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
});

test.each([
  ["login", "Login"],
  ["signup", "Signup"],
])("shows a general message when %s gets no response", async (endpoint, button) => {
  server.use(http.post(`*/api/${endpoint}`, () => HttpResponse.error()));
  const { user } = renderApp("/login");

  if (endpoint === "signup") await user.click(screen.getByRole("button", { name: /New User/ }));
  await user.click(screen.getByRole("button", { name: button }));

  expect(await screen.findByRole("alert")).toHaveTextContent("Something Went Wrong");
});

test("shows name fields only when signing up", async () => {
  const { user } = renderApp("/login");
  expect(screen.queryByLabelText("First Name")).not.toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: /New User/ }));
  expect(screen.getByLabelText("First Name")).toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: /Existing user/ }));
  expect(screen.queryByLabelText("First Name")).not.toBeInTheDocument();
});

test.todo("Enter submits the form");
test.todo("the button is disabled while logging in or signing up");
