"use client";

import { useState, type FormEvent } from "react";
import { usePortal } from "@/components/portal-provider";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";

const initialForm = {
  name: "",
  provider: "openrouter",
  apiKey: "",
  baseUrl: "https://openrouter.ai/api/v1",
  priority: "100",
  supportedModels: "",
};

export function ProviderDialog({ onClose }: { onClose: () => void }) {
  const { addProvider, loading } = usePortal();
  const [form, setForm] = useState(initialForm);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      await addProvider({
        ...form,
        priority: Number(form.priority),
        supportedModels: form.supportedModels
          .split(",")
          .map((model) => model.trim())
          .filter(Boolean),
      });
      onClose();
    } catch {
      // The shared workspace feedback displays the API error.
    }
  }

  function update<K extends keyof typeof form>(
    key: K,
    value: (typeof form)[K],
  ) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  return (
    <Modal
      title="Connect a provider"
      description="Add an OpenAI-compatible provider to your Lattice gateway."
      onClose={onClose}
    >
      <form
        className="form-stack modal-form"
        onSubmit={(event) => void submit(event)}
      >
        <label className="field">
          <span>Connection name</span>
          <input
            required
            maxLength={80}
            value={form.name}
            onChange={(event) => update("name", event.target.value)}
            placeholder="OpenRouter primary"
          />
        </label>
        <div className="form-row">
          <label className="field">
            <span>Provider ID</span>
            <input
              required
              value={form.provider}
              onChange={(event) => update("provider", event.target.value)}
              placeholder="openrouter"
            />
          </label>
          <label className="field">
            <span>Priority</span>
            <input
              type="number"
              min={0}
              max={1000}
              value={form.priority}
              onChange={(event) => update("priority", event.target.value)}
            />
          </label>
        </div>
        <label className="field">
          <span>Base URL</span>
          <input
            required
            type="url"
            value={form.baseUrl}
            onChange={(event) => update("baseUrl", event.target.value)}
            placeholder="https://openrouter.ai/api/v1"
          />
        </label>
        <label className="field">
          <span>Provider API key</span>
          <input
            required
            type="password"
            autoComplete="off"
            value={form.apiKey}
            onChange={(event) => update("apiKey", event.target.value)}
            placeholder="Paste your provider key"
          />
        </label>
        <label className="field">
          <span>
            Supported model IDs <small>Optional · comma separated</small>
          </span>
          <input
            value={form.supportedModels}
            onChange={(event) => update("supportedModels", event.target.value)}
            placeholder="openai/gpt-4o-mini, ..."
          />
        </label>
        <div className="modal-actions">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={loading}>
            {loading ? "Connecting…" : "Connect provider"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
