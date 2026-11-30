"use client";

import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  KeyRound,
  Layers3,
  MessageSquareText,
  Plus,
  ShieldCheck,
} from "lucide-react";
import { useState } from "react";
import { API_URL } from "@/lib/api";
import { usePortal } from "@/components/portal-provider";
import type { WorkspacePage } from "@/components/layout/workspace-shell";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { ProviderGlyph } from "@/components/providers/provider-glyph";

export function OverviewPage({
  onNavigate,
  onAddProvider,
}: {
  onNavigate: (page: WorkspacePage) => void;
  onAddProvider: () => void;
}) {
  const { user, providers, tokens, toggleProvider, setError } = usePortal();
  const active = providers.filter((provider) => provider.isEnabled).length;
  const modelCount = new Set(
    providers
      .filter((provider) => provider.isEnabled)
      .flatMap((provider) => provider.supportedModels),
  ).size;
  const [copied, setCopied] = useState(false);

  async function copyEndpoint() {
    try {
      await navigator.clipboard.writeText(
        `curl ${API_URL}/v1/chat/completions`,
      );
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
          <p className="eyebrow">YOUR WORKSPACE</p>
          <h1>Welcome back, {user?.name.split(" ")[0]}.</h1>
          <p>
            One reliable place to connect, manage, and test your model
            providers.
          </p>
        </div>
        <Button onClick={onAddProvider}>
          <Plus size={19} /> Add provider
        </Button>
      </section>

      <section className="stats-grid" aria-label="Workspace summary">
        <article className="stat-card">
          <div className="stat-top">
            <span>Connected providers</span>
            <Layers3 size={20} />
          </div>
          <div className="stat-value">
            {active}
            <span>/{providers.length} active</span>
          </div>
          <div className="stat-foot">
            <i className="status-dot" /> Ready for requests
          </div>
        </article>
        <article className="stat-card">
          <div className="stat-top">
            <span>Gateway API keys</span>
            <KeyRound size={20} />
          </div>
          <div className="stat-value">
            {tokens.length}
            <span>{tokens.length === 1 ? "key created" : "keys created"}</span>
          </div>
          <div className="stat-foot">Access for your applications</div>
        </article>
        <article className="stat-card">
          <div className="stat-top">
            <span>Available models</span>
            <MessageSquareText size={20} />
          </div>
          <div className="stat-value">
            {modelCount}
            <span>configured</span>
          </div>
          <div className="stat-foot">Across enabled providers</div>
        </article>
      </section>

      <section className="overview-grid">
        <article className="surface-card provider-overview">
          <div className="section-heading">
            <div>
              <h2>Your providers</h2>
              <p>Connections available to your gateway.</p>
            </div>
            <button
              className="text-link"
              onClick={() => onNavigate("Providers")}
            >
              View providers <ArrowRight size={17} />
            </button>
          </div>
          {providers.length === 0 ? (
            <EmptyState
              icon={Layers3}
              title="Connect your first provider"
              description="Add an OpenAI-compatible provider to start routing requests through Lattice."
              action={
                <Button onClick={onAddProvider}>
                  <Plus size={18} /> Add provider
                </Button>
              }
            />
          ) : (
            <div className="overview-provider-list">
              {providers.slice(0, 4).map((provider) => (
                <div className="overview-provider-row" key={provider._id}>
                  <ProviderGlyph provider={provider.provider} />
                  <div className="provider-copy">
                    <strong>{provider.name}</strong>
                    <span>
                      {provider.provider} · Priority {provider.priority}
                    </span>
                  </div>
                  <span className={`health-pill health-${provider.health}`}>
                    <i />
                    {provider.health}
                  </span>
                  <button
                    className={`toggle ${provider.isEnabled ? "toggle-on" : ""}`}
                    onClick={() => void toggleProvider(provider)}
                    aria-label={`${provider.isEnabled ? "Disable" : "Enable"} ${provider.name}`}
                    aria-pressed={provider.isEnabled}
                  >
                    <span />
                  </button>
                </div>
              ))}
            </div>
          )}
        </article>

        <article className="surface-card quickstart-card">
          <div className="section-heading">
            <div>
              <p className="eyebrow">QUICK START</p>
              <h2>One endpoint. Any model.</h2>
              <p>Use your gateway with a familiar API.</p>
            </div>
            <span className="surface-icon">
              <ArrowUpRight size={20} />
            </span>
          </div>
          <div className="code-panel">
            <div className="code-panel-top">
              <span>REQUEST EXAMPLE</span>
              <button
                onClick={() => void copyEndpoint()}
                aria-label="Copy endpoint command"
              >
                {copied ? <Check size={17} /> : <Copy size={17} />}
              </button>
            </div>
            <pre>
              <code>
                <span>POST</span> {API_URL}/v1/chat/completions{"\n"}
                Authorization: Bearer YOUR_KEY{"\n"}Content-Type:
                application/json{"\n\n"}
                {`{"model":"your-model","messages":[...]}`}
              </code>
            </pre>
          </div>
          <div className="quickstart-foot">
            <ShieldCheck size={18} />
            <span>Encrypted provider credentials</span>
            <button
              className="text-link"
              onClick={() => onNavigate("API keys")}
            >
              Manage keys <ArrowRight size={16} />
            </button>
          </div>
        </article>
      </section>
      <section className="bottom-banner">
        <div className="banner-symbol">
          <Layers3 size={24} />
        </div>
        <div>
          <strong>Built for dependable model access.</strong>
          <p>
            Configure multiple providers and let Lattice route around failures
            automatically.
          </p>
        </div>
        <Button variant="secondary" onClick={() => onNavigate("Playground")}>
          Open playground <ArrowRight size={18} />
        </Button>
      </section>
    </>
  );
}
