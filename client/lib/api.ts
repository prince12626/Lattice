import type {
  ApiError,
  GatewayToken,
  Provider,
  ProviderInput,
  User,
} from "./types";

export const API_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? "https://lattice-api.princechaurasiya.in"
).replace(/\/+$/, "");

export async function request<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      credentials: "include",
      headers: {
        ...(options.body ? { "content-type": "application/json" } : {}),
        ...options.headers,
      },
    });
  } catch {
    throw new Error(
      `Cannot reach the gateway API at ${API_URL}. Start the backend and check its frontend CORS origin.`,
    );
  }

  if (!response.ok) {
    let detail = `Request failed (${response.status})`;
    try {
      const body = (await response.json()) as ApiError;
      detail =
        body.error?.details?.map((item) => item.message).join(", ") ??
        body.error?.message ??
        detail;
    } catch {
      // Keep the HTTP status when the server does not return JSON.
    }
    throw new Error(detail);
  }

  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

export const authApi = {
  session: () => request<{ user?: User } | null>("/api/auth/get-session"),
  signIn: (email: string, password: string) =>
    request<{ user: User }>("/api/auth/sign-in/email", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  signUp: (name: string, email: string, password: string) =>
    request<{ user: User }>("/api/auth/sign-up/email", {
      method: "POST",
      body: JSON.stringify({ name, email, password }),
    }),
  signOut: () => request("/api/auth/sign-out", { method: "POST", body: "{}" }),
};

export const providersApi = {
  list: () => request<{ data: Provider[] }>("/api/providers"),
  create: (provider: ProviderInput) =>
    request("/api/providers", {
      method: "POST",
      body: JSON.stringify(provider),
    }),
  update: (id: string, update: Partial<Provider>) =>
    request(`/api/providers/${id}`, {
      method: "PATCH",
      body: JSON.stringify(update),
    }),
  remove: (id: string) => request(`/api/providers/${id}`, { method: "DELETE" }),
};

export const tokensApi = {
  list: () => request<{ data: GatewayToken[] }>("/api/tokens"),
  create: (name: string) =>
    request<{ data: GatewayToken }>("/api/tokens", {
      method: "POST",
      body: JSON.stringify({ name }),
    }),
  remove: (id: string) => request(`/api/tokens/${id}`, { method: "DELETE" }),
};
