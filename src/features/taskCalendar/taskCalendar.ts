import { appRoot, getTasksDisplayer } from "./../../constants";
import { fetchTasks, deleteTask, updateTask } from "./../../services/task-service";
import { Task } from "./../../models/tasks";
import { escapeHtml } from "./../../utils/helpers";

import { renderFrontPage } from "./../../pages/home/home";
import { renderEditTaskModal } from "./../../features/taskEdit/taskEditModal";
import { renderCreateTaskForm } from "./../taskForm/taskForm";
import { applyFilters } from "../filterTool/filterTool";
import { applySorting } from "../sortTool/sortTool";

let documentDragOverHandler: ((event: DragEvent) => void) | null = null;

// Store the currently displayed month to preserve it across re-renders (filters, sorting, etc.)
let currentDisplayedMonth: Date | null = null;

function closeTaskViewModal(): void {
	const modalRoot = document.getElementById("task-view-modal-root");
	if (modalRoot) {
		modalRoot.remove();
	}
}

function renderTaskViewModal(task: Task, onTaskUpdated: () => Promise<void>): void {
	closeTaskViewModal();

	if (!appRoot) {
		throw new Error("App root not found");
	}

	const modalRoot = document.createElement("div");
	modalRoot.id = "task-view-modal-root";
	modalRoot.innerHTML = `
		<div id="task-modal-backdrop" class="modal fade show d-block" tabindex="-1" role="dialog" aria-modal="true" style="background: rgba(0, 0, 0, 0.5);">
			<div class="modal-dialog modal-dialog-centered modal-lg" role="document">
				<div class="modal-content shadow">
					<div class="modal-header d-flex flex-wrap gap-2 justify-content-between">
						<div>
							<h2 class="h5 mb-0">${escapeHtml(task.title)}</h2>
							<p class="text-muted mb-0 small">Task Details</p>
						</div>
						<div class="btn-close" id="task-view-close-button" role="button" aria-label="Close">
							<p class="bold-text">X</p>
						</div>
					</div>
					<div class="modal-body">
						<div class="mb-3">
							<label class="form-label">Status</label>
							<div class="form-control-plaintext">${escapeHtml(task.status)}</div>
						</div>
						<div class="mb-3">
							<label class="form-label">Priority</label>
							<div class="form-control-plaintext">${escapeHtml(task.priority)}</div>
						</div>
						<div class="mb-3">
							<label class="form-label">Due Date</label>
							<div class="form-control-plaintext">${escapeHtml(task.dueDate)}</div>
						</div>
						<div class="mb-3">
							<label class="form-label">Description</label>
							<div class="form-control-plaintext">${escapeHtml(task.description)}</div>
						</div>
						<div class="mb-3">
							<label class="form-label">Created At</label>
							<div class="form-control-plaintext text-muted small">${escapeHtml(task.createdAt)}</div>
						</div>
					</div>
					<div class="modal-footer">
						<div class="d-flex gap-2 justify-content-end">
							${task.status !== 'completed' ? `<button id="task-view-complete-btn" class="btn btn-sm btn-success" data-task-id="${task.id}">✓ Mark as done</button>` : ''}
							<button id="task-view-edit-btn" class="btn btn-sm btn-outline-primary" data-task-id="${task.id}">✏️ Edit</button>
							<button id="task-view-delete-btn" class="btn btn-sm btn-outline-danger" data-task-id="${task.id}">🗑️ Delete</button>
							<button type="button" id="task-view-close-btn-footer" class="btn btn-sm btn-outline-secondary">Close</button>
						</div>
					</div>
				</div>
			</div>
		</div>
	`;

	document.body.appendChild(modalRoot);

	// Close button handlers
	const backdrop = document.getElementById("task-modal-backdrop");
	const closeBtn = document.getElementById("task-view-close-button");
	const closeBtnFooter = document.getElementById("task-view-close-btn-footer");
	if (closeBtn) {
		closeBtn.addEventListener("click", closeTaskViewModal);
	}
	if (closeBtnFooter) {
		closeBtnFooter.addEventListener("click", closeTaskViewModal);
	}

	// Backdrop click handler
	/*const modal = modalRoot.querySelector(".modal");
	if (modal) {
		modalRoot.addEventListener("click", (event) => {
			if (event.target === modalRoot) {
				closeTaskViewModal();
			}
		});
	} */

	if (backdrop) {
		backdrop.addEventListener("click", (event) => {
		if (event.target === backdrop) {
			closeTaskViewModal();
		}
		});
	}

	// Edit button handler
	const editBtn = document.getElementById("task-view-edit-btn");
	if (editBtn) {
		editBtn.addEventListener("click", (event) => {
			event.preventDefault();
			closeTaskViewModal();
			renderEditTaskModal(task, renderTaskCalendar);
		});
	}

	// Complete button handler
	const completeBtn = document.getElementById("task-view-complete-btn");
	if (completeBtn) {
		completeBtn.addEventListener("click", async (event) => {
			event.preventDefault();
			try {
				await updateTask({ ...task, status: "completed" });
				closeTaskViewModal();
				await onTaskUpdated();
			} catch (err) {
				alert("Failed to mark task as completed: " + (err instanceof Error ? err.message : String(err)));
			}
		});
	}

	// Delete button handler
	const deleteBtn = document.getElementById("task-view-delete-btn");
	if (deleteBtn) {
		deleteBtn.addEventListener("click", async (event) => {
			event.preventDefault();
			try {
				await deleteTask(task.id);
				closeTaskViewModal();
				await onTaskUpdated();
			} catch (err) {
				alert("Failed to delete task: " + (err instanceof Error ? err.message : String(err)));
			}
		});
	}
}

