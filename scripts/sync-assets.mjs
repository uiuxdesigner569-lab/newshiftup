/**
 * Points every `*.asset.json` sidecar at the matching file under `public/media`.
 *
 * Run after adding, replacing or removing anything in `public/media`:
 *
 *     node scripts/sync-assets.mjs
 *
 * For each sidecar it rewrites `url` to the local path plus a content hash, so
 * a replaced file can never be served from a stale browser cache, and refreshes
 * `size` from the real bytes. A sidecar with no file on disk gets `url: ""` and
 * `missing: true` — components read that and render a fallback instead of
 * requesting a URL that would 404.
 */
import { createHash } from "node:crypto";
import { existsSync, globSync, readFileSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");

/** Sidecars whose local file is named differently from the sidecar itself. */
const RENAMED = { "hero-video.mp4": "hero-desktop.mp4" };

let synced = 0;
const missing = [];

for (const sidecar of globSync("src/assets/**/*.asset.json", { cwd: ROOT }).sort()) {
  const meta = JSON.parse(readFileSync(path.join(ROOT, sidecar), "utf8"));

  const relative = sidecar.replace(/^src[/\\]assets[/\\]/, "").replace(/\.asset\.json$/, "");
  const dir = path.dirname(relative) === "." ? "" : `${path.dirname(relative)}/`;
  const base = path.basename(relative);
  const publicPath = `media/${dir}${RENAMED[base] ?? base}`;
  const onDisk = path.join(ROOT, "public", publicPath);

  if (existsSync(onDisk)) {
    const bytes = readFileSync(onDisk);
    meta.url = `/${publicPath}?v=${createHash("md5").update(bytes).digest("hex").slice(0, 8)}`;
    meta.size = statSync(onDisk).size;
    delete meta.missing;
  } else {
    meta.url = "";
    meta.missing = true;
    missing.push(publicPath);
  }

  writeFileSync(path.join(ROOT, sidecar), `${JSON.stringify(meta, null, 2)}\n`);
  synced++;
}

console.log(`synced ${synced} sidecars, ${missing.length} without a file:`);
for (const m of missing) console.log(`  public/${m}`);
