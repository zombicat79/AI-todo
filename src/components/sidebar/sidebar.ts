import "./sidebar.css";
import { renderFrontPage } from "../../pages/home/home";
import { toggleFilterTool } from "../../features/filterTool/filterTool";
import { toggleViewSelector } from "../viewSelector/viewSelector";
import { toggleSortTool } from "../../features/sortTool/sortTool";

export type SidebarPosition = "left" | "right";

type SidebarState = "folded" | "unfolded";

let sidebarState: SidebarState = "folded";
let outsideClickHandler: ((event: MouseEvent) => void) | null = null;

function getPositionClass(position: SidebarPosition): string {
  return position === "left" ? "sidebar--left" : "sidebar--right";
}

function getStateClass(): string {
  return sidebarState === "folded" ? "sidebar--folded" : "sidebar--unfolded";
}

export function renderSidebar(position: SidebarPosition): string {
  return `
    <aside
      class="sidebar ${getPositionClass(position)} ${getStateClass()}"
      data-sidebar
      aria-label="Navigation sidebar"
    >
      <button
        type="button"
        class="sidebar__toggle"
        aria-label="Toggle sidebar"
        aria-expanded="${sidebarState === "unfolded"}"
        aria-controls="sidebar-panel"
      >
        <span class="sidebar__hamburger" aria-hidden="true">☰</span>
      </button>
      <div id="sidebar-panel" class="sidebar__panel" role="region" aria-hidden="${sidebarState === "folded"}">
        <div class="sidebar__header">
          <h2 class="sidebar__title">Navigation</h2>
        </div>
        <nav class="sidebar__content" aria-label="Sidebar navigation">
          <ul class="sidebar__list">
            <li>
              <span id="tasks-back-button" class="sidebar__link">&larr; Back to front page</span>
            </li>
            <li class="sidebar__item">
              <span id="sidebar-task-views-button" class="sidebar__link sidebar__link--active">Task views</span>
            </li>
            <li class="sidebar__item">
              <span id="sidebar-filters-button" class="sidebar__link">Filters</span>
            </li>
            <li class="sidebar__item">
              <span id="sidebar-sort-button" class="sidebar__link">Sort</span>
            </li>
          </ul>
        </nav>
      </div>
    </aside>
  `;
}

function updateSidebarElement(sidebar: HTMLElement): void {
  sidebar.classList.toggle("sidebar--folded", sidebarState === "folded");
  sidebar.classList.toggle("sidebar--unfolded", sidebarState === "unfolded");

  const toggleButton = sidebar.querySelector(".sidebar__toggle");
  const panel = sidebar.querySelector(".sidebar__panel");

  toggleButton?.setAttribute("aria-expanded", String(sidebarState === "unfolded"));
  panel?.setAttribute("aria-hidden", String(sidebarState === "folded"));
}

function detachOutsideClickHandler(): void {
  if (outsideClickHandler) {
    document.removeEventListener("click", outsideClickHandler);
    outsideClickHandler = null;
  }
}

function attachOutsideClickHandler(sidebar: HTMLElement): void {
  detachOutsideClickHandler();

  outsideClickHandler = (event: MouseEvent) => {
    if (!sidebar.contains(event.target as Node)) {
      sidebarState = "folded";
      updateSidebarElement(sidebar);
      detachOutsideClickHandler();
    }
  };

  setTimeout(() => {
    if (outsideClickHandler) {
      document.addEventListener("click", outsideClickHandler);
    }
  }, 0);
}

function toggleSidebar(sidebar: HTMLElement): void {
  sidebarState = sidebarState === "folded" ? "unfolded" : "folded";
  updateSidebarElement(sidebar);

  if (sidebarState === "unfolded") {
    attachOutsideClickHandler(sidebar);
  } else {
    detachOutsideClickHandler();
  }
}

export function initSidebar(root: ParentNode = document): void {
  detachOutsideClickHandler();
  sidebarState = "folded";

  const sidebar = root.querySelector("[data-sidebar]") as HTMLElement | null;
  if (!sidebar) {
    return;
  }

  updateSidebarElement(sidebar);

  const toggleButton = sidebar.querySelector(".sidebar__toggle");
  toggleButton?.addEventListener("click", (event) => {
    event.stopPropagation();
    toggleSidebar(sidebar);
  });

  const back = document.getElementById("tasks-back-button");
  if (back) {
    back.addEventListener("click", renderFrontPage);
  }

  const filtersButton = document.getElementById("sidebar-filters-button");
  if (filtersButton) {
    filtersButton.addEventListener("click", () => {
      filtersButton.classList.toggle("sidebar__link--active");
      toggleFilterTool();
    });
  }

  const taskViewsButton = document.getElementById("sidebar-task-views-button");
  if (taskViewsButton) {
    taskViewsButton.addEventListener("click", () => {
      taskViewsButton.classList.toggle("sidebar__link--active");
      toggleViewSelector();
    });
  }

  const sortButton = document.getElementById("sidebar-sort-button");
  if (sortButton) {
    sortButton.addEventListener("click", () => {
      sortButton.classList.toggle("sidebar__link--active");
      toggleSortTool();
    });
  }
}
