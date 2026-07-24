import "./filterTool.css";
import { Task, TaskPriority, TaskStatus } from "../../models/tasks";
import { rerenderActiveView } from "../../components/viewSelector/viewSelector";

const ALL_STATUSES: TaskStatus[] = ["pending", "in-progress", "completed"];
const ALL_PRIORITIES: TaskPriority[] = ["low", "medium", "high"];

const STATUS_LABELS: Record<TaskStatus, string> = {
  pending: "Pending",
  "in-progress": "In Progress",
  completed: "Completed",
};

const PRIORITY_LABELS: Record<TaskPriority, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
};

export type FilterState = {
  search: string;
  statuses: Set<TaskStatus>;
  priorities: Set<TaskPriority>;
};

let filterState: FilterState = {
  search: "",
  statuses: new Set(ALL_STATUSES),
  priorities: new Set(ALL_PRIORITIES),
};

export function getFilterState(): FilterState {
  return filterState;
}

export function applyFilters(tasks: Task[]): Task[] {
  const { search, statuses, priorities } = filterState;
  const searchLower = search.trim().toLowerCase();

  return tasks.filter((task) => {
    if (statuses.size > 0 && !statuses.has(task.status)) {
      return false;
    }

    if (priorities.size > 0 && !priorities.has(task.priority)) {
      return false;
    }

    if (searchLower) {
      const matchesTitle = task.title.toLowerCase().includes(searchLower);
      const matchesDescription = task.description.toLowerCase().includes(searchLower);
      if (!matchesTitle && !matchesDescription) {
        return false;
      }
    }

    return true;
  });
}

function renderCheckboxGroup<T extends string>(
  groupName: string,
  values: T[],
  labels: Record<T, string>,
  inputClass: string,
  dataAttribute: string
): string {
  return values
    .map(
      (value) => `
        <label class="filter-tool__checkbox">
          <input
            type="checkbox"
            class="filter-tool__checkbox-input ${inputClass}"
            name="${groupName}"
            value="${value}"
            data-${dataAttribute}="${value}"
            checked
          />
          <span class="filter-tool__checkbox-label">${labels[value]}</span>
        </label>
      `
    )
    .join("");
}

export function renderFilterTool(): string {
  return `
    <aside class="filter-tool" data-filter-tool aria-label="Task filters">
      <div class="filter-tool__header">
        <h2 class="filter-tool__title">Filters</h2>
        <p class="filter-tool__subtitle">Narrow down your task search</p>
      </div>

      <div class="filter-tool__section">
        <label class="filter-tool__label" for="filter-tool-search">Search</label>
        <input
          type="search"
          id="filter-tool-search"
          class="filter-tool__search"
          placeholder="Title or description..."
          autocomplete="off"
        />
      </div>

      <fieldset class="filter-tool__section">
        <legend class="filter-tool__label">Status</legend>
        <div class="filter-tool__checkbox-group">
          ${renderCheckboxGroup("filter-status", ALL_STATUSES, STATUS_LABELS, "filter-tool__status-input", "filter-status")}
        </div>
      </fieldset>

      <fieldset class="filter-tool__section">
        <legend class="filter-tool__label">Priority</legend>
        <div class="filter-tool__checkbox-group">
          ${renderCheckboxGroup("filter-priority", ALL_PRIORITIES, PRIORITY_LABELS, "filter-tool__priority-input", "filter-priority")}
        </div>
      </fieldset>
    </aside>
  `;
}

export function showFilterTool(): void {
  const filterTool = document.querySelector<HTMLElement>("[data-filter-tool]");
  if (filterTool) {
    filterTool.classList.add("filter-tool--visible");
  }
}

export function hideFilterTool(): void {
  const filterTool = document.querySelector<HTMLElement>("[data-filter-tool]");
  if (filterTool) {
    filterTool.classList.remove("filter-tool--visible");
  }
}

export function toggleFilterTool(): void {
  const filterTool = document.querySelector<HTMLElement>("[data-filter-tool]");
  if (filterTool) {
    filterTool.classList.toggle("filter-tool--visible");
  }
}

function syncCheckboxGroup<T extends string>(
  selector: string,
  dataAttribute: string,
  selectedValues: Set<T>
): void {
  document.querySelectorAll<HTMLInputElement>(selector).forEach((input) => {
    const value = input.getAttribute(`data-${dataAttribute}`) as T | null;
    if (value) {
      input.checked = selectedValues.has(value);
    }
  });
}

function updateStatusFilters(): void {
  const selectedStatuses = new Set<TaskStatus>();
  document.querySelectorAll<HTMLInputElement>(".filter-tool__status-input:checked").forEach((input) => {
    const status = input.getAttribute("data-filter-status") as TaskStatus | null;
    if (status) {
      selectedStatuses.add(status);
    }
  });
  filterState.statuses = selectedStatuses;
}

function updatePriorityFilters(): void {
  const selectedPriorities = new Set<TaskPriority>();
  document.querySelectorAll<HTMLInputElement>(".filter-tool__priority-input:checked").forEach((input) => {
    const priority = input.getAttribute("data-filter-priority") as TaskPriority | null;
    if (priority) {
      selectedPriorities.add(priority);
    }
  });
  filterState.priorities = selectedPriorities;
}

function notifyFilterChange(): void {
  void rerenderActiveView();
}

export function initFilterTool(): void {
  const searchInput = document.getElementById("filter-tool-search") as HTMLInputElement | null;
  if (searchInput) {
    searchInput.value = filterState.search;
    searchInput.addEventListener("input", () => {
      filterState.search = searchInput.value;
      notifyFilterChange();
    });
  }

  syncCheckboxGroup(".filter-tool__status-input", "filter-status", filterState.statuses);
  document.querySelectorAll<HTMLInputElement>(".filter-tool__status-input").forEach((input) => {
    input.addEventListener("change", () => {
      updateStatusFilters();
      notifyFilterChange();
    });
  });

  syncCheckboxGroup(".filter-tool__priority-input", "filter-priority", filterState.priorities);
  document.querySelectorAll<HTMLInputElement>(".filter-tool__priority-input").forEach((input) => {
    input.addEventListener("change", () => {
      updatePriorityFilters();
      notifyFilterChange();
    });
  });
}
