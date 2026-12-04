"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { respondToViewingProposal } from "@/services/viewing-action.service";
import type { ViewingProposalAction } from "@/api/viewing-action.api";

export default function ViewingProposalResponse() {
  const params = useSearchParams();
  const token = params.get("token") ?? "";
  const rawAction = params.get("action");
  const action: ViewingProposalAction | null = rawAction === "ACCEPT_PROPOSAL" || rawAction === "DECLINE_PROPOSAL" ? rawAction : null;
  const [state, setState] = useState<{ pending: boolean; message: string; complete: boolean }>({ pending: false, message: "", complete: false });

  async function submit() {
    if (!action || state.pending || state.complete) return;
    setState({ pending: true, message: "", complete: false });
    try {
      const result = await respondToViewingProposal(token, action);
      setState({ pending: false, message: result.message, complete: true });
    } catch (error) {
      const message = error instanceof Error ? error.message : "We could not process your response. The link may have expired or already been used.";
      setState({ pending: false, message, complete: false });
    }
  }

  const title = action === "ACCEPT_PROPOSAL" ? "Accept the proposed viewing time?" : action === "DECLINE_PROPOSAL" ? "Decline the proposed viewing time?" : "Viewing response link";
  const label = action === "ACCEPT_PROPOSAL" ? "Accept proposed time" : "Decline proposed time";

  return (
    <section className="mx-auto my-16 w-full max-w-xl rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
      <p className="text-sm font-semibold uppercase tracking-wide text-brand">Urugo viewing request</p>
      <h1 className="mt-3 text-2xl font-bold text-ink">{title}</h1>
      <p className="mt-3 text-gray-600">This secure link can be used once. Confirm your choice below.</p>
      {state.message && <p role="status" className="mt-5 rounded-lg bg-gray-50 p-3 text-sm text-gray-700">{state.message}</p>}
      {!state.complete && (
        <button type="button" disabled={!action || !token || state.pending} onClick={submit} className="mt-6 rounded-lg bg-brand px-5 py-3 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60">
          {state.pending ? "Submitting…" : label}
        </button>
      )}
    </section>
  );
}
