import { store } from "./store/index.js";

// Uses relative pathing so it maps correctly in the development server and production
export const API_BASE = "";

export async function apiFetch<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const state = store.getState();
  const token = state.auth.token;

  const headers = new Headers(options.headers || {});
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  
  if (!(options.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errText = await response.json().catch(() => ({}));
    throw new Error(errText.message || `HTTP Service Exception (${response.status})`);
  }

  return response.json() as Promise<T>;
}
