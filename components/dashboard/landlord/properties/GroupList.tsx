import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import type { LandlordPropertyItem, PropertyGroup } from "@/types/landlord";
import { cardLayout, type ViewMode } from "@/utils/portfolio-layout";
import { GroupCard, type GroupAction } from "./GroupCard";

export function GroupList({
  groups,
  byGroup,
  mode,
  onAction,
  renderMembershipActions,
  orderedGroups,
  moving,
  onMove,
}: {
  groups: PropertyGroup[];
  byGroup: Map<string, LandlordPropertyItem[]>;
  mode: ViewMode;
  onAction: (group: PropertyGroup, action: GroupAction) => void;
  renderMembershipActions: (group: PropertyGroup, memberCount: number) => ReactNode;
  orderedGroups: PropertyGroup[];
  moving: boolean;
  onMove: (group: PropertyGroup, offset: -1 | 1) => void;
}) {
  const t = useTranslations("landlord.properties.groups");

  return (
    <ol className={cardLayout(mode)} aria-label={t("groupOrderAria")}>
      {groups.map((group) => {
        const members = byGroup.get(group.id) ?? [];
        const position = orderedGroups.findIndex((item) => item.id === group.id);
        return (
          <li key={group.id} className="min-w-0">
            <GroupCard
              group={group}
              members={members}
              mode={mode}
              membershipActions={renderMembershipActions(group, members.length)}
              onAction={(action) => onAction(group, action)}
              canMoveUp={position > 0}
              canMoveDown={position >= 0 && position < orderedGroups.length - 1}
              moving={moving}
              onMove={(offset) => onMove(group, offset)}
            />
          </li>
        );
      })}
    </ol>
  );
}
