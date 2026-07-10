import { appRoot, getTasksDisplayer } from "./../../constants";
import { fetchTasks, updateTask } from "./../../services/task-service";
import { Task, TaskPriority, TaskStatus } from "./../../models/tasks";
import { renderEditTaskModal } from "../taskEdit/taskEditModal";
import { hydrateDeleteBtns, hydrateCompletionBtns, hydrateEditBtns} from "./../../events/click-events";
import { escapeHtml } from "./../../utils/helpers";

import { renderFrontPage } from "./../../pages/home/home";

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
            <div class="mt-4">
              <button id="tasks-back-button" class="btn btn-outline-secondary">Back to front page</button>
            </div>
          </div>
        </div>
      `;
  }

  const container = document.getElementById("tasks-container");
  try {
    const tasks: Task[] = await fetchTasks();
    if (container) {
      if (tasks.length === 0) {
        container.innerHTML = "<div class='alert alert-info'>No tasks found.</div>";
      } else {
        container.innerHTML = tasks
          .map(
            (t) => `
            <div class="card mb-3 ${t.status === 'completed' ? 'task-completed' : ''}" id="task-${t.id}">
              <div class="card-body">
                <div class="d-flex justify-content-between align-items-start mb-2">
                  <div class="flex-grow-1">
                    <h5 class="card-title mb-1">${escapeHtml(t.title)}</h5>
                    <small class="text-muted">${escapeHtml(t.status)}</small>
                  </div>
                  <div class="d-flex gap-2 align-items-center">
                    <button class="btn btn-sm btn-success mark-complete-btn" data-task-id="${t.id}" title="Mark task as completed">✓ Mark as done</button>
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

  const back = document.getElementById("tasks-back-button");
  if (back) {
    back.addEventListener("click", renderFrontPage);
  }
}