import { Suspense } from "react";
import ViewingProposalResponse from "@/components/platform/viewings/ViewingProposalResponse";

export const metadata = {
  title: "Viewing request response | Urugo",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
} as const;

export default function ViewingActionPage() {
  return (
    <main className="min-h-[60vh] px-4 py-8">
      <Suspense fallback={<div className="mx-auto my-16 max-w-xl rounded-2xl border p-8">Loading secure viewing response…</div>}>
        <ViewingProposalResponse />
      </Suspense>
    </main>
  );
}
