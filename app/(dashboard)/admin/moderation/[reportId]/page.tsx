import { AdminModerationDetailView } from "@/components/dashboard/admin/moderation/AdminModerationDetailView";

export default async function AdminModerationDetailPage({
  params,
}: {
  params: Promise<{ reportId: string }>;
}) {
  const { reportId } = await params;
  return <AdminModerationDetailView reportId={decodeURIComponent(reportId)} />;
}
