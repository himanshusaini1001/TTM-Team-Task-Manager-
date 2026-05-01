import { api } from "./api";

export type User = {
  id: string;
  name: string;
  email: string;
  role: "admin" | "member";
};

export async function login(email: string, password: string) {
  const { data } = await api.post("/auth/login", { email, password });
  return data as { token: string; user: User };
}

export async function signup(payload: {
  name: string;
  email: string;
  password: string;
  role?: "admin" | "member";
}) {
  const { data } = await api.post("/auth/signup", payload);
  return data as { token: string; user: User };
}

export async function me() {
  const { data } = await api.get("/auth/me");
  return data as { user: Omit<User, "id"> & { _id: string } };
}

