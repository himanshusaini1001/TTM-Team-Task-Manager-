export function getToken() {
  return localStorage.getItem("ttm_token");
}

export function setToken(token: string) {
  localStorage.setItem("ttm_token", token);
}

export function clearToken() {
  localStorage.removeItem("ttm_token");
}

export function getUser() {
  const raw = localStorage.getItem("ttm_user");
  return raw ? (JSON.parse(raw) as { id: string; name: string; email: string; role: string }) : null;
}

export function setUser(user: unknown) {
  localStorage.setItem("ttm_user", JSON.stringify(user));
}

export function clearUser() {
  localStorage.removeItem("ttm_user");
}

