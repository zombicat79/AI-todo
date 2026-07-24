import { appRoot } from "./../../constants";
import { renderTaskList } from "../../features/taskList/taskList";
import { renderSidebar, initSidebar } from "./../../components/sidebar/sidebar";
import * as viewSelector from "./../../components/viewSelector/viewSelector";
import { renderFilterTool, initFilterTool } from "../../features/filterTool/filterTool";
import { renderSortTool, initSortTool } from "../../features/sortTool/sortTool";

export function renderTaskDisplay(asDefault: boolean): void {
  if (!appRoot) {
    throw new Error("App root not found");
  }

  appRoot.innerHTML = `
    <div class="task-display-wrapper">
      ${renderSidebar("left")}
      <div class="task-display-content">
        <div class="text-center mb-4">
          <h1 class="display-6">Personal Task Manager</h1>
        </div>
        <div class="tools-row">
          ${viewSelector.renderViewSelector()}
          ${renderSortTool()}
        </div>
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
  initSortTool();
  initFilterTool();

  if (asDefault) {
    viewSelector.setActiveModeButton(viewSelector.LIST_MODE_BUTTON_ID);
    void renderTaskList();
  }
}
