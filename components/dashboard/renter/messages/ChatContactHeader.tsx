import { Phone } from "lucide-react";
import type { ConversationContact } from "@/types/messages";
import { getInitials } from "@/utils/renter-helpers";

export function ChatContactHeader({
  contact,
}: {
  contact: ConversationContact;
}) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-line bg-white px-4 py-3.5 shadow-2xs sm:px-6 sm:py-4">
      <div className="flex min-w-0 items-center gap-3.5">
        <div className="relative shrink-0">
          <div className="grid size-11 place-items-center rounded-full bg-brand/10 text-sm font-bold text-brand">
            {getInitials(contact.name)}
          </div>
          {contact.online && (
            <span className="absolute right-0 bottom-0 size-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />
          )}
        </div>
        <div className="min-w-0 space-y-0.5">
          <h3 className="truncate text-sm font-bold text-ink sm:text-base">
            {contact.name}
          </h3>
          <p className="truncate text-sm text-body">
            {contact.property} &middot; {contact.unit}
          </p>
        </div>
      </div>

      <a
        href={`tel:${contact.phone}`}
        className="flex h-10 shrink-0 items-center gap-2 border border-line bg-white px-3 text-[13px] font-semibold text-ink transition-colors hover:border-ink/30 hover:bg-surface sm:px-4"
      >
        <Phone aria-hidden="true" className="size-4 text-brand" />
        <span className="max-sm:hidden">{contact.phone}</span>
      </a>
    </div>
  );
}
