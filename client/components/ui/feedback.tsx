"use client";

import { AlertCircle, CheckCircle2, X } from "lucide-react";
import { usePortal } from "@/components/portal-provider";

export function Feedback() {
  const { error, notice, clearFeedback } = usePortal();
  const message = error || notice;
  if (!message) return null;

  return (
    <div
      className={`feedback ${error ? "feedback-error" : "feedback-success"}`}
      role={error ? "alert" : "status"}
    >
      {error ? <AlertCircle size={19} /> : <CheckCircle2 size={19} />}
      <span>{message}</span>
      <button onClick={clearFeedback} aria-label="Dismiss notification">
        <X size={18} />
      </button>
    </div>
  );
}
