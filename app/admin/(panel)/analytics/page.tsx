import AnalyticsDashboard from "@/components/admin/AnalyticsDashboard";
import { hasDb } from "@/lib/db";
import { origin } from "@/lib/seo";

export default function Page() {
  return <AnalyticsDashboard hasDb={hasDb} origin={origin} />;
}
