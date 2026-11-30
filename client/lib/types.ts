export type User = { id: string; name: string; email: string };

export type Provider = {
  _id: string;
  name: string;
  provider: string;
  baseUrl: string;
  isEnabled: boolean;
  priority: number;
  supportedModels: string[];
  health: "unknown" | "healthy" | "degraded" | "unavailable";
  consecutiveFailures: number;
  lastUsedAt: string | null;
};

export type GatewayToken = {
  _id?: string;
  id?: string;
  name: string;
  tokenPrefix: string;
  createdAt: string;
  lastUsedAt: string | null;
  token?: string;
};

export type ChatMessage = { role: "user" | "assistant"; content: string };

export type ProviderInput = {
  name: string;
  provider: string;
  apiKey: string;
  baseUrl: string;
  priority: number;
  supportedModels: string[];
};

export type ApiError = {
  error?: { message?: string; details?: { message: string }[] };
};
