import "./viewSelector.css";
import { renderTaskList } from "../../features/taskList/taskList";
import { renderTaskGrid } from "../../features/taskGrid/taskGrid";
import { renderTaskCalendar } from "../../features/taskCalendar/taskCalendar";

export const LIST_MODE_BUTTON_ID = "task-list-mode-button";
export const GRID_MODE_BUTTON_ID = "task-grid-mode-button";
export const CALENDAR_MODE_BUTTON_ID = "task-calendar-mode-button";

export function setActiveModeButton(activeButtonId: string): void {
  const buttons = document.querySelectorAll(".view-selector-btn");
  buttons.forEach((button) => {
    const isActive = (button as HTMLElement).id === activeButtonId;
    button.classList.toggle("btn-primary", isActive);
    button.classList.toggle("btn-outline-primary", !isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });
}

export function renderViewSelector(): string {
  return `
    <div class="view-selector-container" data-view-selector>
      <p class="text-muted">Choose how to view your tasks</p>
      <div class="btn-group view-selector-group" role="group" aria-label="Task display modes">
        <button id="${LIST_MODE_BUTTON_ID}" class="btn btn-outline-primary view-selector-btn" aria-pressed="false" title="List view">
          <span class="me-2" aria-hidden="true">☰</span>List
        </button>
        <button id="${GRID_MODE_BUTTON_ID}" class="btn btn-outline-primary view-selector-btn" aria-pressed="false" title="Grid view">
          <span class="me-2" aria-hidden="true">▦</span>Grid
        </button>
        <button id="${CALENDAR_MODE_BUTTON_ID}" class="btn btn-outline-primary view-selector-btn" aria-pressed="false" title="Calendar view">
          <span class="me-2" aria-hidden="true">🗓</span>Calendar
        </button>
      </div>
    </div>
  `;
}

export function toggleViewSelector(): void {
  const container = document.querySelector<HTMLElement>("[data-view-selector]");
  if (container) {
    container.classList.toggle("view-selector-container--hidden");
  }
}

export function rerenderActiveView(): void {
  const activeButton = document.querySelector(".view-selector-btn.btn-primary") as HTMLElement | null;
  if (!activeButton) {
    return;
  }

  if (activeButton.id === LIST_MODE_BUTTON_ID) {
    void renderTaskList();
    return;
  }

  if (activeButton.id === GRID_MODE_BUTTON_ID) {
    void renderTaskGrid();
    return;
  }

  if (activeButton.id === CALENDAR_MODE_BUTTON_ID) {
    void renderTaskCalendar();
  }
}

export function initViewSelector(): void {
  const listButton = document.getElementById(LIST_MODE_BUTTON_ID);
  const gridButton = document.getElementById(GRID_MODE_BUTTON_ID);
  const calendarButton = document.getElementById(CALENDAR_MODE_BUTTON_ID);

  if (listButton) {
    listButton.addEventListener("click", () => {
      setActiveModeButton(LIST_MODE_BUTTON_ID);
      void renderTaskList();
    });
  }

  if (gridButton) {
    gridButton.addEventListener("click", () => {
      setActiveModeButton(GRID_MODE_BUTTON_ID);
      void renderTaskGrid();
    });
  }

  if (calendarButton) {
    calendarButton.addEventListener("click", () => {
      setActiveModeButton(CALENDAR_MODE_BUTTON_ID);
      void renderTaskCalendar();
    });
  }
}
