"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { useTranslations } from "next-intl";
import { useAuthSession } from "@/hooks/query/useAuthSession";
import { hasSessionPermission } from "@/utils/admin-permissions";

export function DeveloperPermissionGate({ children }: { children: ReactNode }) {
  const t = useTranslations("admin.developerTools.guard");
  const tAuth = useTranslations("auth.session");
  const pathname = usePathname();
  const session = useAuthSession();

  const isAiRoute = pathname === "/admin/developer/ai" || pathname.startsWith("/admin/developer/ai/");
  const requiredPermission = isAiRoute ? "ai.view" : "integrations.view";

  if (session.isPending) {
    return (
      <div role="status" aria-busy="true" className="grid min-h-[30vh] place-items-center text-[13px] text-body">
        {tAuth("checking")}
      </div>
    );
  }

  if (hasSessionPermission(session.data, requiredPermission)) {
    return <>{children}</>;
  }

  return (
    <div className="flex min-h-0 flex-1 items-center justify-center bg-surface/30 p-6">
      <div className="w-full max-w-md border border-line bg-white p-6">
        <div className="flex items-start gap-3">
          <div className="flex size-9 shrink-0 items-center justify-center border border-line bg-surface text-rose-700">
            <ShieldAlert aria-hidden="true" className="size-4" />
          </div>
          <div className="min-w-0">
            <h2 className="text-sm font-bold text-ink">{t("title")}</h2>
            <p className="mt-1 text-[13px] leading-relaxed text-body">
              {isAiRoute ? t("descriptionAi") : t("description")}
            </p>
          </div>
        </div>
        <div className="mt-5 flex justify-end border-t border-line pt-4">
          <Link
            href="/admin"
            className="inline-flex h-8 items-center border border-line bg-white px-3 text-xs font-semibold text-ink hover:bg-surface"
          >
            {t("backToAdmin")}
          </Link>
        </div>
      </div>
    </div>
  );
}
