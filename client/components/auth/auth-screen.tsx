"use client";

import { ArrowRight, Boxes, ShieldCheck } from "lucide-react";
import { useState, type FormEvent } from "react";
import { usePortal } from "@/components/portal-provider";
import { Button } from "@/components/ui/button";
import { Feedback } from "@/components/ui/feedback";

export function AuthScreen() {
  const { authenticate, loading, clearFeedback } = usePortal();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      await authenticate(name, email, password, mode);
    } catch {
      // The provider exposes the API error in the shared feedback component.
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-story">
        <a className="brand brand-light" href="#" aria-label="Lattice home">
          <span className="brand-mark">
            <Boxes size={21} />
          </span>
          <span>Lattice</span>
        </a>
        <div className="story-content">
          <div className="story-overline">
            <span /> MODEL INFRASTRUCTURE, SIMPLIFIED
          </div>
          <h1>
            One gateway.
            <br />
            Every model.
          </h1>
          <p>
            Bring your AI providers together behind one reliable,
            OpenAI-compatible API.
          </p>
          <div className="story-proof">
            <ShieldCheck size={19} />
            <span>
              Encrypted provider credentials
              <br />
              <strong>Built for dependable model access</strong>
            </span>
          </div>
        </div>
        <div className="story-footer">
          <span>© 2026 Lattice</span>
          <span>Open infrastructure for AI</span>
        </div>
      </section>

      <section className="auth-main">
        <div className="auth-mobile-brand brand">
          <span className="brand-mark">
            <Boxes size={20} />
          </span>
          <span>Lattice</span>
        </div>
        <div className="auth-form-wrap">
          <div className="auth-heading">
            <p className="eyebrow">YOUR AI WORKSPACE</p>
            <h2>
              {mode === "signin" ? "Welcome back" : "Create your account"}
            </h2>
            <p>
              {mode === "signin"
                ? "Sign in to manage your gateway."
                : "Start building with your own LLM gateway."}
            </p>
          </div>
          <Feedback />
          <form className="form-stack" onSubmit={(event) => void submit(event)}>
            {mode === "signup" && (
              <label className="field">
                <span>Full name</span>
                <input
                  required
                  autoComplete="name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Alex Morgan"
                />
              </label>
            )}
            <label className="field">
              <span>Email address</span>
              <input
                required
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@company.com"
              />
            </label>
            <label className="field">
              <span>Password</span>
              <input
                required
                type="password"
                minLength={8}
                autoComplete={
                  mode === "signin" ? "current-password" : "new-password"
                }
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="At least 8 characters"
              />
            </label>
            <Button type="submit" disabled={loading} className="button-wide">
              {loading
                ? "Please wait…"
                : mode === "signin"
                  ? "Sign in"
                  : "Create account"}
              {!loading && <ArrowRight size={18} />}
            </Button>
          </form>
          <p className="auth-switch">
            {mode === "signin" ? "New to Lattice?" : "Already have an account?"}{" "}
            <button
              onClick={() => {
                clearFeedback();
                setMode(mode === "signin" ? "signup" : "signin");
              }}
            >
              {mode === "signin" ? "Create an account" : "Sign in"}
            </button>
          </p>
          <p className="auth-privacy">
            Your credentials are protected with encrypted sessions.
          </p>
        </div>
      </section>
    </main>
  );
}
