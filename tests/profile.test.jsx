import { fireEvent, screen } from "@testing-library/react";
import { http, HttpResponse } from "msw/http";
import { expect, test } from "vitest";
import { me } from "./fixtures";
import { server } from "./server";
import { renderApp } from "./utils";

test("fills the form with the saved profile", async () => {
  renderApp("/profile");
  expect(await screen.findByLabelText("First Name")).toHaveValue("Asha");
  expect(screen.getByLabelText("Last Name")).toHaveValue("Kumar");
  expect(screen.getByLabelText("Age")).toHaveValue(30);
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
  expect(screen.getByRole("heading", { name: "Anita Kumar, 30" })).toBeInTheDocument();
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

test("shows an error when saving gets no response, and clears it after a good save", async () => {
  server.use(http.patch("*/api/profile/edit", () => HttpResponse.error(), { once: true }));
  const { user } = renderApp("/profile");

  await user.click(await screen.findByRole("button", { name: "Update Profile" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("Could not save your profile");

  await user.click(screen.getByRole("button", { name: "Update Profile" }));
  expect(await screen.findByRole("status")).toBeInTheDocument();
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
});

test("the button is disabled while saving, so only one request is sent", async () => {
  let saves = 0;
  let finish;
  const waiting = new Promise((resolve) => (finish = resolve));
  server.use(
    http.patch("*/api/profile/edit", async () => {
      saves++;
      await waiting;
      return HttpResponse.json({ data: me });
    }),
  );
  const { user } = renderApp("/profile");

  await user.click(await screen.findByRole("button", { name: "Update Profile" }));
  const button = screen.getByRole("button", { name: "Saving…" });
  expect(button).toBeDisabled();
  await user.click(button);

  finish();
  expect(await screen.findByRole("button", { name: "Update Profile" })).toBeEnabled();
  expect(saves).toBe(1);
});

test("saves with Enter, and hides the success message on the next edit", async () => {
  const { user } = renderApp("/profile");
  await user.type(await screen.findByLabelText("Last Name"), "a{Enter}");
  expect(await screen.findByRole("status")).toHaveTextContent("saved successfully");

  await user.type(screen.getByLabelText("About"), "!");
  expect(screen.queryByRole("status")).not.toBeInTheDocument();
});

test("the preview explains when the photo can't be loaded", async () => {
  renderApp("/profile");
  fireEvent.error(await screen.findByRole("img", { name: "Your profile" }));
  expect(screen.getByText(/photo can't be loaded/)).toBeInTheDocument();
});
