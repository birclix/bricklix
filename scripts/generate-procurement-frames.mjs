import { spawnSync } from "node:child_process";
import { mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const [input, ffmpeg = "ffmpeg"] = process.argv.slice(2);
if (!input) throw new Error("Usage: node scripts/generate-procurement-frames.mjs INPUT [FFMPEG]");
const output = resolve("public/procurement-sequence");
mkdirSync(output, { recursive: true });

const variants = {
  desktop: "scale='min(1440,iw)':-2",
  mobile: "crop='trunc(ih*3/8)*2':ih,scale='min(640,iw)':-2",
};

for (const name of Object.keys(variants)) {
  const directory = resolve(output, name);
  mkdirSync(directory, { recursive: true });
  if (readdirSync(directory).some((file) => /^\d+\.webp$/.test(file))) {
    throw new Error(`Move existing frames out of ${directory} before generating a new sequence.`);
  }
}

const counts = [];
for (const [name, filter] of Object.entries(variants)) {
  const directory = resolve(output, name);
  mkdirSync(directory, { recursive: true });
  const result = spawnSync(ffmpeg, [
    "-hide_banner", "-loglevel", "error", "-y", "-i", resolve(input),
    "-an", "-vf", `fps=14,${filter},format=yuv420p`,
    "-c:v", "libwebp", "-quality", "74", "-compression_level", "5",
    "-start_number", "0", resolve(directory, "%03d.webp"),
  ], { stdio: "inherit" });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`Frame extraction failed for ${name}`);
  counts.push(readdirSync(directory).filter((file) => /^\d+\.webp$/.test(file)).length);
}

const [frameCount, mobileCount] = counts;
if (frameCount !== mobileCount || frameCount < 80 || frameCount > 120) {
  throw new Error("Expected 80–120 matching frames. Use empty variant folders before regenerating.");
}
writeFileSync(resolve(output, "manifest.json"), JSON.stringify({ frameCount }) + "\n");
console.log(`Generated ${frameCount} frames per variant.`);
