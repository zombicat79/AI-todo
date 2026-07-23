import "./sortTool.css";
import { Task, TaskStatus, TaskPriority } from "../../models/tasks";
import { rerenderActiveView } from "../../components/viewSelector/viewSelector";

// ── Types ─────────────────────────────────────────────────────────────────────

export type SortCriteria = "status" | "priority" | "dueDate" | "createdAt";
export type SortOrder = "asc" | "desc";

export type SortState = {
  criteria: SortCriteria;
  order: SortOrder;
};

// ── Ranking maps (logical order, not alphabetical) ────────────────────────────

const STATUS_RANK: Record<TaskStatus, number> = {
  pending: 0,
  "in-progress": 1,
  completed: 2,
};

const PRIORITY_RANK: Record<TaskPriority, number> = {
  low: 0,
  medium: 1,
  high: 2,
};

// ── State ─────────────────────────────────────────────────────────────────────

let sortState: SortState = {
  criteria: "createdAt",
  order: "asc",
};

export function getSortState(): SortState {
  return sortState;
}

// ── Sort logic ────────────────────────────────────────────────────────────────

export function applySorting(tasks: Task[]): Task[] {
  const { criteria, order } = sortState;
  const direction = order === "asc" ? 1 : -1;

  return [...tasks].sort((a, b) => {
    let diff = 0;

    switch (criteria) {
      case "status":
        diff = STATUS_RANK[a.status] - STATUS_RANK[b.status];
        break;
      case "priority":
        diff = PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
        break;
      case "dueDate":
        diff = new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
        break;
      case "createdAt":
        diff = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        break;
    }

    return diff * direction;
  });
}

// ── Button IDs ────────────────────────────────────────────────────────────────

export const SORT_STATUS_BTN_ID = "sort-by-status-btn";
export const SORT_PRIORITY_BTN_ID = "sort-by-priority-btn";
export const SORT_DUE_DATE_BTN_ID = "sort-by-due-date-btn";
export const SORT_CREATED_AT_BTN_ID = "sort-by-created-at-btn";
export const SORT_ORDER_BTN_ID = "sort-order-btn";

const CRITERIA_BUTTON_IDS: Record<SortCriteria, string> = {
  status: SORT_STATUS_BTN_ID,
  priority: SORT_PRIORITY_BTN_ID,
  dueDate: SORT_DUE_DATE_BTN_ID,
  createdAt: SORT_CREATED_AT_BTN_ID,
};

// ── Render ────────────────────────────────────────────────────────────────────

export function renderSortTool(): string {
  return `
    <div class="sort-tool-container sort-tool-container--hidden" data-sort-tool>
      <p class="text-muted">Choose how to sort your tasks</p>
      <div class="btn-group sort-tool-group" role="group" aria-label="Sort tasks by">
        <button id="${SORT_STATUS_BTN_ID}" class="btn btn-outline-primary sort-criteria-btn" title="Sort by status">
          Status
        </button>
        <button id="${SORT_PRIORITY_BTN_ID}" class="btn btn-outline-primary sort-criteria-btn" title="Sort by priority">
          Priority
        </button>
        <button id="${SORT_DUE_DATE_BTN_ID}" class="btn btn-outline-primary sort-criteria-btn" title="Sort by due date">
          Due date
        </button>
        <button id="${SORT_CREATED_AT_BTN_ID}" class="btn btn-outline-primary sort-criteria-btn" title="Sort by creation date">
          Created
        </button>
        <button
          id="${SORT_ORDER_BTN_ID}"
          class="btn btn-outline-secondary sort-tool__order-btn"
          title="Toggle sort order"
          aria-label="Sort ascending"
        >
          <em class="sort-tool__order-icon">↑</em>
        </button>
      </div>
    </div>
  `;
}

// ── DOM helpers ───────────────────────────────────────────────────────────────

function setActiveCriteriaButton(activeCriteria: SortCriteria): void {
  document.querySelectorAll(".sort-criteria-btn").forEach((btn) => {
    const buttonId = (btn as HTMLElement).id;
    const isActive = buttonId === CRITERIA_BUTTON_IDS[activeCriteria];
    btn.classList.toggle("btn-primary", isActive);
    btn.classList.toggle("btn-outline-primary", !isActive);
    btn.setAttribute("aria-pressed", String(isActive));
  });
}

function updateOrderButton(): void {
  const btn = document.getElementById(SORT_ORDER_BTN_ID);
  if (!btn) return;

  const icon = btn.querySelector(".sort-tool__order-icon");
  if (icon) {
    icon.textContent = sortState.order === "asc" ? "↑" : "↓";
  }
  btn.setAttribute("aria-label", sortState.order === "asc" ? "Sort ascending" : "Sort descending");
  btn.classList.toggle("btn-primary", false);
  btn.classList.toggle("btn-outline-secondary", true);
}

export function toggleSortTool(): void {
  const container = document.querySelector<HTMLElement>("[data-sort-tool]");
  if (container) {
    container.classList.toggle("sort-tool-container--hidden");
  }
}

// ── Init ──────────────────────────────────────────────────────────────────────

export function initSortTool(): void {
  // Reflect initial state in the DOM
  setActiveCriteriaButton(sortState.criteria);
  updateOrderButton();

  // Criteria buttons
  (Object.entries(CRITERIA_BUTTON_IDS) as [SortCriteria, string][]).forEach(([criteria, id]) => {
    const btn = document.getElementById(id);
    if (!btn) return;

    btn.addEventListener("click", () => {
      sortState.criteria = criteria;
      setActiveCriteriaButton(criteria);
      void rerenderActiveView();
    });
  });

  // Order toggle button
  const orderBtn = document.getElementById(SORT_ORDER_BTN_ID);
  if (orderBtn) {
    orderBtn.addEventListener("click", () => {
      sortState.order = sortState.order === "asc" ? "desc" : "asc";
      updateOrderButton();
      void rerenderActiveView();
    });
  }
}
