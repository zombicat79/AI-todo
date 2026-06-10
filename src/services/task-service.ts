import { Task } from "./../models/tasks";

export type NewTask = Omit<Task, "id" | "createdAt">;

const API_BASE_URL = "http://localhost:3001/tasks";

export async function fetchTasks(): Promise<Task[]> {
  const response = await fetch(API_BASE_URL);
  if (!response.ok) {
    throw new Error(`Failed to load tasks: ${response.status} ${response.statusText}`);
  }

  return response.json();
}

export async function createTask(task: NewTask): Promise<Task> {
  const payload = { ...task, createdAt: new Date().toISOString() };
  const response = await fetch(API_BASE_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(`Failed to create task: ${response.status} ${response.statusText}`);
  }

  return response.json();
}

export async function updateTask(task: Task): Promise<Task> {
  const response = await fetch(`${API_BASE_URL}/${task.id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(task),
  });

  if (!response.ok) {
    throw new Error(`Failed to update task: ${response.status} ${response.statusText}`);
  }

  return response.json();
}

export async function deleteTask(taskId: number): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/${taskId}`, {
    method: "DELETE",
  });

  if (!response.ok) {
    throw new Error(`Failed to delete task: ${response.status} ${response.statusText}`);
  }
}