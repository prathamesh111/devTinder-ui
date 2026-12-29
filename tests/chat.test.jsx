import { screen } from "@testing-library/react";
import { beforeEach, expect, test, vi } from "vitest";
import { createSocketConnection } from "../src/utils/socket";
import { me, ravi } from "./fixtures";
import { clickMenuItem, muteConsole, renderApp } from "./utils";

// Chat has no backend yet. These tests describe what the screen sends today,
// so expect to rewrite them when chat is finished.
vi.mock("../src/utils/socket", () => ({ createSocketConnection: vi.fn() }));

let sockets;

beforeEach(() => {
  muteConsole();
  sockets = [];
  createSocketConnection.mockImplementation(() => {
    const socket = { emit: vi.fn(), disconnect: vi.fn() };
    sockets.push(socket);
    return socket;
  });
});

const openChat = async () => {
  const app = renderApp(`/chat/${ravi._id}`);
  await expect.poll(() => sockets.length).toBe(1);
  return app;
};

test("joins the chat with the chosen person", async () => {
  await openChat();
  expect(sockets[0].emit).toHaveBeenCalledExactlyOnceWith("joinChat", {
    firstname: me.firstName,
    userId: me._id,
    targetUserId: ravi._id,
  });
});

test("disconnects when leaving the page", async () => {
  const { user } = await openChat();
  expect(sockets[0].disconnect).not.toHaveBeenCalled();

  await clickMenuItem(user, "Profile");
  await screen.findByRole("heading", { name: "Edit Profile" });

  expect(sockets[0].disconnect).toHaveBeenCalledOnce();
});

test("sends the typed message", async () => {
  const { user } = await openChat();
  await user.type(screen.getByLabelText("Message"), "Hi Ravi");
  await user.click(screen.getByRole("button", { name: "Send" }));

  expect(sockets.at(-1).emit).toHaveBeenCalledWith("sendMessage", {
    firstname: me.firstName,
    userId: me._id,
    targetUserId: ravi._id,
    text: "Hi Ravi",
  });
});

test("doesn't send a blank message", async () => {
  const { user } = await openChat();
  await user.type(screen.getByLabelText("Message"), "   ");
  await user.click(screen.getByRole("button", { name: "Send" }));

  const events = sockets.flatMap((socket) => socket.emit.mock.calls.map(([event]) => event));
  expect(events).toEqual(["joinChat"]);
});

test.todo("shows sent and received messages");
test.todo("uses one connection for every message");
