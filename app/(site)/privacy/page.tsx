import AnalyticsPreference from "@/components/site/AnalyticsPreference";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta("/privacy", "Privacy & analytics", "How anonymous portfolio traffic is measured.");

export default function Page() {
  return <section className="wrap py-20">
    <h1 className="display text-5xl">Privacy &amp; analytics</h1>
    <div className="mt-8 max-w-2xl space-y-5 text-lg">
      <p>This portfolio uses first-party traffic analytics to understand which pages and platforms bring visitors. Analytics records page paths, traffic source categories, device categories, approximate country where available and interactions with resume and contact links.</p>
      <p>A random browser identifier expires after 90 days. A visit identifier expires after 30 minutes of inactivity. These identifiers are hashed before they are stored. Analytics does not store raw IP addresses, names, emails, full external URLs or search query text. Analytics records expire after 90 days.</p>
      <p>You may disable analytics in this browser below. This stops future tracking and clears the local analytics identifiers. Contact form information is handled separately to respond to your enquiry.</p>
      <AnalyticsPreference />
    </div>
  </section>;
}
