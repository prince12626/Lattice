"use client";

import { Boxes } from "lucide-react";
import { usePortal } from "@/components/portal-provider";
import { AuthScreen } from "@/components/auth/auth-screen";
import { WorkspaceShell } from "@/components/layout/workspace-shell";

export function Portal() {
  const { user, sessionLoading } = usePortal();
  if (sessionLoading) {
    return (
      <main className="loading-screen">
        <span className="loading-mark">
          <Boxes size={22} />
        </span>
        <span className="loading-bar" />
        <p>Connecting to your workspace…</p>
      </main>
    );
  }
  return user ? <WorkspaceShell /> : <AuthScreen />;
}
