import { pageMeta } from "@/lib/seo";
import { getAll } from "@/lib/content";
import VideoGallery from "@/components/site/VideoGallery";
export const metadata = pageMeta("/video", "Video editing", "Watch reels, app promos and video edits by Sanjay T, including his work on the DriveRisk project.");
export default async function VideoPage() {
  const all = await getAll("videos");
  return (
    <section className="x">
      <div className="wrap pb-[clamp(64px,8vw,120px)] pt-[clamp(32px,5vw,72px)]">
        <h1 className="title-u"><span className="tu">All edits</span></h1>
        <p className="mb-[clamp(28px,4vw,56px)] mt-8 max-w-xl text-[clamp(1.1rem,1.5vw,1.35rem)] text-paper/70">{all.length} videos. Previews play as you scroll or hover; click any one for full quality with sound.</p>
        <VideoGallery items={all as any} filters />
      </div>
    </section>
  );
}
