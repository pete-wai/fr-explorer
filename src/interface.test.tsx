// @vitest-environment jsdom
import React from "react";
import { afterEach, beforeAll, expect, test, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MantineProvider } from "@mantine/core";
import { App } from "./main";
import { compare, profile } from "./data";
vi.mock("./snapshot", () => import("./generated.json"));
vi.mock("./Scene", () => ({ default: () => null }));
beforeAll(() => {
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      disconnect() {}
      unobserve() {}
    },
  );
  window.scrollTo = () => {};
  Object.defineProperty(window, "matchMedia", {
    value: () => ({
      matches: false,
      addEventListener() {},
      removeEventListener() {},
      addListener() {},
      removeListener() {},
    }),
  });
});
afterEach(cleanup);
function open(hash: string) {
  history.replaceState(null, "", "#" + hash);
  render(
    <MantineProvider>
      <App />
    </MantineProvider>,
  );
}
test("direct link resolves the Class B rule and its effective dates", () => {
  open("rule?type=20x&cls=B&id=CDS-CSO-AVR");
  expect(
    screen.getByRole("heading", { name: "Availability Reporting" }),
  ).toBeTruthy();
  expect(screen.getByText("MUST")).toBeTruthy();
  expect(screen.getByText("Maintain certification")).toBeTruthy();
});
test("walkthrough layer selection changes the resolved force", async () => {
  open("walkthrough?step=3&cls=A");
  await userEvent.click(
    await screen.findByRole("button", { name: "Select Class B" }),
  );
  await waitFor(() =>
    expect(document.querySelector(".lessonText .force")?.textContent).toBe(
      "MUST",
    ),
  );
});
test("filter counts agree with the profile index", async () => {
  open("explore?type=Rev5&cls=C&party=Agencies&path=Agency");
  expect(
    screen.getByRole("heading", {
      name:
        profile("Rev5", "C", "Agencies", "Agency").length + " applicable rules",
    }),
  ).toBeTruthy();
});
test("comparison is symmetric and partitions the union of rule IDs", () => {
  const a = profile("20x", "A"),
    b = profile("Rev5", "A"),
    forward = compare(a, b),
    reverse = compare(b, a);
  expect(forward.length).toBe(new Set([...a, ...b].map((r) => r.id)).size);
  for (const r of forward)
    expect(reverse.find((x) => x.id === r.id)?.group).toBe(
      (
        { "Left only": "Right only", "Right only": "Left only" } as Record<
          string,
          string
        >
      )[r.group] ?? r.group,
    );
});
test("direct comparison exposes each result group", () => {
  open("compare?mode=classes&type=20x&cls=A&other=B");
  expect(
    screen.getByRole("heading", { name: "20x Class A vs. 20x Class B" }),
  ).toBeTruthy();
  expect(screen.getByRole("button", { name: /Changed/ })).toBeTruthy();
});
test("atlas resolves the selected ruleset, subset, and rule", async () => {
  open("home");
  const u = userEvent.setup();
  await u.click(
    screen.getByRole("button", {
      name: "CDS Rulesets Certification Data Sharing",
    }),
  );
  expect(screen.getByRole("heading", { name: "Subsets" })).toBeTruthy();
  await u.click(
    screen.getByRole("button", {
      name: "CSO Subsets General Provider Responsibilities",
    }),
  );
  await u.click(
    screen.getByRole("button", { name: "AVR Rules Availability Reporting" }),
  );
  await waitFor(() =>
    expect(
      screen.getByRole("link", { name: "Open full rule" }).getAttribute("href"),
    ).toContain("CDS-CSO-AVR"),
  );
});
test("comparison overlay follows a shared profile link", () => {
  open("home?section=CDS&subset=CSO&id=CDS-CSO-AVR&against=20x+B");
  expect(screen.getByText("Changed", { selector: "b" })).toBeTruthy();
  expect(document.querySelector(".compare-note")?.textContent).toContain(
    "20x B: MUST",
  );
});
