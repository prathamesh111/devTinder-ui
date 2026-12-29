import { screen } from "@testing-library/react";
import { expect, test } from "vitest";
import Footer from "../src/components/Footer";
import Loader from "../src/components/loader";
import { renderWithProviders } from "./utils";

test("the footer shows the current year", () => {
  renderWithProviders(<Footer />);
  expect(screen.getByText(new RegExp(`Copyright © ${new Date().getFullYear()}`))).toBeInTheDocument();
});

test("the loader is announced to screen readers", () => {
  renderWithProviders(<Loader />);
  expect(screen.getByRole("status", { name: "Loading" })).toBeInTheDocument();
});
