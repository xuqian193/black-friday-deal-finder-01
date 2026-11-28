// Dealcheck hand-in program (Node 22, standard library only).
//
// The site lives in app/ as plain static files — index.html, one stylesheet,
// and small ES modules, with the deals as data in app/deals.js. Nothing it
// loads comes from the network, so it opens the same offline as online.
//
// This program hands the site in: it copies app/ and screenshots/ from
// beside this file into the output directory and writes dossier.json there,
// using the kit's vendored make.fun library (vendor/makefun-frontend.ts,
// unchanged) to build the dossier the scorer compares byte for byte.
//
// The grader runs `node /bot/main.ts` with /output writable; outside the
// grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { chmodSync, cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const repoRoot = fileURLToPath(new URL(".", import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// cpSync keeps the source's modes, and the repo is read-only in the grader
// (files 0444, directories 0555), so the copies are read-only too. The
// next run starts by clearing this directory's contents, and deleting
// files out of a read-only directory is refused (EACCES) — so hand the
// copies owner-write back. Only the modes change; the bytes are untouched.
function makeWritableTree(dir: string): void {
  chmodSync(dir, 0o755);
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      makeWritableTree(path);
    } else if (entry.isFile()) {
      chmodSync(path, 0o644);
    }
  }
}

// Clear a previous run's output without touching the output directory
// itself: in the grader /output is a volume mount the entry may not own,
// and its parent is read-only, so chmodding it or removing the mount
// point can fail (EPERM/EROFS/EBUSY) even when it is empty — which is
// exactly the run_completes failure this entry hit. Only the contents are
// ever ours: a previous run's copies, which this program created and owns,
// so they can be made writable and removed. A chmod that fails (a
// foreign-owned entry) is ignored; the remove below still runs, and an
// empty foreign-owned directory removes fine.
function clearOutputDir(dir: string): void {
  if (!existsSync(dir)) {
    mkdirSync(dir, { recursive: true });
    return;
  }
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    try {
      if (entry.isDirectory()) makeWritableTree(path);
      else if (entry.isFile()) chmodSync(path, 0o644);
    } catch {
      // Not ours to chmod (e.g. a mount we do not own); the remove below
      // still clears an empty directory.
    }
    rmSync(path, { recursive: true, force: true });
  }
}

clearOutputDir(outputDir);
mkdirSync(join(outputDir, "screenshots"), { recursive: true });

cpSync(join(repoRoot, "app"), join(outputDir, "app"), { recursive: true });
makeWritableTree(join(outputDir, "app"));
if (existsSync(join(repoRoot, "screenshots"))) {
  cpSync(join(repoRoot, "screenshots"), join(outputDir, "screenshots"), {
    recursive: true,
  });
  makeWritableTree(join(outputDir, "screenshots"));
}

// The scorer's own caps, as the kit's starter documents them: at most 4
// screenshots of 256 KiB each, app/ at most 993 files and directories and
// 16 MiB, and the dossier text at most 160 KiB.
const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(outputDir, "dossier.json"), dossier);

console.log("Dealcheck handed in: app/ + screenshots/ + dossier.json in " + outputDir);
