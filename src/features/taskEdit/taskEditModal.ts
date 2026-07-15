import { appRoot } from "./../../constants";
import { Task, TaskStatus, TaskPriority, RenderFunction } from "./../../models/tasks";
import { escapeHtml } from "./../../utils/helpers";
import { updateTask } from "./../../services/task-service";

function closeEditModal(): void {
  const modalRoot = document.getElementById("edit-task-modal-root");
  if (modalRoot) {
    modalRoot.remove();
  }
}

export function renderEditTaskModal(task: Task, onSuccessView: RenderFunction): void {
  closeEditModal();

  if (!appRoot) {
    throw new Error("App root not found");
  }

  const modalRoot = document.createElement("div");
  modalRoot.id = "edit-task-modal-root";
  modalRoot.className = "edit-task-modal-root";
  modalRoot.innerHTML = `
    <div id="edit-task-modal-backdrop" class="modal fade show d-block" tabindex="-1" role="dialog" aria-modal="true">
      <div class="modal-dialog modal-dialog-centered modal-lg" role="document">
        <div class="modal-content shadow">
          <div class="modal-header d-flex flex-wrap gap-2 justify-content-between">
            <div>
              <h2 class="h5 mb-0">Edit Task</h2>
              <p class="text-muted mb-0 small">Update the editable fields and save your changes.</p>
            </div>
            <div class="btn-close" id="edit-task-close-button" role="button" aria-label="Close">
                <p class="bold-text">X</p>
            </div>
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

  document.body.appendChild(modalRoot);

  const closeButton = document.getElementById("edit-task-close-button");
  const cancelButton = document.getElementById("edit-task-cancel-button");
  const backdrop = document.getElementById("edit-task-modal-backdrop");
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

  if (backdrop) {
    backdrop.addEventListener("click", (event) => {
      if (event.target === backdrop) {
        handleClose();
      }
    });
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
        await onSuccessView(updatedTask.dueDate);
      } catch (err) {
        alert("Failed to update task: " + (err instanceof Error ? err.message : String(err)));
      }
    });
  }
}