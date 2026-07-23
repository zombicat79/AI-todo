import { appRoot, getTasksDisplayer } from "./../../constants";
import { fetchTasks, updateTask } from "./../../services/task-service";
import { Task } from "./../../models/tasks";
import { hydrateDeleteBtns, hydrateCompletionBtns, hydrateEditBtns} from "./../../events/click-events";
import { escapeHtml } from "./../../utils/helpers";
import { applyFilters } from "../filterTool/filterTool";
import { applySorting } from "../sortTool/sortTool";

export async function renderTaskList(): Promise<void> {
  if (!appRoot) {
    throw new Error("App root not found");
  }

  const tasksDisplayer = getTasksDisplayer();
  if (!tasksDisplayer) {
      throw new Error("Tasks displayer not found");
  } else {
      tasksDisplayer.innerHTML = `
        <div class="row justify-content-center">
          <div class="col-12 col-lg-10">
            <div id="tasks-container"></div>
          </div>
        </div>
      `;
  }

  const container = document.getElementById("tasks-container");
  try {
    const allTasks: Task[] = await fetchTasks();
    const tasks = applySorting(applyFilters(allTasks));
    if (container) {
      if (tasks.length === 0) {
        container.innerHTML = `<div class='alert alert-info'>${allTasks.length === 0 ? "No tasks found." : "No tasks match the current filters."}</div>`;
      } else {
        container.innerHTML = tasks
          .map(
            (t) => `
            <div class="card mb-3 ${t.status === 'completed' ? 'task-completed' : ''} ${t.status === 'in-progress' ? 'task-progress' : ''}" id="task-${t.id}">
              <div class="card-body">
                <div class="d-flex justify-content-between align-items-start mb-2">
                  <div class="flex-grow-1">
                    <h5 class="card-title mb-1">${escapeHtml(t.title)}</h5>
                    <small class="text-muted">${escapeHtml(t.status)}</small>
                  </div>
                  <div class="d-flex gap-2 align-items-center">
                    <button class="btn btn-sm ${t.status === 'completed' ? 'btn-success' : 'btn-outline-success'} mark-complete-btn" data-task-id="${t.id}" title="Mark task as completed">${t.status === 'completed' ? '✓ Task completed' : 'Mark as done'}</button>
                    <button class="btn btn-sm btn-outline-primary edit-task-btn" data-task-id="${t.id}" title="Edit task">✏️</button>
                    <button class="btn btn-sm btn-outline-danger delete-task-btn" data-task-id="${t.id}" title="Delete task">🗑️</button>
                  </div>
                </div>
                <p class="card-text small text-secondary mb-1">Priority: ${escapeHtml(t.priority)} · Due: ${escapeHtml(t.dueDate)}</p>
                <p class="card-text">${escapeHtml(t.description)}</p>
              </div>
            </div>
          `
          )
          .join("\n");

        // Attach delete listeners
        hydrateDeleteBtns(container);
        hydrateCompletionBtns(container, tasks);
        hydrateEditBtns(container, tasks);
      }
    }
  } catch {
    // minimal handling
    if (container) {
      container.innerHTML = "<div class='alert alert-danger'>Failed to load tasks.</div>";
    }
  }
}