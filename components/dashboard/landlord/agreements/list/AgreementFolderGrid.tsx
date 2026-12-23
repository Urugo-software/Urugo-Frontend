"use client";

import { useMemo, useState } from "react";
import type { Agreement } from "@/types/agreement.types";
import { AgreementFolderCard } from "./AgreementFolderCard";

interface AgreementFolderGridProps {
  agreements: Agreement[];
  tabKey?: string;
}

export function AgreementFolderGrid({
  agreements,
  tabKey = "all",
}: AgreementFolderGridProps) {
  const [orderByTab, setOrderByTab] = useState<Record<string, string[]>>({});
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);

  const orderedAgreements = useMemo(() => {
    const saved = orderByTab[tabKey];
    if (!saved || saved.length === 0) return agreements;
    const rank = new Map(saved.map((id, idx) => [id, idx]));
    return [...agreements].sort((a, b) => {
      const ra = rank.get(a.id) ?? Number.MAX_SAFE_INTEGER;
      const rb = rank.get(b.id) ?? Number.MAX_SAFE_INTEGER;
      return ra - rb;
    });
  }, [agreements, orderByTab, tabKey]);

  const handleDrop = (targetId: string) => {
    if (!draggedId || draggedId === targetId) {
      setDraggedId(null);
      setDragOverId(null);
      return;
    }
    const ids = orderedAgreements.map((a) => a.id);
    const fromIdx = ids.indexOf(draggedId);
    const toIdx = ids.indexOf(targetId);
    if (fromIdx === -1 || toIdx === -1) {
      setDraggedId(null);
      setDragOverId(null);
      return;
    }
    const next = [...ids];
    const [moved] = next.splice(fromIdx, 1);
    next.splice(toIdx, 0, moved);
    setOrderByTab((prev) => ({ ...prev, [tabKey]: next }));
    setDraggedId(null);
    setDragOverId(null);
  };

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {orderedAgreements.map((agreement) => (
        <AgreementFolderCard
          key={agreement.id}
          agreement={agreement}
          isDragging={draggedId === agreement.id}
          isDragOver={dragOverId === agreement.id && draggedId !== agreement.id}
          onDragStart={setDraggedId}
          onDragOver={(_e, id) => setDragOverId(id)}
          onDrop={handleDrop}
          onDragEnd={() => {
            setDraggedId(null);
            setDragOverId(null);
          }}
        />
      ))}
    </div>
  );
}
