# Portfolio analytics

## Start collecting data

The public layout sends first-party events to `POST /api/analytics`; the signed-in admin can view aggregate data at `/admin/analytics`. No additional npm packages, external tracking scripts, analytics accounts, or new database server are required.

Deploy with the existing environment variables: `MONGODB_URI`, `AUTH_SECRET`, and the existing Upstash Redis URL/token for the shared production rate limiter. Analytics requests fail closed if required infrastructure is missing. MongoDB automatically creates the `portfolio_analytics` collection and a 90-day TTL index on `createdAt` (verify the index under Atlas > Database > Collections > Indexes after deployment). The default MongoDB index creation permissions must remain enabled.

Open the website in a separate browser/private window without an admin login and without Do Not Track or Global Privacy Control. Visit a couple of pages, click a resume link and then open Admin > Analytics in your regular window. Hit Refresh. Test with a tagged URL such as `https://portfolio.sanjayt.website/?utm_source=instagram`. Country attribution is only available from Vercel's approximate country header; local testing shows Unknown.

## What the counters mean

- Unique browsers: distinct pseudonymous random browser IDs in the selected period (not unique human beings).
- Visits: distinct browser sessions. Sessions start after 30 minutes of inactivity, or when a different tagged campaign starts.
- Page views: tracked public pages, including client-side navigation.
- Sources: attribution to known UTM platforms first, then recognized referring domains. Direct / unknown includes apps and browsers that omit the referrer. Use the copyable platform links in the dashboard.
- Resume clicks: opening the configured resume link, not proof of a completed download.
- Contact clicks: contact-page links, email/telephone/WhatsApp links and copy-email buttons.
- Received enquiries: actual non-deleted enquiries in the selected date range. Separately, enquiry success events measure tracked confirmations.
- Date ranges and daily bars use Indian Standard Time (IST). Data expires after 90 days.

There are no historic traffic backfills. Counts are approximate: script blockers, denied storage, privacy choices and undetected bots can affect them. The site does not store raw IP addresses, full user-agent strings, query strings, full referrer URLs, or personal contact details in analytics. The existing rate limiter uses the request IP in its temporary counters. Visitors can opt out through the footer's Privacy & analytics page; browser privacy signals also take priority.

## Tracking links

- Instagram: `https://portfolio.sanjayt.website/?utm_source=instagram`
- LinkedIn: `https://portfolio.sanjayt.website/?utm_source=linkedin`
- GitHub: `https://portfolio.sanjayt.website/?utm_source=github`
- LeetCode: `https://portfolio.sanjayt.website/?utm_source=leetcode`
- Resume: `https://portfolio.sanjayt.website/?utm_source=resume`

## External analytics and search visibility

Google Search Console is complementary: add the deployed domain/property, verify ownership (DNS TXT or URL-prefix verification), then submit `https://portfolio.sanjayt.website/sitemap.xml` and request inspection of the homepage. It provides Google Search queries, impressions, clicks, and positions, which this first-party dashboard cannot observe. Reports need time and real search activity.

Vercel Web Analytics is optional if you want a second aggregate analytics dashboard. Follow its [Next.js setup](https://vercel.com/docs/analytics/quickstart), enable Analytics in the project and install/add its package. GA4 also requires a separate Google Analytics property and measurement ID, plus review of tracking consent and CSP. Neither third-party tracking script has been enabled by this patch; first-party tracking avoids adding external dependencies and duplicates.

## Validation

Run `node --experimental-strip-types --test scripts/analytics.test.mjs` on Node 22+ for attribution, path validation, device classification and basic bot-filter tests. Run `npx tsc --noEmit` and `npm run build` before deployment.
