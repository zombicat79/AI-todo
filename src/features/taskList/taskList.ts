import { appRoot } from "./../../constants";
import { fetchTasks, deleteTask } from "./../../services/task-service";
import { Task } from "./../../models/tasks";
import { escapeHtml } from "./../../utils/helpers";

import { renderFrontPage } from "./../../pages/home/home";

export async function renderTaskList(): Promise<void> {
  if (!appRoot) {
    throw new Error("App root not found");
  }

  appRoot.innerHTML = `
    <div class="text-center mb-4">
      <h1 class="display-6">AI Todo Demo</h1>
      <p class="text-muted">Current tasks</p>
    </div>
    <div class="row justify-content-center">
      <div class="col-12 col-lg-10">
        <div id="tasks-container"></div>
        <div class="mt-4">
          <button id="tasks-back-button" class="btn btn-outline-secondary">Back to front page</button>
        </div>
      </div>
    </div>
  `;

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
            <div class="card mb-3" id="task-${t.id}">
              <div class="card-body">
                <div class="d-flex justify-content-between align-items-start mb-2">
                  <div class="flex-grow-1">
                    <h5 class="card-title mb-1">${escapeHtml(t.title)}</h5>
                    <small class="text-muted">${escapeHtml(t.status)}</small>
                  </div>
                  <button class="btn btn-sm btn-outline-danger delete-task-btn" data-task-id="${t.id}" title="Delete task">🗑️</button>
                </div>
                <p class="card-text small text-secondary mb-1">Priority: ${escapeHtml(t.priority)} · Due: ${escapeHtml(t.dueDate)}</p>
                <p class="card-text">${escapeHtml(t.description)}</p>
              </div>
            </div>
          `
          )
          .join("\n");

        // Attach delete listeners
        const deleteButtons = container.querySelectorAll(".delete-task-btn");
        deleteButtons.forEach((btn) => {
          btn.addEventListener("click", async (event) => {
            event.preventDefault();
            const taskId = parseInt((btn as HTMLElement).getAttribute("data-task-id") || "0", 10);
            if (isNaN(taskId)) {
                return null;
            }

            try {
              await deleteTask(taskId);
              await renderTaskList();
            } catch (err) {
              alert("Failed to delete task: " + (err instanceof Error ? err.message : String(err)));
            }
          });
        });
      }
    }
  } catch (err) {
    console.log(err);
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