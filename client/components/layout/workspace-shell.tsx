"use client";

import { useMemo, useState } from "react";
import { usePortal } from "@/components/portal-provider";
import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";
import { Feedback } from "@/components/ui/feedback";
import { OverviewPage } from "@/components/pages/overview-page";
import { ProvidersPage } from "@/components/pages/providers-page";
import { KeysPage } from "@/components/pages/keys-page";
import { PlaygroundPage } from "@/components/pages/playground-page";
import { ProviderDialog } from "@/components/providers/provider-dialog";
import { TokenDialog } from "@/components/tokens/token-dialog";
import { NewTokenDialog } from "@/components/tokens/new-token-dialog";

export type WorkspacePage =
  "Overview" | "Providers" | "API keys" | "Playground";

export function WorkspaceShell() {
  const [activePage, setActivePage] = useState<WorkspacePage>("Overview");
  const [dialog, setDialog] = useState<"provider" | "token" | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { providers, newToken, dismissNewToken } = usePortal();
  const enabledProviders = useMemo(
    () => providers.filter((provider) => provider.isEnabled),
    [providers],
  );
  const models = useMemo(
    () => [
      ...new Set(
        enabledProviders.flatMap((provider) => provider.supportedModels),
      ),
    ],
    [enabledProviders],
  );

  function navigate(page: WorkspacePage) {
    setActivePage(page);
  }

  return (
    <div className="app-shell">
      <Sidebar
        activePage={activePage}
        onNavigate={navigate}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />
      <main className="main-panel">
        <Topbar page={activePage} onMenu={() => setSidebarOpen(true)} />
        <div className="page-content">
          <Feedback />
          {activePage === "Overview" && (
            <OverviewPage
              onNavigate={navigate}
              onAddProvider={() => setDialog("provider")}
            />
          )}
          {activePage === "Providers" && (
            <ProvidersPage onAddProvider={() => setDialog("provider")} />
          )}
          {activePage === "API keys" && (
            <KeysPage onAddToken={() => setDialog("token")} />
          )}
          {activePage === "Playground" && (
            <PlaygroundPage
              models={models}
              providerCount={enabledProviders.length}
              onManageKeys={() => navigate("API keys")}
            />
          )}
          <footer className="page-footer">
            <span>© 2026 Lattice Gateway</span>
            <span>Open infrastructure for AI</span>
          </footer>
        </div>
      </main>
      {dialog === "provider" && (
        <ProviderDialog onClose={() => setDialog(null)} />
      )}
      {dialog === "token" && <TokenDialog onClose={() => setDialog(null)} />}
      {newToken?.value && (
        <NewTokenDialog
          token={newToken.token}
          value={newToken.value}
          onClose={dismissNewToken}
        />
      )}
    </div>
  );
}
