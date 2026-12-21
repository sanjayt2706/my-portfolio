"use client";
import dynamic from "next/dynamic";
import LazyMount from "./LazyMount";
import type { VideoItem } from "./VideoGallery";

// three.js (~600 KB) only downloads when the tunnel is about to scroll into view.
const VideoTunnel = dynamic(() => import("./VideoTunnel"), { ssr: false });

/** Same props as VideoTunnel. The placeholder reserves the tunnel's exact scroll height. */
export default function LazyVideoTunnel({ items, perItemVh = 70, label }: { items: VideoItem[]; perItemVh?: number; label?: string }) {
  const height = `${Math.max(3, items.length) * perItemVh + 100}vh`; // keep in sync with VideoTunnel's root
  return (
    <LazyMount margin="1200px" style={{ height }} className="bg-ink">
      <VideoTunnel items={items} perItemVh={perItemVh} label={label} />
    </LazyMount>
  );
}
