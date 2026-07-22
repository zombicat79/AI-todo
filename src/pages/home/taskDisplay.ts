import { appRoot } from "./../../constants";
import { renderTaskList } from "../../features/taskList/taskList";
import { renderSidebar, initSidebar } from "./../../components/sidebar/sidebar";
import * as viewSelector from "./../../components/viewSelector/viewSelector";
import { renderFilterTool, initFilterTool } from "../../features/filterTool/filterTool";

export function renderTaskDisplay(asDefault: boolean): void {
  if (!appRoot) {
    throw new Error("App root not found");
  }

  appRoot.innerHTML = `
    <div class="task-display-wrapper">
      ${renderSidebar("left")}
      <div class="task-display-content">
        <div class="text-center mb-4">
          <h1 class="display-6">AI Todo Demo</h1>
          <p class="text-muted">Choose how to view your tasks</p>
        </div>
        ${viewSelector.renderViewSelector()}
        <div class="tasks-layout">
          ${renderFilterTool()}
          <div id="tasks-displayer" class="tasks-displayer">
            <div id="tasks-container"></div>
          </div>
        </div>
      </div>
    </div>
  `;

  initSidebar(appRoot);
  viewSelector.initViewSelector();
  initFilterTool();

  if (asDefault) {
    viewSelector.setActiveModeButton(viewSelector.LIST_MODE_BUTTON_ID);
    void renderTaskList();
  }
}
