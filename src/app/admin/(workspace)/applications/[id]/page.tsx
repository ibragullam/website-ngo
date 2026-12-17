import { redirect } from "next/navigation";

export default async function AdminApplicationAliasPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  redirect(`/admin/recruitment/applications/${encodeURIComponent(id)}`);
}
