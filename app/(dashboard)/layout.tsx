import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { PendingRegistrationBanner } from "@/components/dashboard/landlord/PendingRegistrationBanner";
import { LandlordStoreHydrator } from "@/components/dashboard/LandlordStoreHydrator";
import MobileSidebarWrapper from "@/components/dashboard/mobile-nav/mobile-sidebar-wrapper";
import { PublicAnnouncementBanner } from "@/components/shared/PublicAnnouncementBanner";
import { ReactNode } from "react";
import { AuthSessionGuard } from "@/components/auth/AuthSessionGuard";

function layout({ children }: { children: ReactNode }) {
  return (
    <AuthSessionGuard>
      <div className="flex min-h-0 h-[100dvh] w-screen flex-col overflow-hidden font-sans text-ink antialiased print:block print:h-auto print:w-auto print:overflow-visible">
        <div className="w-full shrink-0 print:hidden">
          <PublicAnnouncementBanner />
        </div>
        <div className="flex flex-1 min-h-0 w-full overflow-hidden print:block print:h-auto print:w-auto print:overflow-visible">
          <LandlordStoreHydrator />
          <div className="print:hidden">
            <DashboardSidebar />
          </div>
          <section className="relative flex flex-1 flex-col h-full min-w-0 overflow-hidden print:block print:h-auto print:overflow-visible">
            <div className="print:hidden">
              <DashboardHeader />
              <PendingRegistrationBanner />
              <MobileSidebarWrapper />
            </div>
            <div className="flex flex-1 flex-col min-h-0 overflow-hidden print:block print:h-auto print:overflow-visible">
              {children}
            </div>
          </section>
        </div>
      </div>
    </AuthSessionGuard>
  );
}
export default layout;
