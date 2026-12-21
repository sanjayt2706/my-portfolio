import Dashboard from "@/components/admin/Dashboard";
import { hasDb } from "@/lib/db";
export default function Page() { return <Dashboard hasDb={hasDb} />; }
