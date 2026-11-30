"use client";

import { Menu, RefreshCw } from "lucide-react";
import type { WorkspacePage } from "@/components/layout/workspace-shell";
import { usePortal } from "@/components/portal-provider";

export function Topbar({
  page,
  onMenu,
}: {
  page: WorkspacePage;
  onMenu: () => void;
}) {
  const { user, refresh, loading } = usePortal();
  return (
    <header className="topbar">
      <button
        className="icon-button menu-button"
        onClick={onMenu}
        aria-label="Open navigation"
      >
        <Menu size={21} />
      </button>
      <div className="breadcrumbs">
        <span>Workspace</span>
        <span className="crumb-slash">/</span>
        <strong>{page}</strong>
      </div>
      <div className="topbar-right">
        <button
          className="connection-status"
          onClick={() => void refresh()}
          aria-label="Refresh workspace data"
        >
          <RefreshCw size={15} className={loading ? "spin" : ""} />
          <span>Refresh data</span>
        </button>
        <div className="top-avatar" title={user?.name}>
          {user?.name.slice(0, 1).toUpperCase()}
        </div>
      </div>
    </header>
  );
}
