import { spawnSync } from "node:child_process";
import { mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const [input, ffmpeg = "ffmpeg", publicDirectory = "procurement-sequence-v2"] = process.argv.slice(2);
if (!input) throw new Error("Usage: node scripts/generate-procurement-atlases.mjs INPUT [FFMPEG] [PUBLIC_DIRECTORY]");
const output = resolve("public", publicDirectory);
const columns = 4;
const rows = 2;
const variants = {
  desktop: {size: "800:450", crop: "crop='trunc(min(iw,ih*16/9)/2)*2':'trunc(min(ih,iw*9/16)/2)*2'"},
  mobile: {size: "384:512", crop: "crop='trunc(min(iw,ih*3/4)/2)*2':'trunc(min(ih,iw*4/3)/2)*2'"},
};

function run(args) {
  const result = spawnSync(ffmpeg, ["-hide_banner", "-loglevel", "error", "-nostdin", "-y", ...args], { stdio: "inherit" });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error("Frame atlas generation failed");
}

mkdirSync(output, { recursive: true });
if (readdirSync(output).length > 0) throw new Error("Generate into a new public directory to avoid stale cached frames.");

const log = spawnSync(ffmpeg, [
  "-hide_banner", "-nostdin", "-i", resolve(input), "-an",
  "-vf", "fps=14", "-f", "null", "-",
], { encoding: "utf8" });
if (log.error) throw log.error;
if (log.status !== 0) throw new Error("Could not count the input frames");
const frameCount = Number([...log.stderr.matchAll(/frame=\s*(\d+)/g)].at(-1)?.[1]);
if (!(frameCount >= 80 && frameCount <= 120)) throw new Error("Expected 80–120 frames at 14 fps");

const overviewColumns = 10;
const overviewRows = Math.ceil(frameCount / overviewColumns);
run(["-i", resolve(input), "-an", "-vf",
  `fps=14,scale=192:108:force_original_aspect_ratio=increase,crop=192:108,setsar=1,format=yuv420p,tile=${overviewColumns}x${overviewRows}`,
  "-frames:v", "1", "-c:v", "libwebp", "-quality", "50", "-compression_level", "4", resolve(output, "overview.webp")]);

for (const [name, {size, crop}] of Object.entries(variants)) {
  const directory = resolve(output, name);
  mkdirSync(directory);
  const filter = `${crop},scale=${size}:flags=lanczos,setsar=1,format=yuv420p`;
  const source = ["-i", resolve(input), "-an"];
  const encoder = ["-c:v", "libwebp", "-quality", "72", "-compression_level", "4"];
  run([...source, "-vf", `fps=14,${filter},tile=${columns}x${rows}`,
    ...encoder, "-start_number", "0", resolve(directory, "atlas-%02d.webp")]);
  run([...source, "-vf", filter, "-frames:v", "1", ...encoder, resolve(directory, "poster.webp")]);
}

writeFileSync(resolve(output, "manifest.json"), JSON.stringify({ frameCount, columns, rows, overviewColumns, overviewRows }) + "\n");
console.log(`Generated ${Math.ceil(frameCount / (columns * rows))} atlases per variant from ${frameCount} frames.`);
