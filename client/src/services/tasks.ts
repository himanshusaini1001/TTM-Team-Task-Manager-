import { api } from "./api";

export type TaskStatus = "Pending" | "In Progress" | "Completed";
export type TaskPriority = "Low" | "Medium" | "High";

export type Task = {
  _id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  deadline: string;
  assignedTo: { _id: string; name: string; email: string; role: string };
  project: { _id: string; name: string };
};

export async function listTasks(params?: {
  projectId?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  search?: string;
  overdue?: boolean;
}) {
  const { data } = await api.get("/tasks", { params: { ...params, overdue: params?.overdue ? "true" : undefined } });
  return data as { tasks: Task[] };
}

export async function createTask(payload: {
  title: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  deadline: string;
  assignedTo: string;
  project: string;
}) {
  const { data } = await api.post("/tasks", payload);
  return data as { task: Task };
}

export async function updateTask(taskId: string, payload: Partial<{
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  deadline: string;
  assignedTo: string;
}>) {
  const { data } = await api.patch(`/tasks/${taskId}`, payload);
  return data as { task: Task };
}

export async function deleteTask(taskId: string) {
  const { data } = await api.delete(`/tasks/${taskId}`);
  return data as { message: string };
}

