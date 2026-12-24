import { DirectMessagesWorkspace } from "@/components/dashboard/messages/DirectMessagesWorkspace";

export default function LandlordMessagesPage() {
  return (
    <main className="flex h-full min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-white">
      <DirectMessagesWorkspace />
    </main>
  );
}
