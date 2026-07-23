import { appRoot } from "./../../constants";
import { renderCreateTaskForm } from "./../../features/taskForm/taskForm";
import { renderTaskDisplay } from "./taskDisplay";

export function renderFrontPage(): void {
  if (!appRoot) {
    throw new Error("App root not found");
  }

  appRoot.innerHTML = `
    <div class="text-center mb-4">
      <h1 class="display-6">Personal Task Manager</h1>
      <p class="text-muted">Manage your tasks with a simple front-page choice.</p>
    </div>
    <div class="row justify-content-center">
      <div class="col-12 col-md-8">
        <div class="card shadow-sm">
          <div class="card-body">
            <h2 class="h5 mb-3">Get started</h2>
            <p>Select whether you want to create a new task or inspect your existing tasks.</p>
            <div class="d-grid gap-3 mt-4">
              <button id="create-task-button" class="btn btn-primary btn-lg">Create new task</button>
              <button id="view-tasks-button" class="btn btn-outline-primary btn-lg">View current tasks</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  const createButton = document.getElementById("create-task-button");
  const viewButton = document.getElementById("view-tasks-button");

  if (createButton) {
    createButton.addEventListener("click", () => {
      renderCreateTaskForm(renderFrontPage);
    });
  }

  if (viewButton) {
    viewButton.addEventListener("click", () => {
      renderTaskDisplay(true);
    });
  }
}