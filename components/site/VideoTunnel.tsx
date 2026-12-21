"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import * as THREE from "three";
import VideoGallery, { Lightbox, type VideoItem } from "./VideoGallery";
import { imgSrc } from "@/lib/media";

/**
 * josesentis.com-style tunnel: you stand inside a cylinder lined with your edits.
 * Page scroll (section is pinned) rotates the cylinder; hover shows [PLAY], click opens with sound.
 */
export default function VideoTunnel({ items, perItemVh = 70, label = "Video editing" }: { items: VideoItem[]; perItemVh?: number; label?: string }) {
  const section = useRef<HTMLDivElement>(null);
  const mount = useRef<HTMLDivElement>(null);
  const tag = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState<number | null>(null);
  const [fallback, setFallback] = useState(false);
  const N = items.length;

  useEffect(() => {
    const el = mount.current, sec = section.current;
    if (fallback || !el || !sec || !N) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mobile = window.matchMedia("(max-width: 767px)").matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch {
      setFallback(true);
      return;
    }
    const showGallery = () => setFallback(true);
    renderer.domElement.addEventListener("webglcontextlost", showGallery);
    renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1 : 1.25));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(mobile ? 96 : 78, 1, 0.1, 100);
    const group = new THREE.Group();
    scene.add(group);

    // ring geometry: at least 8 slots so the tunnel always closes; items repeat around it
    const slots = Math.max(6, N);
    const H = 3.2, W = H * 1.6;
    const step = (Math.PI * 2) / slots;
    const R = (W * 1.05) / step;
    camera.position.set(0, 0, -R * 0.32); // step toward the front wall: bigger panels, stronger hourglass bend
    camera.lookAt(0, 0, -R);
    const arc = W / R;

    const videos: HTMLVideoElement[] = items.map((it) => {
      const v = document.createElement("video");
      v.addEventListener("error", showGallery);
      v.crossOrigin = "anonymous"; v.muted = true; v.loop = true; v.playsInline = true; v.preload = "metadata"; v.src = it.preview || it.src; // CORS mode before src: R2 is cross-origin
      if (it.poster) v.poster = imgSrc(it.poster);
      return v;
    });
    const textures = videos.map((v) => {
      const t = new THREE.VideoTexture(v);
      t.colorSpace = THREE.SRGBColorSpace; t.minFilter = THREE.LinearFilter;
      const fit = () => {
        const av = (v.videoWidth || 16) / (v.videoHeight || 9), ap = W / H;
        let rx = 1, ry = 1;
        if (av > ap) rx = ap / av; else ry = av / ap;
        t.repeat.set(-rx, ry); t.offset.set((1 + rx) / 2, (1 - ry) / 2); // mirrored for inside view + cover-fit
      };
      fit(); v.addEventListener("loadedmetadata", fit);
      return t;
    });

    const meshes: THREE.Mesh[] = [];
    for (let s = 0; s < slots; s++) {
      const k = s % N;
      const center = Math.PI - s * step;
      const geo = new THREE.CylinderGeometry(R, R, H, 48, 1, true, center - arc / 2, arc);
      const mat = new THREE.MeshBasicMaterial({ map: textures[k], side: THREE.BackSide, toneMapped: false });
      const m = new THREE.Mesh(geo, mat);
      m.userData = { k, center };
      group.add(m); meshes.push(m);
    }

    const resize = () => {
      const w = el.clientWidth, h = el.clientHeight;
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = "100%"; renderer.domElement.style.height = "100%";
      camera.aspect = w / h; camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize); ro.observe(el);

    let visible = false;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (!visible) videos.forEach((v) => v.pause()); }, { rootMargin: "100px" });
    io.observe(sec);

    // scroll progress through the pinned section → rotation
    let target = 0, cur = 0, vel = 0, lastActive = -1;
    const onScroll = () => {
      const r = sec.getBoundingClientRect();
      const total = r.height - innerHeight;
      const p = Math.min(1, Math.max(0, -r.top / Math.max(1, total)));
      target = p * (N - 1) * step;
    };
    onScroll(); addEventListener("scroll", onScroll, { passive: true });

    // hover + click via raycast
    const ray = new THREE.Raycaster(); const ndc = new THREE.Vector2(); let hover = -1;
    const pick = (cx: number, cy: number) => {
      const b = renderer.domElement.getBoundingClientRect();
      ndc.set(((cx - b.left) / b.width) * 2 - 1, -((cy - b.top) / b.height) * 2 + 1);
      ray.setFromCamera(ndc, camera);
      const hit = ray.intersectObjects(meshes)[0];
      return hit ? (hit.object.userData.k as number) : -1;
    };
    const onMove = (e: PointerEvent) => {
      hover = pick(e.clientX, e.clientY);
      if (tag.current) {
        tag.current.style.opacity = hover >= 0 ? "1" : "0";
        tag.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0) translate(-50%, -50%)`;
      }
      renderer.domElement.style.cursor = hover >= 0 ? "pointer" : "default";
    };
    const onLeave = () => { hover = -1; if (tag.current) tag.current.style.opacity = "0"; };
    const onClick = (e: MouseEvent) => { const k = pick(e.clientX, e.clientY); if (k >= 0) setOpen(k); };
    renderer.domElement.addEventListener("pointermove", onMove);
    renderer.domElement.addEventListener("pointerleave", onLeave);
    renderer.domElement.addEventListener("click", onClick);

    let id = 0;
    const loop = () => {
      id = requestAnimationFrame(loop);
      if (!visible) return;
      const prev = cur;
      cur += (target - cur) * (reduce ? 1 : 0.08);
      vel += ((cur - prev) - vel) * 0.2;
      group.rotation.y = cur;
      group.rotation.z = THREE.MathUtils.clamp(vel * 2.5, -0.06, 0.06); // slight bank while moving
      camera.fov = (mobile ? 96 : 78) + Math.min(10, Math.abs(vel) * 220); // speed "stretch"
      camera.updateProjectionMatrix();

      // play only panels facing the camera
      const playing = new Set<number>();
      for (const m of meshes) {
        let a = (m.userData.center + cur - Math.PI) % (Math.PI * 2);
        if (a > Math.PI) a -= Math.PI * 2; if (a < -Math.PI) a += Math.PI * 2;
        if (Math.abs(a) < 1.35) playing.add(m.userData.k);
      }
      videos.forEach((v, k) => { if (playing.has(k)) { if (v.paused) v.play().catch(() => {}); } else if (!v.paused) v.pause(); });

      const a = Math.round(cur / step) % N;
      if (a !== lastActive) { lastActive = a; setActive(a); }
      renderer.render(scene, camera);
    };
    loop();

    (sec as any).__goto = (k: number) => {
      const r = sec.getBoundingClientRect();
      const total = r.height - innerHeight;
      const y = scrollY + r.top + (k / Math.max(1, N - 1)) * total;
      const lenis = (window as any).__lenis;
      if (lenis) lenis.scrollTo(y, { duration: 1.2 }); else scrollTo({ top: y, behavior: "smooth" });
    };

    return () => {
      cancelAnimationFrame(id); ro.disconnect(); io.disconnect(); removeEventListener("scroll", onScroll);
      videos.forEach((v) => { v.removeEventListener("error", showGallery); v.pause(); v.removeAttribute("src"); v.load(); });
      meshes.forEach((m) => { m.geometry.dispose(); (m.material as THREE.Material).dispose(); });
      textures.forEach((t) => t.dispose());
      renderer.domElement.removeEventListener("webglcontextlost", showGallery);
      renderer.dispose(); renderer.domElement.remove();
    };
  }, [items, N, fallback]);

  if (!N) return null;
  if (fallback) return <VideoGallery items={items} />;
  const order = Array.from({ length: N }, (_, i) => (active - Math.floor(N / 2) + i + N * 4) % N);

  return (
    <div ref={section} className="relative" style={{ height: `${Math.max(3, N) * perItemVh + 100}vh` }}>
      <div className="sticky top-0 h-[100svh] overflow-hidden bg-ink">
        <div ref={mount} className="absolute inset-0" aria-hidden />
        {/* lens edges: blur + fade at the sides, like a wide-angle lens */}
        <div aria-hidden className="pointer-events-none absolute inset-y-0 left-0 w-[22%] backdrop-blur-[10px] [mask-image:linear-gradient(90deg,#000,transparent)]" />
        <div aria-hidden className="pointer-events-none absolute inset-y-0 right-0 w-[22%] backdrop-blur-[10px] [mask-image:linear-gradient(270deg,#000,transparent)]" />
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_75%_65%_at_50%_50%,transparent_55%,rgba(16,17,15,.9)_100%)]" />

        <div className="pointer-events-none absolute left-[calc(var(--rail)+var(--pad))] top-28 font-mono text-[12px] uppercase leading-[1.5] tracking-[0.04em] text-paper/80">
          <p>{label}</p><p className="text-paper/50">Edits · reels · promos</p><p className="text-paper/50">Scroll to spin ↓</p>
        </div>

        <ol aria-label="Edits" className="absolute bottom-[clamp(20px,4vh,40px)] left-[calc(var(--rail)+var(--pad))] z-10 font-mono text-[12.5px] uppercase leading-[1.6] tracking-[0.02em]">
          {order.map((k) => {
            const d = Math.abs(order.indexOf(k) - Math.floor(N / 2));
            const isA = k === active;
            return (
              <motion.li key={k} layout transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }} style={{ paddingLeft: Math.max(0, 34 - d * 8) }} className="flex items-center gap-2">
                {isA && items[k].poster && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={imgSrc(items[k].poster)} alt="" className="h-[18px] w-[30px] object-cover" />
                )}
                <button onClick={() => (section.current as any)?.__goto?.(k)} onDoubleClick={() => setOpen(k)}
                  className={`text-left transition-colors ${isA ? "bg-accent px-1 text-ink" : "text-paper/70 hover:text-paper"}`}>
                  {String(k + 1).padStart(2, "0")}. {items[k].title}
                </button>
              </motion.li>
            );
          })}
        </ol>

        <button onClick={() => setOpen(active)} className="absolute right-[calc(var(--rail)+var(--pad))] top-28 z-10 bg-accent px-2 py-1 md:bottom-[clamp(20px,4vh,40px)] md:top-auto font-mono text-[12.5px] uppercase text-ink">
          [Play {String(active + 1).padStart(2, "0")} with sound]
        </button>

        <div ref={tag} aria-hidden className="pointer-events-none fixed left-0 top-0 z-[70] bg-ink px-2 py-1 font-mono text-[12px] uppercase text-paper opacity-0 transition-opacity duration-200">[Play]</div>
      </div>

      <AnimatePresence>
        {open !== null && <Lightbox items={items} index={open} onClose={() => setOpen(null)} onNav={(d) => setOpen((o) => (o === null ? o : (o + d + N) % N))} />}
      </AnimatePresence>
    </div>
  );
}
