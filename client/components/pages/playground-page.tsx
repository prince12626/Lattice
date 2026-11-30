"use client";

import {
  ArrowUp,
  Check,
  ChevronDown,
  KeyRound,
  MessageSquareText,
  RotateCcw,
} from "lucide-react";
import { useState, type FormEvent } from "react";
import type { ChatMessage } from "@/lib/types";
import { usePortal } from "@/components/portal-provider";
import { Button } from "@/components/ui/button";

export function PlaygroundPage({
  models,
  providerCount,
  onManageKeys,
}: {
  models: string[];
  providerCount: number;
  onManageKeys: () => void;
}) {
  const { user, gatewayToken, sendMessage, setError, clearFeedback } =
    usePortal();
  const [model, setModel] = useState("");
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [sending, setSending] = useState(false);
  const [usedProvider, setUsedProvider] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const prompt = input.trim();
    const selectedModel = model.trim() || models[0] || "";
    if (!gatewayToken?.value) {
      setError("Create a gateway key in this session to use the playground.");
      onManageKeys();
      return;
    }
    if (!prompt || !selectedModel) {
      setError("Enter a model ID and a message.");
      return;
    }
    const pending = [...messages, { role: "user" as const, content: prompt }];
    setMessages(pending);
    setInput("");
    setModel(selectedModel);
    setSending(true);
    clearFeedback();
    try {
      const result = await sendMessage(selectedModel, pending);
      setMessages([...pending, { role: "assistant", content: result.answer }]);
      setUsedProvider(`Routed through ${result.provider}`);
    } catch (cause) {
      setMessages(messages);
      setError(cause instanceof Error ? cause.message : "Chat request failed");
    } finally {
      setSending(false);
    }
  }

  function clearChat() {
    setMessages([]);
    setUsedProvider("");
    clearFeedback();
  }

  return (
    <>
      <section className="page-heading">
        <div>
          <p className="eyebrow">TEST YOUR SETUP</p>
          <h1>Playground</h1>
          <p>
            Try a model through your gateway before connecting your application.
          </p>
        </div>
        <span className="endpoint-badge">
          <i />
          {providerCount} {providerCount === 1 ? "provider" : "providers"} ready
        </span>
      </section>
      <section className="playground surface-card">
        <div className="playground-top">
          <div>
            <span className="section-tag">CHAT COMPLETIONS</span>
            <h2>Conversation</h2>
          </div>
          <Button variant="ghost" onClick={clearChat}>
            <RotateCcw size={17} /> Clear conversation
          </Button>
        </div>
        {!gatewayToken && (
          <div className="playground-key-hint">
            <KeyRound size={18} />
            Create a gateway key in this session to send a request.
            <button onClick={onManageKeys}>
              Manage keys <ChevronDown size={16} />
            </button>
          </div>
        )}
        <div
          className={`chat-area ${messages.length ? "chat-area-filled" : ""}`}
        >
          {messages.length === 0 ? (
            <div className="chat-empty">
              <span className="chat-empty-icon">
                <MessageSquareText size={26} />
              </span>
              <h3>What would you like to explore?</h3>
              <p>
                Your messages are routed through the providers connected to your
                gateway.
              </p>
              <div className="prompt-suggestions">
                <button onClick={() => setInput("What can you help me with?")}>
                  What can you help me with?
                </button>
                <button
                  onClick={() => setInput("Explain how LLM failover works.")}
                >
                  Explain LLM failover
                </button>
                <button
                  onClick={() =>
                    setInput(
                      "What should I consider when choosing a language model?",
                    )
                  }
                >
                  Choosing a model
                </button>
              </div>
            </div>
          ) : (
            <div className="chat-transcript">
              {messages.map((message, index) => (
                <div
                  className={`chat-message ${message.role}`}
                  key={`${message.role}-${index}`}
                >
                  <span className="message-avatar">
                    {message.role === "assistant" ? (
                      <MessageSquareText size={17} />
                    ) : (
                      user?.name.slice(0, 1).toUpperCase()
                    )}
                  </span>
                  <div className="message-content">
                    <strong>
                      {message.role === "assistant" ? "Lattice" : "You"}
                    </strong>
                    <p>{message.content}</p>
                  </div>
                </div>
              ))}
              {sending && (
                <div className="chat-message assistant">
                  <span className="message-avatar">
                    <MessageSquareText size={17} />
                  </span>
                  <div className="message-content">
                    <strong>Lattice</strong>
                    <p className="typing-indicator">
                      <i />
                      <i />
                      <i />
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
        <form
          className="chat-composer"
          onSubmit={(event) => void submit(event)}
        >
          <label className="model-select-label" htmlFor="chat-model">
            MODEL
          </label>
          <div className="model-select-wrap">
            <input
              id="chat-model"
              list="model-options"
              value={model}
              onChange={(event) => setModel(event.target.value)}
              placeholder={models[0] ?? "e.g. openai/gpt-4o-mini"}
            />
            <ChevronDown size={17} />
            <datalist id="model-options">
              {models.map((item) => (
                <option value={item} key={item} />
              ))}
            </datalist>
          </div>
          <div className="composer-input">
            <textarea
              rows={2}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Write a message..."
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  event.currentTarget.form?.requestSubmit();
                }
              }}
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              aria-label="Send message"
            >
              {sending ? (
                <span className="spinner-small" />
              ) : (
                <ArrowUp size={20} />
              )}
            </button>
          </div>
          <div className="composer-footer">
            <span>Enter to send · Shift + Enter for a new line</span>
            {usedProvider && (
              <span className="routed-label">
                <Check size={15} />
                {usedProvider}
              </span>
            )}
          </div>
        </form>
      </section>
    </>
  );
}
