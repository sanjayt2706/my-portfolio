import { notFound } from "next/navigation";
import { getDef } from "@/lib/collections";
import ListView from "@/components/admin/ListView";
import AdminForm from "@/components/admin/AdminForm";

export default async function Page({ params }: { params: Promise<{ collection: string }> }) {
  const { collection } = await params;
  const def = getDef(collection);
  if (!def) notFound();
  return def.singleton ? <AdminForm collection={collection} id="singleton" /> : <ListView collection={collection} />;
}
