import { describe, it, expect, beforeEach } from "@jest/globals";
import { renderInitialApp } from "./index";

beforeEach(() => {
  document.body.innerHTML = "<div id='app'></div>";
});

describe("renderInitialApp", () => {
  it("injects starter HTML into the app container", () => {
    renderInitialApp();

    const appRoot = document.getElementById("app");
    expect(appRoot).not.toBeNull();
    expect(appRoot?.innerHTML).toContain("AI Todo Demo");
    expect(appRoot?.querySelector("#task-app")).not.toBeNull();
  });
});
