"use client";

import { Check, Copy, ShieldCheck } from "lucide-react";
import { useState } from "react";
import type { GatewayToken } from "@/lib/types";
import { usePortal } from "@/components/portal-provider";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";

export function NewTokenDialog({
  token,
  value,
  onClose,
}: {
  token: GatewayToken;
  value: string;
  onClose: () => void;
}) {
  const { setError } = usePortal();
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not copy key");
    }
  }

  return (
    <Modal
      title="Your new key is ready"
      description={`Copy ${token.name} now. For security, the full value will not be shown again.`}
      onClose={onClose}
    >
      <div className="new-token-value">
        <code>{value}</code>
        <Button variant="secondary" onClick={() => void copy()}>
          {copied ? <Check size={18} /> : <Copy size={18} />}
          {copied ? "Copied" : "Copy key"}
        </Button>
      </div>
      <div className="key-security-note">
        <ShieldCheck size={20} />
        <span>
          Store this key like a password. It grants access to your gateway.
        </span>
      </div>
      <div className="modal-actions">
        <Button onClick={onClose}>Done</Button>
      </div>
    </Modal>
  );
}
