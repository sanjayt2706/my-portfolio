import { notFound } from "next/navigation";
import { getDef } from "@/lib/collections";
import AdminForm from "@/components/admin/AdminForm";
export default async function Page({ params }: { params: Promise<{ collection: string; id: string }> }) {
  const { collection, id } = await params;
  if (!getDef(collection)) notFound();
  return <AdminForm collection={collection} id={id} />;
}
