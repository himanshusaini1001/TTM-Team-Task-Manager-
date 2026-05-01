import { api } from "./api";

export type AppUser = {
  _id: string;
  name: string;
  email: string;
  role: "admin" | "member";
};

export async function listUsers(params?: { role?: "admin" | "member"; search?: string }) {
  const { data } = await api.get("/users", { params });
  return data as { users: AppUser[] };
}