const minimumYear = new Date().getFullYear();
const maximumYear = 2099;

function getEarliestTaskDate(tasks: Task[]): Date | null {
	if (tasks.length === 0) return null;

	const validDates = tasks
		.map((task) => new Date(task.dueDate))
		.filter((date) => !isNaN(date.getTime()));

	if (validDates.length === 0) return null;

	return new Date(
		Math.min(...validDates.map((date) => date.getTime()))
	);
}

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

function getMonthOptions(selectedDate: Date, earliestDate: Date | null): string {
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

	return monthNames
		.map((monthName, monthIndex) => {
			// Block months that are before the earliest date (only if in the same year)
			const isBlocked =
				earliestDate &&
				selectedDate.getFullYear() === earliestDate.getFullYear() &&
				monthIndex < earliestDate.getMonth();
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

function clampSelectedDate(date: Date, earliestDate: Date | null): Date {
	const normalized = new Date(date.getFullYear(), date.getMonth(), 1);

	// Determine the minimum allowed date
	const minAllowedDate = earliestDate
		? new Date(earliestDate.getFullYear(), earliestDate.getMonth(), 1)
		: (() => {
				const currentMonthStart = new Date();
				currentMonthStart.setDate(1);
				currentMonthStart.setHours(0, 0, 0, 0);
				return currentMonthStart;
		})();

	// Clamp to minimum allowed date
	if (normalized < minAllowedDate) {
		return new Date(minAllowedDate);
	}

	// Clamp to maximum year
	if (normalized.getFullYear() > maximumYear) {
		return new Date(maximumYear, 11, 1);
	}

	return normalized;
}

function shiftMonth(date: Date, deltaMonths: number, earliestDate: Date | null): Date {
	return clampSelectedDate(new Date(date.getFullYear(), date.getMonth() + deltaMonths, 1), earliestDate);
}

export async function renderTaskCalendar(redirectToDate?: string): Promise<void> {
	if (!appRoot) {
		throw new Error("App root not found");
	}

	const tasksDisplayer = getTasksDisplayer();
	if (!tasksDisplayer) {
		throw new Error("Tasks displayer not found");
	}

	try {
		const allTasks = await fetchTasks();
		const tasks = applySorting(applyFilters(allTasks));
		const earliestDate = getEarliestTaskDate(allTasks);
		const tasksByDueDate = groupTasksByDueDate(tasks);

		// Determine the starting month:
		// 1. If a redirectToDate is explicitly provided, navigate there.
		// 2. Otherwise, preserve the month the user was viewing (currentDisplayedMonth).
		// 3. Fall back to the current month if no previous state exists.
		let selectedDate: Date;

		if (redirectToDate) {
			const candidateDate = new Date(redirectToDate);
			if (!isNaN(candidateDate.getTime())) {
				selectedDate = clampSelectedDate(
					new Date(candidateDate.getFullYear(), candidateDate.getMonth(), 1),
					earliestDate
				);
			} else {
				selectedDate = new Date();
				selectedDate = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1);
				selectedDate.setHours(0, 0, 0, 0);
			}
		} else if (currentDisplayedMonth) {
			selectedDate = clampSelectedDate(currentDisplayedMonth, earliestDate);
		} else {
			selectedDate = new Date();
			selectedDate = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1);
			selectedDate.setHours(0, 0, 0, 0);
		}

		// Track the currently displayed month so it survives filter/sort re-renders
		currentDisplayedMonth = new Date(selectedDate);

		tasksDisplayer.innerHTML = `
			<div class="row justify-content-center">
				<div class="col-12">
					<div class="card shadow-sm mb-2">
						<div class="card-body d-flex flex-wrap gap-2 justify-content-between">
							<div class="d-flex flex-wrap gap-2 justify-content-start">
								<div>
									<label for="task-calendar-month-select" class="form-label mb-1" style="font-size: 0.9rem;">Month</label>
									<select id="task-calendar-month-select" class="form-select" style="font-size: 0.85rem;"></select>
								</div>
								<div>
									<label for="task-calendar-year-select" class="form-label mb-1" style="font-size: 0.9rem;">Year</label>
									<select id="task-calendar-year-select" class="form-select" style="font-size: 0.85rem;"></select>
								</div>
							</div>
							<div class="d-flex flex-wrap gap-2 align-items-center">
								<button id="task-calendar-prev-month-button" class="btn btn-outline-secondary btn-sm">Previous</button>
								<button id="task-calendar-next-month-button" class="btn btn-outline-secondary btn-sm">Next</button>
							</div>
						</div>
					</div>
					<div id="task-calendar-container" class="task-calendar-container">
						<div id="task-calendar-grid"></div>
					</div>
				</div>
			</div>
		`;

		const container = document.getElementById("task-calendar-grid");
		const calendarContainer = document.getElementById("task-calendar-container");
		const monthLabelElement = document.getElementById("task-calendar-label");
		const monthSelect = document.getElementById("task-calendar-month-select") as HTMLSelectElement | null;

		let activeDragTaskId: number | null = null;
		let monthShiftTimer: number | null = null;

		const scheduleMonthShift = (deltaMonths: number): void => {
			if (monthShiftTimer !== null) {
				return;
			}

			if (monthSelect?.value === "5" && (selectedDate.getMonth() === earliestDate?.getMonth())) {
				calendarContainer?.classList.add("disallowed-move");
			} else {
				calendarContainer?.classList.remove("disallowed-move");
			}

			monthShiftTimer = window.setTimeout(() => {
				monthShiftTimer = null;
				selectedDate = shiftMonth(selectedDate, deltaMonths, earliestDate);
				renderCalendar();
			}, 500);
		};

		const cancelMonthShift = (): void => {
			if (monthShiftTimer !== null) {
				window.clearTimeout(monthShiftTimer);
				monthShiftTimer = null;
			}
		};

		const updateCalendarHighlight = (containerElement: HTMLElement | null, left: boolean, right: boolean): void => {
			if (!containerElement) {
				return;
			}

			containerElement.classList.toggle("calendar-drag-left-edge", left);
			containerElement.classList.toggle("calendar-drag-right-edge", right);
		};

		const clearCalendarHighlight = (): void => {
			if (calendarContainer) {
				calendarContainer.classList.remove("calendar-drag-left-edge", "calendar-drag-right-edge");
			}
		};

		const updateDocumentDragHandler = (containerElement: HTMLElement | null): void => {
			if (documentDragOverHandler) {
				document.removeEventListener("dragover", documentDragOverHandler);
				documentDragOverHandler = null;
			}

			if (containerElement) {
				documentDragOverHandler = (event: DragEvent) => {
					event.preventDefault();
					if (activeDragTaskId !== null) {
						const rect = containerElement.getBoundingClientRect();
						const isLeftEdge = event.clientX < rect.left + 24;
						const isRightEdge = event.clientX > rect.right - 24;

						if (isLeftEdge) {
							scheduleMonthShift(-1);
							updateCalendarHighlight(containerElement, true, false);
						} else if (isRightEdge) {
							scheduleMonthShift(1);
							updateCalendarHighlight(containerElement, false, true);
						} else {
							cancelMonthShift();
							updateCalendarHighlight(containerElement, false, false);
						}
					} else {
						updateCalendarHighlight(containerElement, false, false);
					}
				};
				document.addEventListener("dragover", documentDragOverHandler);
			}
		};

		updateDocumentDragHandler(calendarContainer);
		const yearSelect = document.getElementById("task-calendar-year-select") as HTMLSelectElement | null;
		const prevMonthButton = document.getElementById("task-calendar-prev-month-button");
		const nextMonthButton = document.getElementById("task-calendar-next-month-button");

		const renderCalendar = (): void => {
			const calendarDates = getMonthGridDates(selectedDate);
			const todayKey = formatCalendarDate(new Date());

			if (monthLabelElement) {
				monthLabelElement.textContent = `Tasks organized by due date for ${getMonthLabel(selectedDate)}`;
			}

			if (monthSelect) {
				monthSelect.innerHTML = getMonthOptions(selectedDate, earliestDate);
				monthSelect.value = String(selectedDate.getMonth());
			}

			if (yearSelect) {
				yearSelect.innerHTML = getYearOptions(selectedDate.getFullYear());
				yearSelect.value = String(selectedDate.getFullYear());
			}

			// Determine the earliest allowed month for navigation
			const earliestAllowedDate = earliestDate ? new Date(earliestDate.getFullYear(), earliestDate.getMonth(), 1) : null;

			if (prevMonthButton) {
				const isAtEarliest = earliestAllowedDate ? selectedDate.getTime() <= earliestAllowedDate.getTime() : false;
				prevMonthButton.toggleAttribute("disabled", isAtEarliest);
			}

			if (nextMonthButton) {
				const nextMonth = shiftMonth(selectedDate, 1, earliestDate);
				nextMonthButton.toggleAttribute("disabled", nextMonth.getTime() === selectedDate.getTime());
			}

			if (container) {
				container.innerHTML = calendarDates
					.map((date) => {
						const dateKey = formatCalendarDate(date);
						const dayTasks = tasksByDueDate[dateKey] || [];
						const isCurrentMonth = date.getMonth() === selectedDate.getMonth();
						const isToday = dateKey === todayKey;
						const hasTasksClass = dayTasks.length > 0 ? "has-tasks" : "";

						return `
							<div class="calendar-day-cell ${isCurrentMonth ? '' : 'out-of-bounds'}" data-calendar-date="${dateKey}">
								<div class="calendar-day-header ${isToday ? 'today' : ''} ${hasTasksClass}">
									<span class="day-number">${date.getDate()}</span>
									<small class="day-name">${escapeHtml(date.toLocaleDateString("en-US", { weekday: "short" }))}</small>
								</div>
								<div class="calendar-day-body ${dayTasks.length === 0 ? 'empty' : ''} ${!isCurrentMonth ? 'other-month' : ''}">
									${
										dayTasks.length === 0
											? "<small>—</small>"
											: dayTasks
													.map(
														(task) => `
															<div class="calendar-task-item ${task.status === 'completed' ? 'task-completed' : ''} ${task.status === 'in-progress' ? 'task-progress' : ''}" draggable="true" data-task-id="${task.id}" data-due-date="${dateKey}">
																<div class="calendar-task-info">
																	<small class="calendar-task-title">${escapeHtml(task.title)}</small>
																	<small class="calendar-task-status">${escapeHtml(task.status)}</small>
																</div>
																<div class="calendar-task-actions">
																	<button class="btn btn-xs btn-icon edit-task-btn-calendar" data-task-id="${task.id}" title="Edit task">✏️</button>
																	<button class="btn btn-xs btn-icon delete-task-btn-calendar" data-task-id="${task.id}" title="Delete task">🗑️</button>
																</div>
															</div>
														`
													)
													.join("")
									}
								</div>
							</div>
						`;
					})
					.join("");

				// Callback for when tasks are updated
				const onTaskUpdated = async (redirectToDate?: string): Promise<void> => {
					const updatedTasks = await fetchTasks();
					const updatedTasksByDueDate = groupTasksByDueDate(updatedTasks);
					Object.assign(tasksByDueDate, updatedTasksByDueDate);
					renderTaskCalendar(redirectToDate);
				};

				// Attach event listeners for task items (click to view full details) and drag behavior.
				const taskItems = container.querySelectorAll<HTMLDivElement>(".calendar-task-item");
				taskItems.forEach((item) => {
					item.addEventListener("dragstart", (event: DragEvent) => {
						const taskId = parseInt(item.getAttribute("data-task-id") || "0", 10);
						if (!isNaN(taskId) && event.dataTransfer) {
							activeDragTaskId = taskId;
							event.dataTransfer.effectAllowed = "move";
							event.dataTransfer.setData("text/plain", String(taskId));
							item.classList.add("dragging");
						}
					});

					item.addEventListener("dragend", () => {
						activeDragTaskId = null;
						item.classList.remove("dragging");
						cancelMonthShift();
						clearCalendarHighlight();
					});

					item.addEventListener("click", (event) => {
						// Don't open modal if clicking on action buttons
						if ((event.target as HTMLElement).closest(".calendar-task-actions")) {
							return;
						}
						
						const taskId = parseInt((item as HTMLElement).getAttribute("data-task-id") || "0", 10);
						if (isNaN(taskId)) return;

						const task = tasks.find((t) => t.id === taskId);
						if (task) {
							renderTaskViewModal(task, onTaskUpdated);
						}
					});
				});

				const dayBodies = container.querySelectorAll<HTMLDivElement>(".calendar-day-body");
				dayBodies.forEach((body) => {
					body.addEventListener("dragover", (event: DragEvent) => {
						event.preventDefault();
						if (activeDragTaskId !== null && event.dataTransfer) {
							event.dataTransfer.dropEffect = "move";
						}
					});

					body.addEventListener("drop", async (event: DragEvent) => {
						event.preventDefault();
						const taskIdString = event.dataTransfer?.getData("text/plain");
						const taskId = taskIdString ? parseInt(taskIdString, 10) : NaN;
						if (isNaN(taskId)) {
							return;
						}

						const targetCell = body.closest(".calendar-day-cell");
						if (!targetCell || targetCell.classList.contains("out-of-bounds")) {
							return;
						}

						const targetDate = targetCell.getAttribute("data-calendar-date");
						if (!targetDate) {
							return;
						}

						const task = tasks.find((t) => t.id === taskId);
						if (!task || task.dueDate === targetDate) {
							return;
						}

						try {
							await updateTask({ ...task, dueDate: targetDate });
							activeDragTaskId = null;
							cancelMonthShift();
							onTaskUpdated(targetDate);
						} catch (err) {
							alert("Failed to move task: " + (err instanceof Error ? err.message : String(err)));
						}
					});
				});

				// Open the task creation form when the day header is clicked.
				const dayHeaders = container.querySelectorAll(".calendar-day-header");
				dayHeaders.forEach((header) => {
					const wrapperCell = header.closest(".calendar-day-cell");
					let cellDate: string;
					if (wrapperCell) {
						cellDate = wrapperCell.getAttribute("data-calendar-date") as string;
					}

					header.addEventListener("click", (event) => {
						event.preventDefault();
						event.stopPropagation();
						void renderCreateTaskForm(renderTaskCalendar, { dueDate: cellDate });
					});
				});

				// Open the task creation form when clicking anywhere inside an empty day cell.
				const emptyDayCells = container.querySelectorAll(".calendar-day-cell");
				emptyDayCells.forEach((cell) => {
					const cellDate = cell.getAttribute("data-calendar-date") as string;
					const hasTaskItems = cell.querySelector(".calendar-task-item") !== null;
					if (hasTaskItems) {
						return;
					}

					cell.addEventListener("click", (event) => {
						if ((event.target as HTMLElement).closest(".calendar-day-header")) {
							return;
						}

						event.preventDefault();
						event.stopPropagation();
						void renderCreateTaskForm(renderTaskCalendar, { dueDate: cellDate });
					});
				});

				// Attach event listeners for edit buttons
				const editButtons = container.querySelectorAll(".edit-task-btn-calendar");
				editButtons.forEach((btn) => {
					btn.addEventListener("click", (event) => {
						event.preventDefault();
						event.stopPropagation(); // Prevent triggering task item click
						const taskId = parseInt((btn as HTMLElement).getAttribute("data-task-id") || "0", 10);
						if (isNaN(taskId)) return;

						const task = tasks.find((item) => item.id === taskId);
						if (task) {
							renderEditTaskModal(task, renderTaskCalendar);
						}
					});
				});

				// Attach event listeners for delete buttons
				const deleteButtons = container.querySelectorAll(".delete-task-btn-calendar");
				deleteButtons.forEach((btn) => {
					btn.addEventListener("click", async (event) => {
						event.preventDefault();
						event.stopPropagation(); // Prevent triggering task item click
						const taskId = parseInt((btn as HTMLElement).getAttribute("data-task-id") || "0", 10);
						if (isNaN(taskId)) return;

						try {
							await deleteTask(taskId);
							await onTaskUpdated();
						} catch (err) {
							alert("Failed to delete task: " + (err instanceof Error ? err.message : String(err)));
						}
					});
				});
			}
		};

		if (monthSelect) {
			monthSelect.addEventListener("change", () => {
				selectedDate = clampSelectedDate(new Date(selectedDate.getFullYear(), Number(monthSelect.value), 1), earliestDate);
				currentDisplayedMonth = new Date(selectedDate);
				renderCalendar();
			});
		}

		if (yearSelect) {
			yearSelect.addEventListener("change", () => {
				selectedDate = clampSelectedDate(new Date(Number(yearSelect.value), selectedDate.getMonth(), 1), earliestDate);
				currentDisplayedMonth = new Date(selectedDate);
				renderCalendar();
			});
		}

		if (prevMonthButton) {
			prevMonthButton.addEventListener("click", () => {
				selectedDate = shiftMonth(selectedDate, -1, earliestDate);
				currentDisplayedMonth = new Date(selectedDate);
				renderCalendar();
			});
		}

		if (nextMonthButton) {
			nextMonthButton.addEventListener("click", () => {
				selectedDate = shiftMonth(selectedDate, 1, earliestDate);
				currentDisplayedMonth = new Date(selectedDate);
				renderCalendar();
			});
		}

		renderCalendar();
	} catch {
		const container = document.getElementById("task-calendar-grid");
		if (container) {
			container.innerHTML = "<div class='alert alert-danger'>Failed to load tasks.</div>";
		}
	}
}
