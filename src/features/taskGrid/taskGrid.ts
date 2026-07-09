import { appRoot, getTasksDisplayer } from "./../../constants";
import { fetchTasks, updateTask } from "./../../services/task-service";
import { hydrateDeleteBtns, hydrateEditBtns} from "./../../events/click-events";
import { Task, TaskStatus } from "./../../models/tasks";
import { escapeHtml } from "./../../utils/helpers";

import { renderFrontPage } from "./../../pages/home/home";

type ColumnConfig = {
	status: TaskStatus;
	title: string;
	emptyMessage: string;
};

const columnConfigs: ColumnConfig[] = [
	{ status: "pending", title: "Pending", emptyMessage: "No pending tasks." },
	{ status: "in-progress", title: "In Progress", emptyMessage: "No tasks in progress." },
	{ status: "completed", title: "Completed", emptyMessage: "No completed tasks." },
];

function renderTaskCard(task: Task): string {
	return `
		<div class="border rounded p-3 mb-3 bg-white shadow-sm task-grid-item ${task.status === 'completed' ? 'task-completed' : ''}" draggable="true" data-task-id="${task.id}">
			<h3 class="h6 mb-1">${escapeHtml(task.title)}</h3>
			<p class="small text-secondary mb-0">${escapeHtml(task.description)}</p>
			<div class="d-flex mt-2 gap-2 align-items-center">
				<button class="btn btn-sm btn-outline-primary edit-task-btn" data-task-id="${task.id}" title="Edit task">✏️</button>
				<button class="btn btn-sm btn-outline-danger delete-task-btn" data-task-id="${task.id}" title="Delete task">🗑️</button>
			</div>
		</div>
	`;
}

function renderTaskColumn(title: string, emptyMessage: string, tasks: Task[], status: TaskStatus): string {
	return `
		<div class="col-12 col-lg-4">
			<div class="card h-100 shadow-sm task-grid-column" data-drop-status="${status}">
				<div class="card-header bg-light">
					<h2 class="h6 mb-0">${title}</h2>
				</div>
				<div class="card-body">
					${tasks.length === 0 ? `<div class="text-muted small">${emptyMessage}</div>` : tasks.map(renderTaskCard).join("")}
				</div>
			</div>
		</div>
	`;
}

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
				<div class="col-12 col-lg-10">
					<div id="task-grid-container" class="row g-3"></div>
					<div class="mt-4">
						<button id="task-grid-back-button" class="btn btn-outline-secondary">Back to front page</button>
					</div>
				</div>
			</div>
		`;
	}

	const container = document.getElementById("task-grid-container");
	let tasks: Task[] = [];

	try {
		tasks = await fetchTasks();
		const groupedTasks = groupTasksByStatus(tasks);

		if (container) {
			container.innerHTML = columnConfigs
				.map((config) => renderTaskColumn(config.title, config.emptyMessage, groupedTasks[config.status], config.status))
				.join("");
		}
	} catch {
		if (container) {
			container.innerHTML = "<div class='alert alert-danger'>Failed to load tasks.</div>";
		}
	}

	// Attach delete listeners
	hydrateDeleteBtns(container as HTMLElement);
	hydrateEditBtns(container as HTMLElement, tasks);

	const dragItems = document.querySelectorAll<HTMLElement>(".task-grid-item");
	dragItems.forEach((item) => {
		item.addEventListener("dragstart", (event) => {
			const taskId = item.getAttribute("data-task-id");
			if (!taskId || !event.dataTransfer) {
				return;
			}

			event.dataTransfer.effectAllowed = "move";
			event.dataTransfer.setData("text/plain", taskId);
		});
	});

	const dropZones = document.querySelectorAll<HTMLElement>(".task-grid-column");
	dropZones.forEach((zone) => {
		zone.addEventListener("dragover", (event) => {
			event.preventDefault();
			event.dataTransfer!.dropEffect = "move";
		});

		zone.addEventListener("drop", async (event) => {
			event.preventDefault();
			const taskId = parseInt(event.dataTransfer?.getData("text/plain") || "0", 10);
			const nextStatus = zone.getAttribute("data-drop-status") as TaskStatus | null;

			if (!taskId || !nextStatus) {
				return;
			}

			const task = tasks.find((item: Task) => item.id === taskId);
			if (!task || task.status === nextStatus) {
				return;
			}

			try {
				await updateTask({
					...task,
					status: nextStatus,
				});
				await renderTaskGrid();
			} catch (err) {
				alert("Failed to update task status: " + (err instanceof Error ? err.message : String(err)));
			}
		});
	});

	const backButton = document.getElementById("task-grid-back-button");
	if (backButton) {
		backButton.addEventListener("click", renderFrontPage);
	}
}
