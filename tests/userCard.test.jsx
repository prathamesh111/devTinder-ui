import { screen } from "@testing-library/react";
import { expect, test } from "vitest";
import UserCard from "../src/components/UserCard";
import { ravi } from "./fixtures";
import { renderWithProviders } from "./utils";

// The buttons belong to each page, so feed, requests and connections tests cover them

test("shows the person's details and no actions by default", () => {
  renderWithProviders(<UserCard user={{ ...ravi, gender: "male" }} />);

  expect(screen.getByRole("heading", { name: "Ravi Kumar" })).toBeInTheDocument();
  expect(screen.getByRole("img", { name: "Ravi" })).toHaveAttribute("src", ravi.photoUrl);
  expect(screen.getByText("male")).toBeInTheDocument();
  expect(screen.getByText("Backend developer")).toBeInTheDocument();
  expect(screen.queryByRole("button")).not.toBeInTheDocument();
  expect(screen.queryByRole("link")).not.toBeInTheDocument();
});

test("shows the actions passed to it", () => {
  renderWithProviders(
    <UserCard user={ravi}>
      <button>Wave</button>
    </UserCard>,
  );
  expect(screen.getByRole("button", { name: "Wave" })).toBeInTheDocument();
});

test("large card shortens an about text of more than 150 words", () => {
  const words = Array.from({ length: 151 }, (_, i) => `word${i + 1}`);
  renderWithProviders(<UserCard user={{ ...ravi, about: words.join(" ") }} large />);

  expect(screen.getByText(/word150…$/)).toBeInTheDocument();
  expect(screen.queryByText(/word151/)).not.toBeInTheDocument();
});

test("large card shows an about text of exactly 150 words in full", () => {
  const about = Array.from({ length: 150 }, (_, i) => `word${i + 1}`).join(" ");
  renderWithProviders(<UserCard user={{ ...ravi, about }} large />);
  expect(screen.getByText(about)).toBeInTheDocument();
});
