"use client";

import { useState, type FormEvent } from "react";
import { usePortal } from "@/components/portal-provider";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";

export function TokenDialog({ onClose }: { onClose: () => void }) {
  const { addToken, loading } = usePortal();
  const [name, setName] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      await addToken(name);
      onClose();
    } catch {
      // The shared workspace feedback displays the API error.
    }
  }

  return (
    <Modal
      title="Create a gateway key"
      description="Give this key a name so you can recognize it later."
      onClose={onClose}
    >
      <form
        className="form-stack modal-form"
        onSubmit={(event) => void submit(event)}
      >
        <label className="field">
          <span>Key name</span>
          <input
            required
            maxLength={80}
            autoFocus
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Production application"
          />
        </label>
        <p className="field-hint">
          The full key is shown once after it is created.
        </p>
        <div className="modal-actions">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={loading}>
            {loading ? "Creating…" : "Create key"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
