import { http, HttpResponse } from "msw/http";
import { setupServer } from "msw/node";
import { devRequest, me, meeraRequest, dev, ravi } from "./fixtures";

// The API as a logged-in user sees it when everything works.
// A test can replace any of these with server.use(...).
export const server = setupServer(
  http.get("*/api/profile/view", () => HttpResponse.json(me)),
  http.patch("*/api/profile/edit", async ({ request }) =>
    HttpResponse.json({ data: { ...me, ...(await request.json()) } }),
  ),
  http.post("*/api/login", () => HttpResponse.json(me)),
  http.post("*/api/signup", () => HttpResponse.json({ data: me }, { status: 201 })),
  http.post("*/api/logout", () => HttpResponse.json({ message: "Logged out" })),
  http.get("*/api/feed", () => HttpResponse.json({ data: [ravi, dev] })),
  http.post("*/api/request/send/:status/:userId", () => HttpResponse.json({})),
  http.get("*/api/user/connections", () => HttpResponse.json({ data: [ravi] })),
  http.get("*/api/users/requests/received", () =>
    HttpResponse.json({ data: [meeraRequest, devRequest] }),
  ),
  http.post("*/api/request/review/:status/:requestId", () => HttpResponse.json({})),
);
