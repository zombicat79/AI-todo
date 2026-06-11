import "bootstrap/dist/css/bootstrap.min.css";
import { renderFrontPage } from "./src/pages/home/home";

renderFrontPage();

/*function renderPlaceholderView(title: string, description: string): void {
  if (!appRoot) {
    throw new Error("App root not found");
  }

  appRoot.innerHTML = `
    <div class="text-center mb-4">
      <h1 class="display-6">AI Todo Demo</h1>
      <p class="text-muted">Choose an action to continue.</p>
    </div>
    <div class="card mx-auto" style="max-width: 680px;">
      <div class="card-body">
        <h2 class="h5 mb-3">${title}</h2>
        <p class="text-secondary">${description}</p>
        <div class="mt-4">
          <button id="back-button" class="btn btn-outline-secondary">Back to front page</button>
        </div>
      </div>
    </div>
  `;

  const backButton = document.getElementById("back-button");
  if (backButton) {
    backButton.addEventListener("click", renderFrontPage);
  }
} */


