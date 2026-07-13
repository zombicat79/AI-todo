import { appRoot } from "./../../constants";
import { renderTaskList } from "./../../features/taskList/taskList";
import { renderTaskGrid } from "./../../features/taskGrid/taskGrid";
import { renderTaskCalendar } from "./../../features/taskCalendar/taskCalendar";

function setActiveModeButton(activeButtonId: string): void {
  const buttons = document.querySelectorAll(".task-view-mode-btn");
  buttons.forEach((button) => {
    const isActive = (button as HTMLElement).id === activeButtonId;
    button.classList.toggle("btn-primary", isActive);
    button.classList.toggle("btn-outline-primary", !isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });
}

export function renderTaskDisplay(asDefault: boolean): void {
  if (!appRoot) {
    throw new Error("App root not found");
  }

  appRoot.innerHTML = `
    <div class="text-center mb-4">
      <h1 class="display-6">AI Todo Demo</h1>
      <p class="text-muted">Choose how to view your tasks</p>
    </div>
    <div class="row justify-content-center mb-4">
      <div class="col-12 col-lg-10 d-flex justify-content-center">
        <div class="btn-group task-view-mode-group" role="group" aria-label="Task display modes">
          <button id="task-list-mode-button" class="btn btn-primary task-view-mode-btn" aria-pressed="true" title="List view">
            <span class="me-2" aria-hidden="true">☰</span>List
          </button>
          <button id="task-grid-mode-button" class="btn btn-outline-primary task-view-mode-btn" aria-pressed="false" title="Grid view">
            <span class="me-2" aria-hidden="true">▦</span>Grid
          </button>
          <button id="task-calendar-mode-button" class="btn btn-outline-primary task-view-mode-btn" aria-pressed="false" title="Calendar view">
            <span class="me-2" aria-hidden="true">🗓</span>Calendar
          </button>
        </div>
      </div>
    </div>
    <div id="tasks-displayer" class="row justify-content-center">
      <div class="col-12 col-lg-10">
        <div id="tasks-container"></div>
      </div>
    </div>
  `;

  const listButton = document.getElementById("task-list-mode-button");
  const gridButton = document.getElementById("task-grid-mode-button");
  const calendarButton = document.getElementById("task-calendar-mode-button");

  if (listButton) {
    listButton.addEventListener("click", () => {
      setActiveModeButton("task-list-mode-button");
      void renderTaskList();
    });
  }

  if (gridButton) {
    gridButton.addEventListener("click", () => {
      setActiveModeButton("task-grid-mode-button");
      void renderTaskGrid();
    });
  }

  if (calendarButton) {
    calendarButton.addEventListener("click", () => {
      setActiveModeButton("task-calendar-mode-button");
      void renderTaskCalendar();
    });
  }

  if (asDefault) {
    void renderTaskList();
  }
}