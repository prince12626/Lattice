"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { API_URL, authApi, providersApi, tokensApi } from "@/lib/api";
import type {
  ChatMessage,
  GatewayToken,
  Provider,
  ProviderInput,
  User,
} from "@/lib/types";

type NewToken = { token: GatewayToken; value: string };

type PortalContextValue = {
  user: User | null;
  sessionLoading: boolean;
  loading: boolean;
  providers: Provider[];
  tokens: GatewayToken[];
  gatewayToken: { id: string; value: string } | null;
  newToken: NewToken | null;
  error: string;
  notice: string;
  setError: (message: string) => void;
  clearFeedback: () => void;
  authenticate: (
    name: string,
    email: string,
    password: string,
    mode: "signin" | "signup",
  ) => Promise<void>;
  signOut: () => Promise<void>;
  refresh: () => Promise<void>;
  addProvider: (input: ProviderInput) => Promise<void>;
  toggleProvider: (provider: Provider) => Promise<void>;
  removeProvider: (provider: Provider) => Promise<void>;
  addToken: (name: string) => Promise<void>;
  removeToken: (token: GatewayToken) => Promise<void>;
  dismissNewToken: () => void;
  sendMessage: (
    model: string,
    messages: ChatMessage[],
  ) => Promise<{ answer: string; provider: string }>;
};

const PortalContext = createContext<PortalContextValue | null>(null);

function messageOf(cause: unknown, fallback: string) {
  return cause instanceof Error ? cause.message : fallback;
}

