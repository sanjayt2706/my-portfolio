import { pageMeta } from "@/lib/seo";
import { getAll } from "@/lib/content";
import PhotoGrid from "@/components/site/PhotoGrid";
import { RevealLines } from "@/components/site/Reveal";
export const metadata = pageMeta("/photography", "Photography", "Browse the photography portfolio of Sanjay Kundakar (Sanjay T), developer, photographer and video editor.");
export default async function PhotoPage() {
  const photos = await getAll("photos");
  return (
    <section className="wrap pb-16 pt-[clamp(32px,5vw,72px)]">
      <h1 className="title-u mb-6"><span className="tu">Frames</span></h1>
      <p className="mb-[clamp(28px,4vw,56px)] text-paper/60">{photos.length} photographs</p>
      <PhotoGrid photos={photos as any} />
    </section>
  );
}
