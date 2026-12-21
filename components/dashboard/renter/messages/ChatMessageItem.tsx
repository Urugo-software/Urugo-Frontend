import React from "react";
import { ChatMessage } from "@/types/messages";

export function ChatMessageItem({ msg }: { msg: ChatMessage }) {
  const isRenter = msg.senderRole === "renter";

  return (
    <div
      className={`flex flex-col gap-1.5 ${isRenter ? "items-end" : "items-start"}`}
    >
      <div className="flex items-center gap-1.5 px-1 text-[13px] text-faint">
        <span className="font-semibold text-ink">{msg.senderName}</span>
        <span aria-hidden="true">·</span>
        <span>{msg.timestamp}</span>
      </div>
      <div
        className={`max-w-[85%] break-words rounded-xl px-4 py-3 text-sm leading-relaxed sm:max-w-[75%] ${
          isRenter
            ? "rounded-tr-sm bg-brand text-white shadow-xs"
            : "rounded-tl-sm border border-line bg-white text-ink shadow-2xs"
        }`}
      >
        {msg.text}
      </div>
    </div>
  );
}
