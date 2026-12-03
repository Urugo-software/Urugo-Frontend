import { submitViewingProposalAction, type ViewingProposalAction } from "@/api/viewing-action.api";

export function respondToViewingProposal(token: string, action: ViewingProposalAction) {
  if (!/^[A-Za-z0-9_-]{40,64}$/.test(token)) throw new Error("This viewing action link is invalid or expired.");
  return submitViewingProposalAction(token, action);
}
