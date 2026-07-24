import { Task } from "./../models/tasks";
import { updateTask, deleteTask } from "./../services/task-service";
import { renderTaskList } from "./../features/taskList/taskList";
import { renderEditTaskModal } from "./../features/taskEdit/taskEditModal";
import { renderTaskGrid } from "./../features/taskGrid/taskGrid";

export function hydrateDeleteBtns(container: HTMLElement) {
    const deleteButtons = container.querySelectorAll(".delete-task-btn");
    deleteButtons.forEach((btn) => {
        btn.addEventListener("click", async (event) => {
        event.preventDefault();
        const taskId = parseInt((btn as HTMLElement).getAttribute("data-task-id") || "0", 10);
        if (isNaN(taskId)) {
            return;
        }

        try {
            await deleteTask(taskId);
            if (container.id === "tasks-container") {
                await renderTaskList();
            } else {
                await renderTaskGrid();
            }
        } catch (err) {
            alert("Failed to delete task: " + (err instanceof Error ? err.message : String(err)));
        }
        });
    });
}

export function hydrateCompletionBtns(container: HTMLElement, tasks: Task[]) {
    const completeButtons = container.querySelectorAll(".mark-complete-btn");
    completeButtons.forEach((btn) => {
        btn.addEventListener("click", async (event) => {
        event.preventDefault();
        const taskId = parseInt((btn as HTMLElement).getAttribute("data-task-id") || "0", 10);
        if (isNaN(taskId)) {
            return;
        }

        const task = tasks.find((item) => item.id === taskId);
        if (!task || task.status === "completed") {
            return;
        }

        try {
            await updateTask({
            ...task,
            status: "completed",
            });
            await renderTaskList();
        } catch (err) {
            alert("Failed to complete task: " + (err instanceof Error ? err.message : String(err)));
        }
        });
    });
}

export function hydrateEditBtns(container: HTMLElement, tasks: Task[]) {
    const editButtons = container.querySelectorAll(".edit-task-btn");
    editButtons.forEach((btn) => {
        btn.addEventListener("click", (event) => {
        event.preventDefault();
        const taskId = parseInt((btn as HTMLElement).getAttribute("data-task-id") || "0", 10);
        if (isNaN(taskId)) {
            return;
        }

        const task = tasks.find((item) => item.id === taskId);
        if (task) {
            renderEditTaskModal(task, renderTaskList);
        }
        });
    });
}