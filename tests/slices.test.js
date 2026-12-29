import { describe, expect, test } from "vitest";
import { createAppStore } from "../src/utils/appStore";
import { addConnection, removeConnections } from "../src/utils/connectionsSlice";
import { addFeed, removeFeed, removeuserFromFeed } from "../src/utils/feedSlice";
import { addRequests, emptyReqUsers, removeFromRequests } from "../src/utils/requestsSlice";
import { addUser, removeUser } from "../src/utils/userSlice";
import { dev, devRequest, me, meeraRequest, ravi } from "./fixtures";

test("everything starts as null, meaning not loaded yet", () => {
  expect(createAppStore().getState()).toEqual({
    user: null,
    feed: null,
    connections: null,
    requests: null,
  });
});

describe.each([
  ["user", addUser, removeUser, me],
  ["feed", addFeed, removeFeed, [ravi, dev]],
  ["connections", addConnection, removeConnections, [ravi]],
  ["requests", addRequests, emptyReqUsers, [meeraRequest]],
])("%s", (key, fill, empty, data) => {
  test("can be filled and then emptied back to null", () => {
    const store = createAppStore();

    store.dispatch(fill(data));
    expect(store.getState()[key]).toEqual(data);

    store.dispatch(empty());
    expect(store.getState()[key]).toBeNull();
  });
});

test("removes only the chosen person from the feed", () => {
  const store = createAppStore();
  store.dispatch(addFeed([ravi, dev]));
  store.dispatch(removeuserFromFeed(ravi._id));
  expect(store.getState().feed).toEqual([dev]);
});

test("removes only the chosen request", () => {
  const store = createAppStore();
  store.dispatch(addRequests([meeraRequest, devRequest]));
  store.dispatch(removeFromRequests(meeraRequest._id));
  expect(store.getState().requests).toEqual([devRequest]);
});
