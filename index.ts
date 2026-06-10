import "bootstrap/dist/css/bootstrap.min.css";

const appRoot = document.getElementById("app");

export function renderInitialApp(): void {
  if (!appRoot) {
    throw new Error("App root not found");
  }

  appRoot.innerHTML = `
    <div class="text-center mb-4">
      <h1 class="display-6">AI Todo Demo</h1>
      <p class="text-muted">Manage your tasks with full CRUD and report download support.</p>
    </div>
    <div id="task-app" class="row"></div>
  `;
}

renderInitialApp();

