import Link from "next/link";
export default function NotFound() {
  return (
    <main className="gutter flex min-h-screen flex-col justify-center">
      <p className="eyebrow">404</p>
      <h1 className="display mt-4 text-[clamp(3rem,12vw,10rem)]">Route not found</h1>
      <p className="mt-6 max-w-md text-paper/70">This endpoint returned nothing. Even good APIs have bad days.</p>
      <Link href="/" className="mt-8 u-link w-fit">← Back home</Link>
    </main>
  );
}
