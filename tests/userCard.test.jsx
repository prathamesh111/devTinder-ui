import { screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import UserCard from "../src/components/UserCard";
import { ravi } from "./fixtures";
import { renderWithProviders } from "./utils";

test("shows the person's details and no actions by default", () => {
  renderWithProviders(<UserCard user={{ ...ravi, gender: "male" }} />);

  expect(screen.getByRole("heading", { name: "Ravi Kumar" })).toBeInTheDocument();
  expect(screen.getByRole("img", { name: "Ravi" })).toHaveAttribute("src", ravi.photoUrl);
  expect(screen.getByText("male")).toBeInTheDocument();
  expect(screen.getByText("Backend developer")).toBeInTheDocument();
  expect(screen.queryByRole("button")).not.toBeInTheDocument();
  expect(screen.queryByRole("link")).not.toBeInTheDocument();
});

test.each([
  ["Ignore", "ignored"],
  ["Interested", "interested"],
])("feed card: %s sends %s with the user's id", async (button, status) => {
  const handleSendRequest = vi.fn();
  const { user } = renderWithProviders(
    <UserCard user={ravi} cardType="feed" handleSendRequest={handleSendRequest} />,
  );

  await user.click(screen.getByRole("button", { name: button }));

  expect(handleSendRequest).toHaveBeenCalledExactlyOnceWith(status, ravi._id);
});

test.each([
  ["Reject", "rejected"],
  ["Accept", "accepted"],
])("request card: %s sends %s with the request's id", async (button, status) => {
  const reviewRequests = vi.fn();
  const { user } = renderWithProviders(
    <UserCard user={ravi} cardType="requests" requestId="r1" reviewRequests={reviewRequests} />,
  );

  await user.click(screen.getByRole("button", { name: button }));

  expect(reviewRequests).toHaveBeenCalledExactlyOnceWith(status, "r1");
});

test("connection card links to the chat with that person", () => {
  renderWithProviders(<UserCard user={ravi} cardType="connections" />);
  expect(screen.getByRole("link", { name: "Chat" })).toHaveAttribute("href", `/chat/${ravi._id}`);
});

test("feed card shortens an about text of more than 150 words", () => {
  const words = Array.from({ length: 151 }, (_, i) => `word${i + 1}`);
  renderWithProviders(<UserCard user={{ ...ravi, about: words.join(" ") }} cardType="feed" />);

  expect(screen.getByText(/word150…$/)).toBeInTheDocument();
  expect(screen.queryByText(/word151/)).not.toBeInTheDocument();
});

test("feed card shows an about text of exactly 150 words in full", () => {
  const about = Array.from({ length: 150 }, (_, i) => `word${i + 1}`).join(" ");
  renderWithProviders(<UserCard user={{ ...ravi, about }} cardType="feed" />);
  expect(screen.getByText(about)).toBeInTheDocument();
});
