import { api } from "./api";

export type Project = {
  _id: string;
  name: string;
  description: string;
  members: Array<{ _id: string; name: string; email: string; role: string }>;
  createdBy: string;
};

export async function listProjects() {
  const { data } = await api.get("/projects");
  return data as { projects: Project[] };
}

export async function createProject(payload: {
  name: string;
  description?: string;
  memberIds?: string[];
}) {
  const { data } = await api.post("/projects", payload);
  return data as { project: Project };
}

export async function addProjectMember(projectId: string, userId: string) {
  const { data } = await api.post(`/projects/${projectId}/members/add`, { userId });
  return data as { project: Project };
}

export async function removeProjectMember(projectId: string, userId: string) {
  const { data } = await api.post(`/projects/${projectId}/members/remove`, { userId });
  return data as { project: Project };
}