export function PortalProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [sessionLoading, setSessionLoading] = useState(true);
  const [loading, setLoading] = useState(false);
  const [providers, setProviders] = useState<Provider[]>([]);
  const [tokens, setTokens] = useState<GatewayToken[]>([]);
  const [gatewayToken, setGatewayToken] = useState<{
    id: string;
    value: string;
  } | null>(null);
  const [newToken, setNewToken] = useState<NewToken | null>(null);
  const [error, setErrorState] = useState("");
  const [notice, setNotice] = useState("");

  const setError = useCallback((value: string) => {
    setErrorState(value);
    setNotice("");
  }, []);

  const clearFeedback = useCallback(() => {
    setErrorState("");
    setNotice("");
  }, []);

  const refresh = useCallback(async () => {
    setLoading(true);
    setErrorState("");
    try {
      const [providerResult, tokenResult] = await Promise.all([
        providersApi.list(),
        tokensApi.list(),
      ]);
      setProviders(providerResult.data);
      setTokens(tokenResult.data);
    } catch (cause) {
      setErrorState(messageOf(cause, "Could not load workspace"));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    authApi
      .session()
      .then(async (session) => {
        if (!active || !session?.user) return;
        setUser(session.user);
        await refresh();
      })
      .catch((cause: unknown) => {
        if (active)
          setErrorState(messageOf(cause, "Could not connect to the API"));
      })
      .finally(() => {
        if (active) setSessionLoading(false);
      });
    return () => {
      active = false;
    };
  }, [refresh]);

  const authenticate: PortalContextValue["authenticate"] = async (
    name,
    email,
    password,
    mode,
  ) => {
    clearFeedback();
    setLoading(true);
    try {
      const result =
        mode === "signup"
          ? await authApi.signUp(name, email, password)
          : await authApi.signIn(email, password);
      setUser(result.user);
      await refresh();
    } catch (cause) {
      setErrorState(messageOf(cause, "Authentication failed"));
      throw cause;
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    try {
      await authApi.signOut();
    } catch (cause) {
      setErrorState(messageOf(cause, "Could not sign out"));
    } finally {
      setUser(null);
      setProviders([]);
      setTokens([]);
      setGatewayToken(null);
      setNewToken(null);
    }
  };

  const addProvider = async (input: ProviderInput) => {
    setLoading(true);
    clearFeedback();
    try {
      await providersApi.create(input);
      await refresh();
      setNotice("Provider connected");
    } catch (cause) {
      setErrorState(messageOf(cause, "Could not add provider"));
      throw cause;
    } finally {
      setLoading(false);
    }
  };

  const toggleProvider = async (provider: Provider) => {
    clearFeedback();
    try {
      await providersApi.update(provider._id, {
        isEnabled: !provider.isEnabled,
      });
      await refresh();
    } catch (cause) {
      setErrorState(messageOf(cause, "Could not update provider"));
    }
  };

  const removeProvider = async (provider: Provider) => {
    if (!window.confirm(`Remove ${provider.name}?`)) return;
    clearFeedback();
    try {
      await providersApi.remove(provider._id);
      await refresh();
      setNotice("Provider removed");
    } catch (cause) {
      setErrorState(messageOf(cause, "Could not remove provider"));
    }
  };

  const addToken = async (name: string) => {
    setLoading(true);
    clearFeedback();
    try {
      const result = await tokensApi.create(name);
      const savedToken = { ...result.data };
      delete savedToken.token;
      setTokens((current) => [savedToken, ...current]);
      setNewToken({ token: result.data, value: result.data.token ?? "" });
      setGatewayToken({
        id: result.data.id ?? result.data._id ?? "",
        value: result.data.token ?? "",
      });
    } catch (cause) {
      setErrorState(messageOf(cause, "Could not create key"));
      throw cause;
    } finally {
      setLoading(false);
    }
  };

  const removeToken = async (token: GatewayToken) => {
    const id = token.id ?? token._id;
    if (!id || !window.confirm(`Revoke "${token.name}"?`)) return;
    clearFeedback();
    try {
      await tokensApi.remove(id);
      setTokens((current) =>
        current.filter((item) => (item.id ?? item._id) !== id),
      );
      setGatewayToken((current) => (current?.id === id ? null : current));
      setNotice("Key revoked");
    } catch (cause) {
      setErrorState(messageOf(cause, "Could not revoke key"));
    }
  };

  const sendMessage = async (model: string, messages: ChatMessage[]) => {
    if (!gatewayToken?.value) {
      const message =
        "Create a gateway key in this session to use the playground.";
      setErrorState(message);
      throw new Error(message);
    }
    let response: Response;
    try {
      response = await fetch(`${API_URL}/v1/chat/completions`, {
        method: "POST",
        headers: {
          authorization: `Bearer ${gatewayToken.value}`,
          "content-type": "application/json",
        },
        body: JSON.stringify({ model, messages, stream: false }),
      });
    } catch {
      throw new Error(
        `Cannot reach the gateway API at ${API_URL}. Check that the backend is running and its CORS origin is configured.`,
      );
    }
    if (!response.ok) {
      const result = (await response.json()) as {
        error?: { message?: string };
      };
      throw new Error(
        result.error?.message ?? `Chat failed (${response.status})`,
      );
    }
    const result = (await response.json()) as {
      choices?: { message?: { content?: string | { text?: string }[] } }[];
    };
    const content = result.choices?.[0]?.message?.content;
    const answer =
      typeof content === "string"
        ? content
        : Array.isArray(content)
          ? content.map((part) => part.text ?? "").join("")
          : "";
    const provider = response.headers.get("x-gateway-provider") ?? "Provider";
    setNotice(`Request routed through ${provider}`);
    return { answer, provider };
  };

  const value: PortalContextValue = {
    user,
    sessionLoading,
    loading,
    providers,
    tokens,
    gatewayToken,
    newToken,
    error,
    notice,
    setError,
    clearFeedback,
    authenticate,
    signOut,
    refresh,
    addProvider,
    toggleProvider,
    removeProvider,
    addToken,
    removeToken,
    dismissNewToken: () => setNewToken(null),
    sendMessage,
  };

  return (
    <PortalContext.Provider value={value}>{children}</PortalContext.Provider>
  );
}

export function usePortal() {
  const context = useContext(PortalContext);
  if (!context) throw new Error("usePortal must be used within PortalProvider");
  return context;
}
