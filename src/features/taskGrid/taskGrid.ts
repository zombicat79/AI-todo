import { appRoot, getTasksDisplayer } from "./../../constants";
import { fetchTasks } from "./../../services/task-service";
import { Task, TaskStatus } from "./../../models/tasks";
import { escapeHtml } from "./../../utils/helpers";

import { renderFrontPage } from "./../../pages/home/home";

function groupTasksByStatus(tasks: Task[]): Record<TaskStatus, Task[]> {
	return tasks.reduce(
		(groups, task) => {
			groups[task.status].push(task);
			return groups;
		},
		{
			pending: [],
			"in-progress": [],
			completed: [],
		} as Record<TaskStatus, Task[]>
	);
}

export async function renderTaskGrid(): Promise<void> {
	if (!appRoot) {
		throw new Error("App root not found");
	}

    const tasksDisplayer = getTasksDisplayer();
    if (!tasksDisplayer) {
        throw new Error("Tasks displayer not found");
    } else {
        tasksDisplayer.innerHTML = `
            <div class="row justify-content-center">
                <div class="col-12">
                    <div id="task-grid-container" class="row g-3"></div>
                    <div class="mt-4">
                        <button id="task-grid-back-button" class="btn btn-outline-secondary">Back to front page</button>
                    </div>
                </div>
            </div>
        `;
    }

	const container = document.getElementById("task-grid-container");

	try {
		const tasks = await fetchTasks();
		const groupedTasks = groupTasksByStatus(tasks);

		if (container) {
			container.innerHTML = `
				<div class="col-12 col-lg-4">
					<div class="card h-100 shadow-sm">
						<div class="card-header bg-light">
							<h2 class="h6 mb-0">Pending</h2>
						</div>
						<div class="card-body">
							${
								groupedTasks.pending.length === 0
									  ? "<div class=\"text-muted small\">No pending tasks.</div>"
									: groupedTasks.pending
											.map(
												(task) => `
													<div class="border rounded p-3 mb-3">
														<h3 class="h6 mb-1">${escapeHtml(task.title)}</h3>
														<p class="small text-secondary mb-0">${escapeHtml(task.description)}</p>
													</div>
												`
											)
											.join("")
							}
						</div>
					</div>
				</div>
				<div class="col-12 col-lg-4">
					<div class="card h-100 shadow-sm">
						<div class="card-header bg-light">
							<h2 class="h6 mb-0">In Progress</h2>
						</div>
						<div class="card-body">
							${
								groupedTasks["in-progress"].length === 0
									  ? "<div class=\"text-muted small\">No tasks in progress.</div>"
									: groupedTasks["in-progress"]
											.map(
												(task) => `
													<div class="border rounded p-3 mb-3">
														<h3 class="h6 mb-1">${escapeHtml(task.title)}</h3>
														<p class="small text-secondary mb-0">${escapeHtml(task.description)}</p>
													</div>
												`
											)
											.join("")
							}
						</div>
					</div>
				</div>
				<div class="col-12 col-lg-4">
					<div class="card h-100 shadow-sm">
						<div class="card-header bg-light">
							<h2 class="h6 mb-0">Completed</h2>
						</div>
						<div class="card-body">
							${
								groupedTasks.completed.length === 0
									  ? "<div class=\"text-muted small\">No completed tasks.</div>"
									: groupedTasks.completed
											.map(
												(task) => `
													<div class="border rounded p-3 mb-3">
														<h3 class="h6 mb-1">${escapeHtml(task.title)}</h3>
														<p class="small text-secondary mb-0">${escapeHtml(task.description)}</p>
													</div>
												`
											)
											.join("")
							}
						</div>
					</div>
				</div>
			`;
		}
	} catch {
		if (container) {
			container.innerHTML = "<div class='alert alert-danger'>Failed to load tasks.</div>";
		}
	}

	const backButton = document.getElementById("task-grid-back-button");
	if (backButton) {
		backButton.addEventListener("click", renderFrontPage);
	}
}
