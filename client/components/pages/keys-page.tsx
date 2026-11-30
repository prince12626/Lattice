"use client";

import {
  ArrowUpRight,
  Copy,
  KeyRound,
  Plus,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { API_URL } from "@/lib/api";
import { usePortal } from "@/components/portal-provider";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";

export function KeysPage({ onAddToken }: { onAddToken: () => void }) {
  const { tokens, removeToken, setError } = usePortal();
  const [copied, setCopied] = useState(false);

  async function copyEndpoint() {
    try {
      await navigator.clipboard.writeText(`${API_URL}/v1`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Could not copy endpoint",
      );
    }
  }

  return (
    <>
      <section className="page-heading">
        <div>
          <p className="eyebrow">ACCESS MANAGEMENT</p>
          <h1>Gateway API keys</h1>
          <p>Connect your applications to your unified LLM endpoint.</p>
        </div>
        <Button onClick={onAddToken}>
          <Plus size={19} /> Create key
        </Button>
      </section>
      <section className="key-notice">
        <span className="notice-icon">
          <ShieldCheck size={21} />
        </span>
        <div>
          <strong>Full keys are only shown once</strong>
          <p>
            For security, only a hash is stored. Copy each key when you create
            it.
          </p>
        </div>
      </section>
      <section className="surface-card full-card">
        <div className="section-heading">
          <div>
            <h2>
              Your keys <span className="count-badge">{tokens.length}</span>
            </h2>
            <p>Each key authenticates requests to your configured providers.</p>
          </div>
        </div>
        {tokens.length === 0 ? (
          <EmptyState
            icon={KeyRound}
            title="No gateway keys yet"
            description="Create a key to authenticate requests from the OpenAI SDK or playground."
            action={
              <Button onClick={onAddToken}>
                <Plus size={18} /> Create your first key
              </Button>
            }
          />
        ) : (
          <div className="token-list">
            {tokens.map((token) => (
              <div className="token-row" key={token.id ?? token._id}>
                <span className="token-mark">
                  <KeyRound size={20} />
                </span>
                <div className="token-info">
                  <strong>{token.name}</strong>
                  <code>{token.tokenPrefix}••••••••••••••</code>
                </div>
                <div className="token-meta">
                  <span>
                    Created {new Date(token.createdAt).toLocaleDateString()}
                  </span>
                  <span>
                    {token.lastUsedAt
                      ? `Last used ${new Date(token.lastUsedAt).toLocaleDateString()}`
                      : "Never used"}
                  </span>
                </div>
                <button
                  className="icon-button danger-action"
                  onClick={() => void removeToken(token)}
                  aria-label={`Revoke ${token.name}`}
                >
                  <Trash2 size={18} />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
      <section className="surface-card endpoint-card">
        <div className="endpoint-title">
          <span className="surface-icon">
            <ArrowUpRight size={20} />
          </span>
          <div>
            <strong>OpenAI-compatible endpoint</strong>
            <p>Drop this into your existing SDK configuration.</p>
          </div>
        </div>
        <div className="endpoint-code">
          <code>{API_URL}/v1</code>
          <Button variant="secondary" onClick={() => void copyEndpoint()}>
            <Copy size={17} />
            {copied ? "Copied" : "Copy endpoint"}
          </Button>
        </div>
      </section>
    </>
  );
}
