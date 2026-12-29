import { screen } from "@testing-library/react";
import { http, HttpResponse } from "msw/http";
import { expect, test } from "vitest";
import { me } from "./fixtures";
import { server } from "./server";
import { renderApp } from "./utils";

test("fills the form with the saved profile", async () => {
  renderApp("/profile");
  expect(await screen.findByLabelText("First Name")).toHaveValue("Asha");
  expect(screen.getByLabelText("Last Name")).toHaveValue("Kumar");
  expect(screen.getByLabelText("Age")).toHaveValue("30");
  expect(screen.getByLabelText("Photo URL")).toHaveValue(me.photoUrl);
  expect(screen.getByLabelText("About")).toHaveValue("I like React");
});

test("previews changes, then saves them", async () => {
  let body;
  server.use(
    http.patch("*/api/profile/edit", async ({ request }) => {
      body = await request.json();
      return HttpResponse.json({ data: { ...me, ...body } });
    }),
  );
  const { user, store } = renderApp("/profile");
  const firstName = await screen.findByLabelText("First Name");

  await user.clear(firstName);
  await user.type(firstName, "Anita");
  expect(screen.getByRole("heading", { name: "Anita Kumar" })).toBeInTheDocument();
  expect(store.getState().user.firstName).toBe("Asha");

  await user.click(screen.getByRole("button", { name: "Update Profile" }));

  expect(await screen.findByRole("status")).toHaveTextContent("saved successfully");
  expect(body).toEqual({
    firstName: "Anita",
    lastName: "Kumar",
    age: 30,
    about: "I like React",
    photoUrl: me.photoUrl,
  });
  expect(store.getState().user.firstName).toBe("Anita");
});

test("shows the server's message when saving fails", async () => {
  server.use(
    http.patch("*/api/profile/edit", () =>
      HttpResponse.json({ message: "Failed", response: "Invalid Photo URL format" }, { status: 500 }),
    ),
  );
  const { user, store } = renderApp("/profile");

  await user.click(await screen.findByRole("button", { name: "Update Profile" }));

  expect(await screen.findByRole("alert")).toHaveTextContent("Invalid Photo URL format");
  expect(screen.queryByRole("status")).not.toBeInTheDocument();
  expect(store.getState().user).toEqual(me);
});

test.todo("shows an error when saving gets no response");
test.todo("clears an old error after a successful save");
test.todo("the button is disabled while saving");
