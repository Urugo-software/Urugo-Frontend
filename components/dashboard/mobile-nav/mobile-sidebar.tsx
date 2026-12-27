"use client";

import { Fragment, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { HelpCircle, Settings, X } from "lucide-react";
import { motion } from "framer-motion";
import { useTranslations } from "next-intl";

import { useDashboardNavigation } from "@/hooks/useDashboardNavigation";
import { SidebarAccountMenu } from "../SidebarAccountMenu";
import { SidebarItem } from "../SidebarItem";

function MobileSidebar({
  setMobileSidebarOpen,
}: {
  setMobileSidebarOpen: (open: boolean) => void;
}) {
  const pathname = usePathname();
  const tNav = useTranslations("common.navigation");
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const { isAdmin, rootHref, navList, isActive } =
    useDashboardNavigation(pathname);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !accountMenuOpen && !event.defaultPrevented) {
        setMobileSidebarOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [accountMenuOpen, setMobileSidebarOpen]);

  return (
    <div
      className="fixed inset-0 z-40 md:hidden"
      role="dialog"
      aria-modal="true"
      aria-label={tNav("navigation")}
    >
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={() => setMobileSidebarOpen(false)}
        className="absolute inset-0 bg-black/40"
      />
      <motion.div
        initial={{ x: -300 }}
        animate={{ x: 0 }}
        exit={{ x: -300 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
        className="relative flex h-[100dvh] w-[82%] max-w-[320px] flex-col overflow-hidden border-r border-line bg-white shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-line px-4 py-3">
          <span className="text-sm font-bold text-ink">
            {tNav("navigation")}
          </span>
          <button
            type="button"
            aria-label={tNav("closeMobileMenu")}
            className="flex size-10 cursor-pointer items-center justify-center text-body hover:bg-surface hover:text-ink"
            onClick={() => setMobileSidebarOpen(false)}
          >
            <X aria-hidden="true" className="size-5" />
          </button>
        </div>

        <nav className="sidebar-scrollbar mt-2 flex flex-1 flex-col gap-1 overflow-y-auto px-4 pb-6">
          {navList.map((item, idx) => {
            const prevSection = idx > 0 ? navList[idx - 1]?.sectionKey : undefined;
            const showSectionHeader =
              Boolean(item.sectionKey) && item.sectionKey !== prevSection;
            return (
              <Fragment key={item.href}>
                {showSectionHeader && item.sectionKey && (
                  <div className={idx === 0 ? "px-3 pb-1 pt-1" : "px-3 pb-1 pt-4"}>
                    <span className="text-[12.5px] font-bold uppercase tracking-widest text-faint">
                      {tNav(item.sectionKey)}
                    </span>
                  </div>
                )}
                <SidebarItem
                  href={item.href}
                  icon={item.icon}
                  label={item.label}
                  badge={item.badge}
                  active={isActive(item.href)}
                  onClick={() => setMobileSidebarOpen(false)}
                />
              </Fragment>
            );
          })}

          {!isAdmin && (
            <>
              <div className="px-3 pt-4 pb-1.5">
                <span className="text-[12.5px] font-bold uppercase tracking-widest text-faint">
                  {tNav("settingsSection")}
                </span>
              </div>
              <SidebarItem
                href={`${rootHref}/settings`}
                icon={Settings}
                label={tNav("settings")}
                active={isActive(`${rootHref}/settings`)}
                onClick={() => setMobileSidebarOpen(false)}
              />
              <SidebarItem
                href={`${rootHref}/help-center`}
                icon={HelpCircle}
                label={tNav("helpCenter")}
                active={isActive(`${rootHref}/help-center`)}
                onClick={() => setMobileSidebarOpen(false)}
              />
            </>
          )}
        </nav>

        <SidebarAccountMenu
          onOpenChange={setAccountMenuOpen}
          onAfterLogout={() => setMobileSidebarOpen(false)}
          onAfterNavigate={() => setMobileSidebarOpen(false)}
        />
      </motion.div>
    </div>
  );
}

export default MobileSidebar;
