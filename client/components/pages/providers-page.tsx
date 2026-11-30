"use client";

import { Plus, RefreshCw, Trash2 } from "lucide-react";
import { usePortal } from "@/components/portal-provider";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { ProviderGlyph } from "@/components/providers/provider-glyph";

export function ProvidersPage({
  onAddProvider,
}: {
  onAddProvider: () => void;
}) {
  const { providers, loading, refresh, toggleProvider, removeProvider } =
    usePortal();
  return (
    <>
      <section className="page-heading">
        <div>
          <p className="eyebrow">MODEL CONNECTIONS</p>
          <h1>Providers</h1>
          <p>Connect your model accounts and configure routing priority.</p>
        </div>
        <Button onClick={onAddProvider}>
          <Plus size={19} /> Add provider
        </Button>
      </section>
      <section className="surface-card full-card">
        <div className="section-heading">
          <div>
            <h2>
              Connected providers{" "}
              <span className="count-badge">{providers.length}</span>
            </h2>
            <p>Enabled providers are tried in priority order.</p>
          </div>
          <button
            className="icon-button"
            onClick={() => void refresh()}
            aria-label="Refresh providers"
            disabled={loading}
          >
            <RefreshCw size={18} className={loading ? "spin" : ""} />
          </button>
        </div>
        {providers.length === 0 ? (
          <EmptyState
            icon={Plus}
            title="Your gateway is waiting for a provider"
            description="Connect OpenRouter or another OpenAI-compatible service. You can add multiple provider credentials."
            action={
              <Button onClick={onAddProvider}>
                <Plus size={18} /> Add your first provider
              </Button>
            }
          />
        ) : (
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>PROVIDER</th>
                  <th>SUPPORTED MODELS</th>
                  <th>PRIORITY</th>
                  <th>HEALTH</th>
                  <th>STATUS</th>
                  <th>
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {providers.map((provider) => (
                  <tr key={provider._id}>
                    <td>
                      <div className="table-provider">
                        <ProviderGlyph provider={provider.provider} />
                        <span>
                          <strong>{provider.name}</strong>
                          <small>
                            {provider.provider} ·{" "}
                            {new URL(provider.baseUrl).host}
                          </small>
                        </span>
                      </div>
                    </td>
                    <td>
                      <span className="model-list">
                        {provider.supportedModels.length
                          ? provider.supportedModels.slice(0, 2).join(", ")
                          : "All compatible models"}
                        {provider.supportedModels.length > 2 &&
                          ` +${provider.supportedModels.length - 2}`}
                      </span>
                    </td>
                    <td>
                      <span className="priority-label">
                        P{provider.priority}
                      </span>
                    </td>
                    <td>
                      <span className={`health-pill health-${provider.health}`}>
                        <i />
                        {provider.health}
                      </span>
                    </td>
                    <td>
                      <button
                        className={`toggle ${provider.isEnabled ? "toggle-on" : ""}`}
                        onClick={() => void toggleProvider(provider)}
                        aria-label={`${provider.isEnabled ? "Disable" : "Enable"} ${provider.name}`}
                        aria-pressed={provider.isEnabled}
                      >
                        <span />
                      </button>
                    </td>
                    <td>
                      <button
                        className="icon-button danger-action"
                        onClick={() => void removeProvider(provider)}
                        aria-label={`Remove ${provider.name}`}
                      >
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      <div className="info-callout">
        <span className="info-callout-mark">i</span>
        <p>
          <strong>Automatic failover is enabled.</strong> When a provider
          returns an error or rate limit, requests can be routed to the next
          available provider.
        </p>
      </div>
    </>
  );
}
