"use client";

import { useEffect, useRef } from "react";
import { columns, frameCount, overviewColumns, overviewRows, rows } from "../../public/procurement-sequence-v2/manifest.json";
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
const assetDirectory = "/procurement-sequence-v2";
const framesPerAtlas = columns * rows;
const atlasCount = Math.ceil(frameCount / framesPerAtlas);
const overviewIndex = -1;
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
    const chapterContainer = chaptersRef.current;
    const progressBar = progressRef.current;
    const context = canvas?.getContext("2d", { alpha: false });
    if (!section || !stage || !canvas || !chapterContainer || !progressBar || !context ||
        !window.IntersectionObserver || !window.ResizeObserver || !window.createImageBitmap) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mobile = window.matchMedia(mobileQuery);
    const chapterElements = Array.from(chapterContainer.querySelectorAll("article"));
    const atlases = new Map<number, ImageBitmap>();
    const failed = new Set<number>();
    const requests = new Map<number, AbortController>();
    let nearby = false;
    let active = false;
    let animation = 0;
    let targetFrame = 0;
    let displayedProgress: number | undefined;
    let previousTick = 0;
    let paintedFrame = -1;
    let paintedAtlas: ImageBitmap | undefined;
    let previousProgress = -1;
    let direction = 1;

    function schedule() {
      if (nearby && !reducedMotion.matches && !animation) {
        animation = window.requestAnimationFrame(update);
      }
    }

    async function loadAtlas(index: number) {
      const controller = new AbortController();
      requests.set(index, controller);
      const timeout = window.setTimeout(() => controller.abort(), 10000);
      try {
        const variant = mobile.matches ? "mobile" : "desktop";
        const file = String(index).padStart(2, "0");
        const path = index === overviewIndex ? "overview.webp" : `${variant}/atlas-${file}.webp`;
        const response = await fetch(`${assetDirectory}/${path}`, {
          signal: controller.signal,
          cache: "force-cache",
        });
        if (!response.ok) throw new Error("Frame atlas unavailable");
        const bitmap = await createImageBitmap(await response.blob());
        if (requests.get(index) !== controller || controller.signal.aborted) {
          bitmap.close();
          if (requests.get(index) === controller) failed.add(index);
          return;
        }
        atlases.set(index, bitmap);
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

    function draw(frame: number, width: number, height: number) {
      const detail = atlases.get(Math.floor(frame / framesPerAtlas));
      const atlas = detail ?? atlases.get(overviewIndex);
      if (!atlas) return;
      if (frame === paintedFrame && atlas === paintedAtlas &&
          canvas!.width === width && canvas!.height === height) return;
      if (canvas!.width !== width) canvas!.width = width;
      if (canvas!.height !== height) canvas!.height = height;
      const gridColumns = detail ? columns : overviewColumns;
      const gridRows = detail ? rows : overviewRows;
      const cellWidth = atlas.width / gridColumns;
      const cellHeight = atlas.height / gridRows;
      const cell = detail ? frame % framesPerAtlas : frame;
      const scale = Math.max(width / cellWidth, height / cellHeight);
      const cropWidth = width / scale;
      const cropHeight = height / scale;
      const x = (cell % gridColumns) * cellWidth + (cellWidth - cropWidth) / 2;
      const y = Math.floor(cell / gridColumns) * cellHeight + (cellHeight - cropHeight) / 2;
      context!.drawImage(atlas, x, y, cropWidth, cropHeight, 0, 0, width, height);
      paintedFrame = frame;
      paintedAtlas = atlas;
      if (!canvas!.hasAttribute("data-painted")) canvas!.dataset.painted = "";
    }

    function updateText(progress: number) {
      if (progress === previousProgress) return;
      previousProgress = progress;
      const position = progress * chapters.length;
      for (const [index, chapter] of chapterElements.entries()) {
        const fadeIn = index === 0 ? 1 : clamp((position - index + 0.22) / 0.44);
        const fadeOut = index === chapters.length - 1 ? 1 : clamp((index + 1.22 - position) / 0.44);
        const fade = Math.min(fadeIn, fadeOut);
        const opacity = String(fade * fade * (3 - 2 * fade));
        if (chapter.style.opacity !== opacity) chapter.style.opacity = opacity;
      }
      progressBar!.style.transform = `scaleX(${progress})`;
    }

    function preload(index: number) {
      // Keep the current atlas, its neighbors, and one extra atlas in the scroll direction.
      const candidates = [overviewIndex, index, index + direction, index - direction, index + 2 * direction];
      for (const [pending, controller] of requests) {
        if (!candidates.includes(pending)) {
          requests.delete(pending);
          controller.abort();
        }
      }
      for (const [loaded, bitmap] of atlases) {
        if (!candidates.includes(loaded) && bitmap !== paintedAtlas) {
          atlases.delete(loaded);
          bitmap.close();
        }
      }
      for (const candidate of candidates) {
        if (requests.size >= 2) break;
        if ((candidate === overviewIndex || (candidate >= 0 && candidate < atlasCount)) &&
            !atlases.has(candidate) && !failed.has(candidate) && !requests.has(candidate)) {
          void loadAtlas(candidate);
        }
      }
    }

    function update(now: number) {
      animation = 0;
      if (!active) {
        if (atlases.has(overviewIndex) || (failed.has(overviewIndex) && atlases.has(0))) {
          active = true;
          section!.dataset.sequenceActive = "";
          schedule();
        } else {
          if (!requests.has(overviewIndex) && !failed.has(overviewIndex)) void loadAtlas(overviewIndex);
          if (!requests.has(0) && !failed.has(0)) void loadAtlas(0);
          return;
        }
      }

      const bounds = section!.getBoundingClientRect();
      const stageWidth = stage!.clientWidth;
      const stageHeight = stage!.clientHeight;
      if (!stageWidth || !stageHeight) return;
      const density = Math.min(window.devicePixelRatio || 1, 1040 / stageWidth, 800 / stageHeight);
      const distance = Math.max(1, bounds.height - stageHeight);
      const progress = clamp(-bounds.top / distance);
      const nextTarget = Math.round(progress * (frameCount - 1));
      if (nextTarget !== targetFrame) direction = Math.sign(nextTarget - targetFrame);
      targetFrame = nextTarget;

      // Ease small wheel and touch steps without falling far behind a fast jump.
      const elapsed = previousTick ? Math.min(24, now - previousTick) : 16;
      const maximumGap = 3 / (frameCount - 1);
      const start = Math.max(progress - maximumGap, Math.min(progress + maximumGap, displayedProgress ?? progress));
      const remaining = (start - progress) * Math.exp(-elapsed / 32);
      const settling = Math.abs(remaining) > 0.15 / (frameCount - 1);
      displayedProgress = settling ? progress + remaining : progress;
      previousTick = settling ? now : 0;

      const frame = Math.round(displayedProgress * (frameCount - 1));
      const index = Math.floor(frame / framesPerAtlas);
      const visibleFrame = atlases.has(index) || atlases.has(overviewIndex) ? frame : paintedFrame < 0 ? 0 : paintedFrame;
      draw(visibleFrame, Math.round(stageWidth * density), Math.round(stageHeight * density));
      updateText(displayedProgress);
      preload(Math.floor(targetFrame / framesPerAtlas));
      if (settling) schedule();
    }

    function cancelRequests() {
      for (const controller of requests.values()) controller.abort();
      requests.clear();
    }

    function reset() {
      cancelRequests();
      for (const bitmap of atlases.values()) bitmap.close();
      atlases.clear();
      failed.clear();
      active = false;
      targetFrame = 0;
      displayedProgress = undefined;
      previousTick = 0;
      paintedFrame = -1;
      paintedAtlas = undefined;
      direction = 1;
      previousProgress = -1;
      delete section!.dataset.sequenceActive;
      delete canvas!.dataset.painted;
      for (const chapter of chapterElements) chapter.style.removeProperty("opacity");
      schedule();
    }

    const observer = new IntersectionObserver(([entry]) => {
      nearby = entry.isIntersecting;
      if (nearby) schedule();
      else {
        window.cancelAnimationFrame(animation);
        animation = 0;
        displayedProgress = undefined;
        previousTick = 0;
        cancelRequests();
      }
    }, { rootMargin: "650px 0px" });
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
            <source media={mobileQuery} srcSet={`${assetDirectory}/mobile/poster.webp`} />
            <img className={styles.poster} src={`${assetDirectory}/desktop/poster.webp`} alt="" loading="lazy" decoding="async" />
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
