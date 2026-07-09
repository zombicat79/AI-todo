import { appRoot, getTasksDisplayer } from "./../../constants";
import { fetchTasks } from "./../../services/task-service";
import { Task } from "./../../models/tasks";
import { escapeHtml } from "./../../utils/helpers";

import { renderFrontPage } from "./../../pages/home/home";

const minimumYear = new Date().getFullYear();
const maximumYear = 2099;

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
		if (!groups[task.dueDate]) {
			groups[task.dueDate] = [];
		}

		groups[task.dueDate].push(task);
		return groups;
	}, {});
}

function getMonthLabel(date: Date): string {
	return date.toLocaleString("en-US", {
		month: "long",
		year: "numeric",
	});
}

function getMonthOptions(selectedDate: Date): string {
	const monthNames = [
		"January",
		"February",
		"March",
		"April",
		"May",
		"June",
		"July",
		"August",
		"September",
		"October",
		"November",
		"December",
	];
	const currentMonthStart = new Date();
	currentMonthStart.setDate(1);

	return monthNames
		.map((monthName, monthIndex) => {
			const isBlocked = selectedDate.getFullYear() === currentMonthStart.getFullYear() && monthIndex < currentMonthStart.getMonth();
			const isSelected = monthIndex === selectedDate.getMonth() ? "selected" : "";
			const disabledAttribute = isBlocked ? "disabled" : "";
			return `<option value="${monthIndex}" ${isSelected} ${disabledAttribute}>${monthName}</option>`;
		})
		.join("");
}

function getYearOptions(selectedYear: number): string {
	return Array.from({ length: maximumYear - minimumYear + 1 }, (_, index) => {
		const year = minimumYear + index;
		const isSelected = year === selectedYear ? "selected" : "";
		return `<option value="${year}" ${isSelected}>${year}</option>`;
	}).join("");
}

function clampSelectedDate(date: Date): Date {
	const currentMonthStart = new Date();
	currentMonthStart.setDate(1);
	currentMonthStart.setHours(0, 0, 0, 0);

	const normalized = new Date(date.getFullYear(), date.getMonth(), 1);
	if (normalized < currentMonthStart) {
		return new Date(currentMonthStart);
	}

	if (normalized.getFullYear() > maximumYear) {
		return new Date(maximumYear, 11, 1);
	}

	return normalized;
}

function shiftMonth(date: Date, deltaMonths: number): Date {
	return clampSelectedDate(new Date(date.getFullYear(), date.getMonth() + deltaMonths, 1));
}

