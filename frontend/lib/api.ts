const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export type ApplicationStatus =
  | "applied"
  | "online_test"
  | "interview"
  | "offer"
  | "rejected"
  | "withdrawn";

export interface Application {
  id: number;
  company: string;
  role: string;
  status: ApplicationStatus;
  location?: string | null;
  job_url?: string | null;
  notes?: string | null;
  applied_date: string;
}

export interface Stats {
  total: number;
  by_status: Record<string, number>;
}

function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("jobtrail_token");
}

export function setToken(token: string) {
  localStorage.setItem("jobtrail_token", token);
}

export function clearToken() {
  localStorage.removeItem("jobtrail_token");
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    ...(options.body ? { "Content-Type": "application/json" } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...((options.headers as Record<string, string>) || {}),
  };

  const res = await fetch(`${API_URL}${path}`, { ...options, headers });

  if (!res.ok) {
    const body = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(body.detail || "Request failed");
  }

  if (res.status === 204) return undefined as T;
  return res.json();
}

export const api = {
  register: (email: string, password: string) =>
    request<{ id: number; email: string }>("/auth/register", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),

  login: async (email: string, password: string) => {
    const form = new URLSearchParams();
    form.set("username", email);
    form.set("password", password);
    const res = await fetch(`${API_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: form.toString(),
    });
    if (!res.ok) {
      const body = await res.json().catch(() => ({ detail: "Login failed" }));
      throw new Error(body.detail || "Login failed");
    }
    const data = await res.json();
    setToken(data.access_token);
    return data;
  },

  listApplications: (params?: { status?: string; search?: string }) => {
    const qs = new URLSearchParams();
    if (params?.status) qs.set("status", params.status);
    if (params?.search) qs.set("search", params.search);
    const query = qs.toString() ? `?${qs.toString()}` : "";
    return request<Application[]>(`/applications/${query}`);
  },

  createApplication: (data: Partial<Application>) =>
    request<Application>("/applications/", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  updateApplication: (id: number, data: Partial<Application>) =>
    request<Application>(`/applications/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  deleteApplication: (id: number) =>
    request<{ ok: boolean }>(`/applications/${id}`, { method: "DELETE" }),

  stats: () => request<Stats>("/applications/stats"),
};
