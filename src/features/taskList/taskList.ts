import { appRoot, getTasksDisplayer } from "./../../constants";
import { deleteTask, fetchTasks, updateTask } from "./../../services/task-service";
import { Task, TaskPriority, TaskStatus } from "./../../models/tasks";
import { escapeHtml } from "./../../utils/helpers";

import { renderFrontPage } from "./../../pages/home/home";

function closeEditModal(): void {
  const modalRoot = document.getElementById("edit-task-modal-root");
  if (modalRoot) {
    modalRoot.remove();
  }
}

function renderEditTaskModal(task: Task): void {
  closeEditModal();

  if (!appRoot) {
    throw new Error("App root not found");
  }

  const modalRoot = document.createElement("div");
  modalRoot.id = "edit-task-modal-root";
  modalRoot.innerHTML = `
    <div class="modal fade show d-block" tabindex="-1" role="dialog" aria-modal="true" style="background: rgba(0, 0, 0, 0.5);">
      <div class="modal-dialog modal-dialog-centered modal-lg" role="document">
        <div class="modal-content shadow">
          <div class="modal-header">
            <div>
              <h2 class="h5 mb-0">Edit Task</h2>
              <p class="text-muted mb-0 small">Update the editable fields and save your changes.</p>
            </div>
            <button type="button" class="btn-close" id="edit-task-close-button" aria-label="Close"></button>
          </div>
          <div class="modal-body">
            <form id="edit-task-form" class="mb-0">
              <div class="mb-3">
                <label for="edit-task-title" class="form-label">Title</label>
                <input type="text" id="edit-task-title" class="form-control" required value="${escapeHtml(task.title)}" />
              </div>
              <div class="mb-3">
                <label for="edit-task-description" class="form-label">Description</label>
                <textarea id="edit-task-description" class="form-control" rows="3">${escapeHtml(task.description)}</textarea>
              </div>
              <div class="row g-3 mb-3">
                <div class="col-md-6">
                  <label for="edit-task-status" class="form-label">Status</label>
                  <select id="edit-task-status" class="form-select" required>
                    <option value="pending" ${task.status === "pending" ? "selected" : ""}>Pending</option>
                    <option value="in-progress" ${task.status === "in-progress" ? "selected" : ""}>In Progress</option>
                    <option value="completed" ${task.status === "completed" ? "selected" : ""}>Completed</option>
                  </select>
                </div>
                <div class="col-md-6">
                  <label for="edit-task-priority" class="form-label">Priority</label>
                  <select id="edit-task-priority" class="form-select" required>
                    <option value="low" ${task.priority === "low" ? "selected" : ""}>Low</option>
                    <option value="medium" ${task.priority === "medium" ? "selected" : ""}>Medium</option>
                    <option value="high" ${task.priority === "high" ? "selected" : ""}>High</option>
                  </select>
                </div>
              </div>
              <div class="mb-3">
                <label for="edit-task-due-date" class="form-label">Due date</label>
                <input type="date" id="edit-task-due-date" class="form-control" required value="${escapeHtml(task.dueDate)}" />
              </div>
              <div class="mb-3">
                <label class="form-label">Created at</label>
                <div class="form-control-plaintext text-muted">${escapeHtml(task.createdAt)}</div>
              </div>
              <div class="d-flex justify-content-end gap-2">
                <button type="button" id="edit-task-cancel-button" class="btn btn-outline-secondary">Cancel</button>
                <button type="submit" class="btn btn-primary">Save changes</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  `;

  appRoot.appendChild(modalRoot);

  const closeButton = document.getElementById("edit-task-close-button");
  const cancelButton = document.getElementById("edit-task-cancel-button");
  const editForm = document.getElementById("edit-task-form") as HTMLFormElement | null;

  const handleClose = (): void => {
    closeEditModal();
  };

  if (closeButton) {
    closeButton.addEventListener("click", handleClose);
  }

  if (cancelButton) {
    cancelButton.addEventListener("click", handleClose);
  }

  if (editForm) {
    editForm.addEventListener("submit", async (event) => {
      event.preventDefault();

      const titleEl = document.getElementById("edit-task-title") as HTMLInputElement | null;
      const descriptionEl = document.getElementById("edit-task-description") as HTMLTextAreaElement | null;
      const statusEl = document.getElementById("edit-task-status") as HTMLSelectElement | null;
      const priorityEl = document.getElementById("edit-task-priority") as HTMLSelectElement | null;
      const dueDateEl = document.getElementById("edit-task-due-date") as HTMLInputElement | null;

      const updatedTask: Task = {
        id: task.id,
        title: titleEl ? titleEl.value.trim() : task.title,
        description: descriptionEl ? descriptionEl.value.trim() : task.description,
        status: statusEl ? (statusEl.value as TaskStatus) : task.status,
        priority: priorityEl ? (priorityEl.value as TaskPriority) : task.priority,
        dueDate: dueDateEl ? dueDateEl.value : task.dueDate,
        createdAt: task.createdAt,
      };

      try {
        await updateTask(updatedTask);
        closeEditModal();
        await renderTaskList();
      } catch (err) {
        alert("Failed to update task: " + (err instanceof Error ? err.message : String(err)));
      }
    });
  }
}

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
            <div class="card mb-3" id="task-${t.id}">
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
        const deleteButtons = container.querySelectorAll(".delete-task-btn");
        deleteButtons.forEach((btn) => {
          btn.addEventListener("click", async (event) => {
            event.preventDefault();
            const taskId = parseInt((btn as HTMLElement).getAttribute("data-task-id") || "0", 10);
            if (isNaN(taskId)) {
              return;
            }

            try {
              await deleteTask(taskId);
              await renderTaskList();
            } catch (err) {
              alert("Failed to delete task: " + (err instanceof Error ? err.message : String(err)));
            }
          });
        });

        const completeButtons = container.querySelectorAll(".mark-complete-btn");
        completeButtons.forEach((btn) => {
          btn.addEventListener("click", async (event) => {
            event.preventDefault();
            const taskId = parseInt((btn as HTMLElement).getAttribute("data-task-id") || "0", 10);
            if (isNaN(taskId)) {
              return;
            }

            const task = tasks.find((item) => item.id === taskId);
            if (!task || task.status === "completed") {
              return;
            }

            try {
              await updateTask({
                ...task,
                status: "completed",
              });
              await renderTaskList();
            } catch (err) {
              alert("Failed to complete task: " + (err instanceof Error ? err.message : String(err)));
            }
          });
        });

        const editButtons = container.querySelectorAll(".edit-task-btn");
        editButtons.forEach((btn) => {
          btn.addEventListener("click", (event) => {
            event.preventDefault();
            const taskId = parseInt((btn as HTMLElement).getAttribute("data-task-id") || "0", 10);
            if (isNaN(taskId)) {
              return;
            }

            const task = tasks.find((item) => item.id === taskId);
            if (task) {
              renderEditTaskModal(task);
            }
          });
        });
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