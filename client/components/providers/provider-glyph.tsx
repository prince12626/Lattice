import { Network } from "lucide-react";

export function ProviderGlyph({ provider }: { provider: string }) {
  const label =
    provider === "openrouter" ? "OR" : provider.slice(0, 2).toUpperCase();
  return (
    <span className="provider-glyph" aria-label={`${provider} provider`}>
      {label || <Network size={20} />}
    </span>
  );
}
