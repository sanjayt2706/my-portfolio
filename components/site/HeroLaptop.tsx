"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

/** Real 3D aluminium laptop: spins very slowly at rest; scrolling adds extra spin + tilt. */
export default function HeroLaptop({ onReady }: { onReady: (ready: boolean) => void }) {
  const mount = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = mount.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return; // Keep the pre-rendered laptop when WebGL is unavailable.
    }
    renderer.domElement.addEventListener("webglcontextlost", () => onReady(false));
    renderer.domElement.addEventListener("webglcontextrestored", () => onReady(true));
    renderer.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 768 ? 1 : 1.5));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.95;
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
    camera.position.set(0, 0.9, 8.6);
    camera.lookAt(0, 0.4, 0);

    const alu = new THREE.MeshPhysicalMaterial({ color: 0xc9c2ca, metalness: 0.9, roughness: 0.36, clearcoat: 0.25, clearcoatRoughness: 0.5 });
    const dark = new THREE.MeshStandardMaterial({ color: 0x2a2b2e, roughness: 0.6 });
    const black = new THREE.MeshStandardMaterial({ color: 0x0d0d0f, roughness: 0.25 });
    const screenMat = new THREE.MeshStandardMaterial({ color: 0x0c0d0b, emissive: 0xc7ff3e, emissiveIntensity: 0.06, roughness: 0.2 });

    const laptop = new THREE.Group();
    const geos: THREE.BufferGeometry[] = [];
    const add = (g: THREE.BufferGeometry, m: THREE.Material, parent: THREE.Object3D, x = 0, y = 0, z = 0) => {
      geos.push(g); const mesh = new THREE.Mesh(g, m); mesh.position.set(x, y, z); parent.add(mesh); return mesh;
    };
    add(new RoundedBoxGeometry(3.0, 0.11, 2.05, 6, 0.05), alu, laptop, 0, 0.055, 0);
    add(new THREE.BoxGeometry(2.55, 0.01, 0.95), dark, laptop, 0, 0.112, -0.28);
    const keyGeo = new RoundedBoxGeometry(0.165, 0.03, 0.155, 2, 0.02);
    for (let r = 0; r < 5; r++) for (let k = 0; k < 13; k++) add(r === 0 && k === 0 ? keyGeo : keyGeo, black, laptop, -1.18 + k * 0.197, 0.12, -0.68 + r * 0.2);
    add(new RoundedBoxGeometry(1.15, 0.01, 0.62, 2, 0.03), new THREE.MeshPhysicalMaterial({ color: 0xcfcbd2, metalness: 0.7, roughness: 0.45 }), laptop, 0, 0.112, 0.58);
    const hinge = new THREE.Group(); hinge.position.set(0, 0.11, -1.02); laptop.add(hinge);
    add(new RoundedBoxGeometry(3.0, 2.0, 0.07, 6, 0.04), alu, hinge, 0, 1.0, 0);
    add(new THREE.PlaneGeometry(2.8, 1.8), screenMat, hinge, 0, 1.0, 0.037);
    hinge.rotation.x = -0.26;
    laptop.position.y = -0.4;

    const pivot = new THREE.Group(); // spins around its own centre
    laptop.position.z = 0.5;
    pivot.add(laptop);
    pivot.rotation.set(0.35, 2.45, -0.78);
    scene.add(pivot);

    scene.add(new THREE.HemisphereLight(0xffffff, 0x333344, 0.6));
    const key = new THREE.DirectionalLight(0xfff4f8, 3.2); key.position.set(-4, 7, 6); scene.add(key);
    const fill = new THREE.DirectionalLight(0xffffff, 1.4); fill.position.set(6, -2, 4); scene.add(fill);
    const rim = new THREE.DirectionalLight(0xc7ff3e, 0.45); rim.position.set(-5, 1, -3); scene.add(rim);

    const resize = () => {
      const w = el.clientWidth, h = el.clientHeight;
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = "100%"; renderer.domElement.style.height = "100%";
      camera.aspect = w / h; camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize); ro.observe(el);

    renderer.render(scene, camera);
    onReady(true);
    const start = performance.now();
    let id = 0;
    let last = start;
    let sp = Math.min(1, Math.max(0, scrollY / innerHeight));
    const loop = (t: number) => {
      id = requestAnimationFrame(loop);
      if (scrollY > innerHeight * 1.05) return;
      const target = Math.min(1, Math.max(0, scrollY / innerHeight));
      const dt = t - last;
      if (Math.abs(target - sp) < 0.0005 && dt < 32) return;
      sp += (target - sp) * (1 - Math.exp(-dt / 56));
      last = t;
      // One turn across the hero, independent of refresh rate and scroll speed.
      pivot.rotation.y = 2.45 + sp * Math.PI * 2 + (reduce ? 0 : (t - start) * 0.00032);
      pivot.rotation.x = 0.35 + Math.sin(t / 2600) * 0.06 + sp * 0.5;  // gentle float + tilts as you scroll
      pivot.rotation.z = -0.78 + Math.sin(t / 3100) * 0.05 - sp * 0.35;
      hinge.rotation.x = -0.26 - sp * 0.5;      // lid opens wider as you scroll
      renderer.render(scene, camera);
    };
    id = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(id); ro.disconnect();
      geos.forEach((g) => g.dispose()); [alu, dark, black, screenMat].forEach((m) => m.dispose());
      pmrem.dispose(); renderer.dispose(); renderer.domElement.remove();
    };
  }, [onReady]);

  return <div ref={mount} className="h-full w-full" aria-hidden />;
}
