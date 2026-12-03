"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowDown, ArrowUp, FolderOpen, Pencil, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { DropdownMenuItem, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import type { LandlordPropertyItem, PropertyGroup } from "@/types/landlord";
import { PortfolioCard } from "./PortfolioCard";
import type { ViewMode } from "@/utils/portfolio-layout";

export type GroupAction = "rename" | "delete";

export function GroupCard({
  group,
  members,
  mode,
  membershipActions,
  onAction,
  canMoveUp,
  canMoveDown,
  moving,
  onMove,
}: {
  group: PropertyGroup;
  members: LandlordPropertyItem[];
  mode: ViewMode;
  membershipActions: ReactNode;
  onAction: (action: GroupAction) => void;
  canMoveUp: boolean;
  canMoveDown: boolean;
  moving: boolean;
  onMove: (offset: -1 | 1) => void;
}) {
  const t = useTranslations("landlord.properties.groups");
  const location = group.location ?? members[0]?.location;
  const cover = group.coverImage ?? members.find((member) => member.image)?.image;
  return (
    <PortfolioCard name={group.name} location={location} cover={cover} folder mode={mode} menuId={`group-menu-${group.id}`}
      action={
        <Link href={`/landlord/properties/groups/${encodeURIComponent(group.id)}`} className="inline-flex items-center gap-2 text-sm font-semibold text-brand hover:underline">
          <FolderOpen className="size-4" /> {t("viewGroup")}
        </Link>
      }
      menu={<>
        {membershipActions}
        <DropdownMenuItem onClick={() => onAction("rename")}><Pencil /> {t("rename")}</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem disabled={!canMoveUp || moving} onClick={() => onMove(-1)}><ArrowUp /> {t("moveUp")}</DropdownMenuItem>
        <DropdownMenuItem disabled={!canMoveDown || moving} onClick={() => onMove(1)}><ArrowDown /> {t("moveDown")}</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onClick={() => onAction("delete")}><Trash2 /> {t("deleteGroup")}</DropdownMenuItem>
      </>}
    >
      <p className="font-medium text-ink">
        {t(members.length === 1 ? "propertyCountSingle" : "propertyCountPlural", { count: members.length })}
      </p>
    </PortfolioCard>
  );
}
