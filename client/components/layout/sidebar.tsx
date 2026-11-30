"use client";

import {
  Boxes,
  ChevronDown,
  Gauge,
  KeyRound,
  Layers3,
  LogOut,
  MessageSquareText,
  X,
} from "lucide-react";
import { usePortal } from "@/components/portal-provider";
import type { WorkspacePage } from "@/components/layout/workspace-shell";

const navigation = [
  { label: "Overview", icon: Gauge },
  { label: "Providers", icon: Layers3 },
  { label: "API keys", icon: KeyRound },
  { label: "Playground", icon: MessageSquareText },
] as const;

export function Sidebar({
  activePage,
  onNavigate,
  open,
  onClose,
}: {
  activePage: WorkspacePage;
  onNavigate: (page: WorkspacePage) => void;
  open: boolean;
  onClose: () => void;
}) {
  const { user, providers, signOut } = usePortal();
  const initial = user?.name.slice(0, 1).toUpperCase() ?? "L";

  return (
    <>
      {open && (
        <button
          className="sidebar-backdrop"
          onClick={onClose}
          aria-label="Close navigation"
        />
      )}
      <aside className={`sidebar ${open ? "sidebar-open" : ""}`}>
        <div className="sidebar-top">
          <button
            className="brand brand-button"
            aria-label="Lattice home"
            onClick={() => onNavigate("Overview")}
          >
            <span className="brand-mark">
              <Boxes size={20} />
            </span>
            <span>Lattice</span>
          </button>
          <button
            className="icon-button sidebar-close"
            onClick={onClose}
            aria-label="Close navigation"
          >
            <X size={19} />
          </button>
        </div>
        <div className="workspace-label">WORKSPACE</div>
        <div className="workspace-select">
          <span className="workspace-avatar">{initial}</span>
          <span className="workspace-meta">
            <strong>{user?.name}&apos;s workspace</strong>
            <small>Personal workspace</small>
          </span>
          <ChevronDown size={16} />
        </div>
        <div className="nav-caption">PLATFORM</div>
        <nav className="nav-list" aria-label="Main navigation">
          {navigation.map(({ label, icon: Icon }) => (
            <button
              key={label}
              className={`nav-item ${activePage === label ? "active" : ""}`}
              onClick={() => {
                onNavigate(label);
                onClose();
              }}
            >
              <Icon size={19} strokeWidth={1.8} />
              <span>{label}</span>
              {label === "Providers" && (
                <span className="nav-count">{providers.length}</span>
              )}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="security-card">
            <span className="security-icon">
              <KeyRound size={18} />
            </span>
            <strong>Your keys stay yours.</strong>
            <p>
              Provider credentials are encrypted and never exposed in the
              dashboard.
            </p>
            <span className="security-detail">Protected at rest</span>
          </div>
          <button className="profile-row" onClick={() => void signOut()}>
            <span className="profile-avatar">{initial}</span>
            <span className="profile-meta">
              <strong>{user?.name}</strong>
              <small>{user?.email}</small>
            </span>
            <LogOut size={18} />
          </button>
        </div>
      </aside>
    </>
  );
}
