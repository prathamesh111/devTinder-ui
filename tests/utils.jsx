import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw/http";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router";
import { vi } from "vitest";
import App from "../src/App";
import { createAppStore } from "../src/utils/appStore";
import { addConnection } from "../src/utils/connectionsSlice";
import { addFeed } from "../src/utils/feedSlice";
import { addRequests } from "../src/utils/requestsSlice";
import { addUser } from "../src/utils/userSlice";
import { dev, me, meeraRequest, ravi } from "./fixtures";
import { server } from "./server";

// Opens the real app at a path, with an empty store
export const renderApp = (path) => {
  window.history.pushState({}, "", path);
  const store = createAppStore();
  render(<App store={store} />);
  return { store, user: userEvent.setup() };
};

// Renders one component on its own
export const renderWithProviders = (ui) => {
  const store = createAppStore();
  render(
    <Provider store={store}>
      <MemoryRouter>{ui}</MemoryRouter>
    </Provider>,
  );
  return { store, user: userEvent.setup() };
};

// Loads data into every part of the store, to check later that it is cleared
export const fillStore = (store) =>
  act(() => {
    store.dispatch(addUser(me));
    store.dispatch(addFeed([ravi, dev]));
    store.dispatch(addConnection([ravi]));
    store.dispatch(addRequests([meeraRequest]));
  });

// Opens the avatar menu and clicks one of its items
export const clickMenuItem = async (user, name) => {
  await user.click(await screen.findByAltText("Tailwind CSS Navbar component"));
  await user.click(screen.getByText(name, { selector: "details a, details button" }));
};

// Every request now fails as if the session had expired
export const expireSession = () =>
  server.use(http.all("*/api/*", () => new HttpResponse("Please log in", { status: 401 })));

// Hides messages the app logs on purpose when a request fails
export const muteConsole = () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.spyOn(console, "log").mockImplementation(() => {});
};