export async function renderTaskCalendar(): Promise<void> {
	if (!appRoot) {
		throw new Error("App root not found");
	}

	const tasksDisplayer = getTasksDisplayer();
	if (!tasksDisplayer) {
		throw new Error("Tasks displayer not found");
	}

	let selectedDate = clampSelectedDate(new Date());

	tasksDisplayer.innerHTML = `
		<div class="row justify-content-center">
			<div class="col-12">
				<div class="d-flex align-items-center justify-content-between mb-3 flex-wrap gap-2">
					<div>
						<h2 class="h4 mb-1">Task Calendar</h2>
						<p id="task-calendar-label" class="text-muted mb-0">Tasks organized by due date for ${escapeHtml(getMonthLabel(selectedDate))}</p>
					</div>
					<div class="d-flex flex-wrap gap-2 align-items-center">
						<button id="task-calendar-prev-month-button" class="btn btn-outline-secondary">Previous month</button>
						<button id="task-calendar-next-month-button" class="btn btn-outline-secondary">Next month</button>
						<button id="task-calendar-next-year-button" class="btn btn-outline-secondary">Next year</button>
						<button id="task-calendar-back-button" class="btn btn-outline-secondary">Back to front page</button>
					</div>
				</div>
				<div class="card shadow-sm mb-3">
					<div class="card-body d-flex flex-wrap gap-3 align-items-end">
						<div>
							<label for="task-calendar-month-select" class="form-label mb-1">Month</label>
							<select id="task-calendar-month-select" class="form-select"></select>
						</div>
						<div>
							<label for="task-calendar-year-select" class="form-label mb-1">Year</label>
							<select id="task-calendar-year-select" class="form-select"></select>
						</div>
					</div>
				</div>
				<div id="task-calendar-grid" class="row g-3"></div>
			</div>
		</div>
	`;

	const container = document.getElementById("task-calendar-grid");
	const monthLabelElement = document.getElementById("task-calendar-label");
	const monthSelect = document.getElementById("task-calendar-month-select") as HTMLSelectElement | null;
	const yearSelect = document.getElementById("task-calendar-year-select") as HTMLSelectElement | null;
	const prevMonthButton = document.getElementById("task-calendar-prev-month-button");
	const nextMonthButton = document.getElementById("task-calendar-next-month-button");
	const nextYearButton = document.getElementById("task-calendar-next-year-button");

	try {
		const tasks = await fetchTasks();
		const tasksByDueDate = groupTasksByDueDate(tasks);
		const currentMonthStart = clampSelectedDate(new Date());

		const renderCalendar = (): void => {
			const calendarDates = getMonthGridDates(selectedDate);
			const todayKey = formatCalendarDate(new Date());

			if (monthLabelElement) {
				monthLabelElement.textContent = `Tasks organized by due date for ${getMonthLabel(selectedDate)}`;
			}

			if (monthSelect) {
				monthSelect.innerHTML = getMonthOptions(selectedDate);
				monthSelect.value = String(selectedDate.getMonth());
			}

			if (yearSelect) {
				yearSelect.innerHTML = getYearOptions(selectedDate.getFullYear());
				yearSelect.value = String(selectedDate.getFullYear());
			}

			if (prevMonthButton) {
				prevMonthButton.toggleAttribute("disabled", selectedDate.getTime() <= currentMonthStart.getTime());
			}

			if (nextMonthButton) {
				const nextMonth = shiftMonth(selectedDate, 1);
				nextMonthButton.toggleAttribute("disabled", nextMonth.getTime() === selectedDate.getTime());
			}

			if (nextYearButton) {
				const nextYear = clampSelectedDate(new Date(selectedDate.getFullYear() + 1, selectedDate.getMonth(), 1));
				nextYearButton.toggleAttribute("disabled", nextYear.getTime() === selectedDate.getTime());
			}

			if (container) {
				container.innerHTML = calendarDates
					.map((date) => {
						const dateKey = formatCalendarDate(date);
						const dayTasks = tasksByDueDate[dateKey] || [];
						const isCurrentMonth = date.getMonth() === selectedDate.getMonth();
						const isToday = dateKey === todayKey;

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
															<div class="border rounded p-2 mb-2 ${task.status === 'completed' ? 'task-completed' : 'bg-white'}">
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
					.join("");
			}
		};

		if (monthSelect) {
			monthSelect.innerHTML = getMonthOptions(selectedDate);
			monthSelect.addEventListener("change", () => {
				selectedDate = clampSelectedDate(new Date(selectedDate.getFullYear(), Number(monthSelect.value), 1));
				renderCalendar();
			});
		}

		if (yearSelect) {
			yearSelect.innerHTML = getYearOptions(selectedDate.getFullYear());
			yearSelect.addEventListener("change", () => {
				selectedDate = clampSelectedDate(new Date(Number(yearSelect.value), selectedDate.getMonth(), 1));
				renderCalendar();
			});
		}

		if (prevMonthButton) {
			prevMonthButton.addEventListener("click", () => {
				selectedDate = shiftMonth(selectedDate, -1);
				renderCalendar();
			});
		}

		if (nextMonthButton) {
			nextMonthButton.addEventListener("click", () => {
				selectedDate = shiftMonth(selectedDate, 1);
				renderCalendar();
			});
		}

		if (nextYearButton) {
			nextYearButton.addEventListener("click", () => {
				selectedDate = clampSelectedDate(new Date(selectedDate.getFullYear() + 1, selectedDate.getMonth(), 1));
				renderCalendar();
			});
		}

		renderCalendar();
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
