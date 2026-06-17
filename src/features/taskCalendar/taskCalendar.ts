import { appRoot, getTasksDisplayer } from "./../../constants";
import { fetchTasks } from "./../../services/task-service";
import { Task } from "./../../models/tasks";
import { escapeHtml } from "./../../utils/helpers";

import { renderFrontPage } from "./../../pages/home/home";

function formatCalendarDate(date: Date): string {
	const year = date.getFullYear();
	const month = String(date.getMonth() + 1).padStart(2, "0");
	const day = String(date.getDate()).padStart(2, "0");

	return `${year}-${month}-${day}`;
}

function getMonthGridDates(referenceDate: Date): Date[] {
	const year = referenceDate.getFullYear();
	const month = referenceDate.getMonth();
	const firstDayOfMonth = new Date(year, month, 1);
	const startOffset = firstDayOfMonth.getDay();
	const startDate = new Date(year, month, 1 - startOffset);

	return Array.from({ length: 42 }, (_, index) => {
		const nextDate = new Date(startDate);
		nextDate.setDate(startDate.getDate() + index);
		return nextDate;
	});
}

function groupTasksByDueDate(tasks: Task[]): Record<string, Task[]> {
	return tasks.reduce<Record<string, Task[]>>((groups, task) => {
		const dueKey = task.dueDate;
		if (!groups[dueKey]) {
			groups[dueKey] = [];
		}

		groups[dueKey].push(task);
		return groups;
	}, {});
}

export async function renderTaskCalendar(): Promise<void> {
	if (!appRoot) {
		throw new Error("App root not found");
	}

	const tasksDisplayer = getTasksDisplayer();
	if (!tasksDisplayer) {
		throw new Error("Tasks displayer not found");
	}

	const referenceDate = new Date();
	const monthLabel = referenceDate.toLocaleString("en-US", {
		month: "long",
		year: "numeric",
	});

	tasksDisplayer.innerHTML = `
		<div class="row justify-content-center">
			<div class="col-12">
				<div class="d-flex align-items-center justify-content-between mb-3 flex-wrap gap-2">
					<div>
						<h2 class="h4 mb-1">Task Calendar</h2>
						<p class="text-muted mb-0">Tasks organized by due date for ${escapeHtml(monthLabel)}</p>
					</div>
					<button id="task-calendar-back-button" class="btn btn-outline-secondary">Back to front page</button>
				</div>
				<div id="task-calendar-grid" class="row g-3"></div>
			</div>
		</div>
	`;

	const container = document.getElementById("task-calendar-grid");

	try {
		const tasks = await fetchTasks();
		const tasksByDueDate = groupTasksByDueDate(tasks);
		const calendarDates = getMonthGridDates(referenceDate);

		if (container) {
			container.innerHTML = `
				${calendarDates
					.map((date) => {
						const dateKey = formatCalendarDate(date);
						const dayTasks = tasksByDueDate[dateKey] || [];
						const isCurrentMonth = date.getMonth() === referenceDate.getMonth();
						const isToday = dateKey === formatCalendarDate(new Date());

						return `
							<div class="col-12 col-sm-6 col-lg-4 col-xl-3">
								<div class="card h-100 shadow-sm ${isCurrentMonth ? "" : "border-0 bg-light"}">
									<div class="card-header d-flex justify-content-between align-items-center ${isToday ? "bg-primary text-white" : "bg-light"}">
										<span class="fw-semibold">${date.getDate()}</span>
										<small>${escapeHtml(date.toLocaleDateString("en-US", { weekday: "short" }))}</small>
									</div>
									<div class="card-body">
										${
											dayTasks.length === 0
												? "<div class=\"text-muted small\">No tasks due.</div>"
												: dayTasks
														.map(
															(task) => `
																<div class="border rounded p-2 mb-2 bg-white">
																	<div class="fw-semibold small mb-1">${escapeHtml(task.title)}</div>
																	<div class="text-secondary small">${escapeHtml(task.status)}</div>
																</div>
															`
														)
														.join("")
										}
									</div>
								</div>
							</div>
						`;
					})
					.join("")}
			`;
		}
	} catch {
		if (container) {
			container.innerHTML = "<div class='alert alert-danger'>Failed to load tasks.</div>";
		}
	}

	const backButton = document.getElementById("task-calendar-back-button");
	if (backButton) {
		backButton.addEventListener("click", renderFrontPage);
	}
}
