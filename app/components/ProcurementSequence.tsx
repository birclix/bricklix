"use client";

import { useEffect, useRef } from "react";
import { frameCount } from "../../public/procurement-sequence/manifest.json";
import styles from "./ProcurementSequence.module.css";

const chapters = [
  {
    title: "Your commercial and industrial supply partner",
    body: "Bricklix helps manufacturers, institutions and commercial buyers source industrial machinery and technical equipment.",
  },
  {
    title: "Evaluation starts with your specification",
    body: "We assess the application, workflow, output and budget to shortlist equipment that fits the job.",
  },
  {
    title: "Precision equipment, sourced for the job",
    body: "From CNC and metrology to additive manufacturing and auxiliary equipment, we source systems for the work you need to do.",
  },
  {
    title: "Support through installation and training",
    body: "We help coordinate installation, commissioning and operator training so your team is ready to put the equipment to work.",
  },
];

const mobileQuery = "(max-width: 767px)";
const clamp = (value: number) => Math.max(0, Math.min(1, value));

export default function ProcurementSequence() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chaptersRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    const chapterElements = chaptersRef.current?.children;
    const progressBar = progressRef.current;
    const context = canvas?.getContext("2d", { alpha: false });
    if (!section || !stage || !canvas || !chapterElements || !progressBar || !context ||
        !window.IntersectionObserver || !window.ResizeObserver || !window.createImageBitmap) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mobile = window.matchMedia(mobileQuery);
    const cache = new Map<number, ImageBitmap>();
    const failed = new Set<number>();
    const requests = new Map<number, AbortController>();
    let nearby = false;
    let active = false;
    let animation = 0;
    let target = 0;
    let direction = 1;
    let painted: ImageBitmap | undefined;

    function schedule() {
      if (nearby && !reducedMotion.matches && !animation) {
        animation = window.requestAnimationFrame(update);
      }
    }

    async function load(index: number) {
      const controller = new AbortController();
      requests.set(index, controller);
      const timeout = window.setTimeout(() => controller.abort(), 10000);
      try {
        const variant = mobile.matches ? "mobile" : "desktop";
        const file = String(index).padStart(3, "0");
        const response = await fetch(`/procurement-sequence/${variant}/${file}.webp`, {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error("Frame unavailable");
        const bitmap = await createImageBitmap(await response.blob());
        if (requests.get(index) !== controller || controller.signal.aborted) {
          bitmap.close();
          if (requests.get(index) === controller) failed.add(index);
          return;
        }
        cache.set(index, bitmap);
        if (!active) {
          active = true;
          section!.dataset.sequenceActive = "";
        }
      } catch {
        if (requests.get(index) === controller) failed.add(index);
      } finally {
        window.clearTimeout(timeout);
        if (requests.get(index) === controller) {
          requests.delete(index);
          schedule();
        }
      }
    }

    function draw() {
      const closest = [...cache].sort(([a], [b]) => Math.abs(a - target) - Math.abs(b - target))[0]?.[1];
      if (!closest) return;
      const density = Math.min(window.devicePixelRatio || 1, 1.5);
      const width = Math.round(stage!.clientWidth * density);
      const height = Math.round(stage!.clientHeight * density);
      if (!width || !height) return;
      if (closest === painted && canvas!.width === width && canvas!.height === height) return;
      if (canvas!.width !== width) canvas!.width = width;
      if (canvas!.height !== height) canvas!.height = height;
      const scale = Math.max(width / closest.width, height / closest.height);
      const cropWidth = width / scale;
      const cropHeight = height / scale;
      context!.drawImage(closest, (closest.width - cropWidth) / 2, (closest.height - cropHeight) / 2,
        cropWidth, cropHeight, 0, 0, width, height);
      painted = closest;
      canvas!.dataset.painted = "";
    }

    function update() {
      animation = 0;
      if (!active) {
        if (!failed.has(0) && !requests.has(0)) void load(0);
        return;
      }

      const bounds = section!.getBoundingClientRect();
      const distance = Math.max(1, bounds.height - stage!.offsetHeight);
      const progress = clamp(-bounds.top / distance);
      const index = Math.round(progress * (frameCount - 1));
      if (index !== target) direction = Math.sign(index - target);
      target = index;

      const position = progress * chapters.length;
      for (const [index, chapter] of Array.from(chapterElements!).entries()) {
        const fadeIn = index === 0 ? 1 : clamp((position - index + 0.22) / 0.44);
        const fadeOut = index === chapters.length - 1 ? 1 : clamp((index + 1.22 - position) / 0.44);
        (chapter as HTMLElement).style.opacity = String(Math.min(fadeIn, fadeOut));
      }
      progressBar!.style.transform = `scaleX(${progress})`;
      draw();

      for (const [index, bitmap] of cache) {
        if (Math.abs(index - target) > 8) {
          cache.delete(index);
          bitmap.close();
        }
      }

      const candidates = [target];
      for (let offset = 1; offset <= 6; offset++) {
        candidates.push(target + offset * direction, target - offset * direction);
      }
      for (const candidate of candidates) {
        if (requests.size >= 3) break;
        if (candidate >= 0 && candidate < frameCount &&
            !cache.has(candidate) && !failed.has(candidate) && !requests.has(candidate)) {
          void load(candidate);
        }
      }
    }

    function cancelRequests() {
      for (const controller of requests.values()) controller.abort();
      requests.clear();
    }

    function reset() {
      cancelRequests();
      for (const bitmap of cache.values()) bitmap.close();
      cache.clear();
      failed.clear();
      painted = undefined;
      active = false;
      target = 0;
      direction = 1;
      delete section!.dataset.sequenceActive;
      delete canvas!.dataset.painted;
      for (const chapter of Array.from(chapterElements!)) {
        (chapter as HTMLElement).style.removeProperty("opacity");
      }
      schedule();
    }

    const observer = new IntersectionObserver(([entry]) => {
      nearby = entry.isIntersecting;
      if (nearby) schedule();
      else {
        window.cancelAnimationFrame(animation);
        animation = 0;
        cancelRequests();
      }
    }, { rootMargin: "300px 0px" });
    observer.observe(section);
    const resize = new ResizeObserver(schedule);
    resize.observe(stage);
    window.addEventListener("scroll", schedule, { passive: true });
    reducedMotion.addEventListener("change", reset);
    mobile.addEventListener("change", reset);

    return () => {
      observer.disconnect();
      resize.disconnect();
      window.removeEventListener("scroll", schedule);
      reducedMotion.removeEventListener("change", reset);
      mobile.removeEventListener("change", reset);
      nearby = false;
      window.cancelAnimationFrame(animation);
      reset();
    };
  }, []);

  return (
    <section className={styles.section} ref={sectionRef} aria-labelledby="procurement-sequence-title">
      <div className={styles.stage} ref={stageRef}>
        <div className={styles.image} aria-hidden="true">
          <picture>
            <source media={mobileQuery} srcSet="/procurement-sequence/mobile/000.webp" />
            <img className={styles.poster} src="/procurement-sequence/desktop/000.webp" alt="" loading="lazy" decoding="async" />
          </picture>
          <canvas className={styles.canvas} ref={canvasRef} />
        </div>
        <div className={styles.content}>
          <h2 className={styles.heading} id="procurement-sequence-title">Industrial procurement</h2>
          <div className={styles.chapters} ref={chaptersRef}>
            {chapters.map(({ title, body }) => (
              <article className={styles.chapter} key={title}>
                <h3>{title}</h3>
                <p>{body}</p>
              </article>
            ))}
          </div>
          <div className={styles.track} aria-hidden="true"><span ref={progressRef} /></div>
        </div>
      </div>
    </section>
  );
}
