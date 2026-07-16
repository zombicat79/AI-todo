import { appRoot } from "./../../constants";
import { createTask, NewTask } from "./../../services/task-service";
import { TaskStatus, TaskPriority, RenderFunction, TaskPreload } from "./../../models/tasks";
import * as viewSelector from "./../../components/viewSelector/viewSelector";
import { renderTaskDisplay } from "./../../pages/home/taskDisplay";
import { renderTaskCalendar } from "../taskCalendar/taskCalendar";
import { renderTaskGrid } from "../taskGrid/taskGrid";
import { renderTaskList } from "../taskList/taskList";

export async function renderCreateTaskForm(onSuccesView: RenderFunction, preload?: TaskPreload): Promise<void> {
  if (!appRoot) {
    throw new Error("App root not found");
  }

  const now = new Date();
  const createdAtValue = now.toISOString().slice(0, 16);

  appRoot.innerHTML = `
    <div class="text-center mb-4">
      <h1 class="display-6">AI Todo Demo</h1>
      <p class="text-muted">Fill in the details to create a new task.</p>
    </div>
    <div class="row justify-content-center">
      <div class="col-12 col-lg-8">
        <div class="card shadow-sm">
          <div class="card-body">
            <h2 class="h5 mb-3">New Task</h2>
            <form id="task-form" class="mb-3">
              <div class="mb-3">
                <label for="task-title" class="form-label">Title</label>
                <input type="text" id="task-title" class="form-control" data-preload-key="title" required />
              </div>
              <div class="mb-3">
                <label for="task-description" class="form-label">Description</label>
                <textarea id="task-description" class="form-control" data-preload-key="description" rows="3"></textarea>
              </div>
              <div class="row g-3 mb-3">
                <div class="col-md-6">
                  <label for="task-status" class="form-label">Status</label>
                  <select id="task-status" class="form-select" data-preload-key="status" required>
                    <option value="pending">Pending</option>
                    <option value="in-progress">In Progress</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
                <div class="col-md-6">
                  <label for="task-priority" class="form-label">Priority</label>
                  <select id="task-priority" class="form-select" data-preload-key="priority" required>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
              </div>
              <div class="mb-3">
                <label for="task-due-date" class="form-label">Due date</label>
                <input type="date" id="task-due-date" class="form-control" data-preload-key="dueDate" required />
              </div>
              <div class="mb-3">
                <label for="task-created-at" class="form-label">Created at</label>
                <input type="datetime-local" id="task-created-at" class="form-control" value="${createdAtValue}" readonly />
              </div>
              <button type="submit" class="btn btn-primary">Save task</button>
            </form>
            <div class="mt-4">
              <button id="create-back-button" class="btn btn-outline-secondary">Cancel</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  const taskForm = document.getElementById("task-form") as HTMLFormElement | null;
  const backButton = document.getElementById("create-back-button");

  function syncViewSelector(): void {
    switch(true) {
      case onSuccesView === renderTaskCalendar:
        viewSelector.setActiveModeButton(viewSelector.CALENDAR_MODE_BUTTON_ID);
        break;
      case onSuccesView === renderTaskGrid:
        viewSelector.setActiveModeButton(viewSelector.GRID_MODE_BUTTON_ID);
        break;
      default: // list view
        viewSelector.setActiveModeButton(viewSelector.LIST_MODE_BUTTON_ID);
    }
  }

  if (taskForm) {
    const titleEl = document.getElementById("task-title") as HTMLInputElement | null;
    const descEl = document.getElementById("task-description") as HTMLTextAreaElement | null;
    const statusEl = document.getElementById("task-status") as HTMLSelectElement | null;
    const priorityEl = document.getElementById("task-priority") as HTMLSelectElement | null;
    const dueDateEl = document.getElementById("task-due-date") as HTMLInputElement | null;

    if (preload) {
      const formFields = Array.from([titleEl, descEl, statusEl, priorityEl, dueDateEl]);
      for (const field of formFields) {
        if (field) {
          const expectedData = field.getAttribute("data-preload-key") as keyof TaskPreload | null;
          if (expectedData) {
            const preloadValue = preload[expectedData];
            if (typeof preloadValue !== "undefined") {
              field.value = String(preloadValue);
            }
          }
        }
      }
    }

    taskForm.addEventListener("submit", async (event) => {
      event.preventDefault();

      const payload: NewTask = {
        title: titleEl ? titleEl.value.trim() : "",
        description: descEl ? descEl.value.trim() : "",
        status: statusEl ? (statusEl.value as TaskStatus) : "pending",
        priority: priorityEl ? (priorityEl.value as TaskPriority ) : "medium",
        dueDate: dueDateEl ? dueDateEl.value : "",
      };

      try {
        await createTask(payload);
        renderTaskDisplay(false);
        onSuccesView();
        syncViewSelector();
      } catch (err) {
        // minimal error handling per instructions
        // show error to user
        // eslint-disable-next-line no-console
        console.error(err);
        alert("Failed to create task: " + (err instanceof Error ? err.message : String(err)));
      }
    });
  }

  if (backButton) {
    backButton.addEventListener("click", () => {
      renderTaskDisplay(false);
      onSuccesView();
      syncViewSelector();
    });
  }
}