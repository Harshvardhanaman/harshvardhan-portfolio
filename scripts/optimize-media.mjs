import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const VALID_CATEGORIES = new Set(["portraits", "campus", "travel", "projects"]);
const IMAGE_EXTS = new Set([".jpg", ".jpeg", ".png", ".webp", ".avif"]);
const VIDEO_EXTS = new Set([".mp4", ".mov", ".webm", ".mkv"]);

async function run() {
  const inputDir = process.argv[2];
  const category = (process.argv[3] || "campus").toLowerCase();

  if (!inputDir) {
    console.error("Usage: node scripts/optimize-media.mjs <source-folder> <portraits|campus|travel|projects>");
    process.exit(1);
  }

  if (!VALID_CATEGORIES.has(category)) {
    console.error(`Invalid category "${category}". Use: portraits, campus, travel, or projects.`);
    process.exit(1);
  }

  const resolvedInput = path.resolve(inputDir);
  const outDir = path.resolve("optimized-media", category);
  const thumbsDir = path.join(outDir, "thumbs");
  await fs.mkdir(outDir, { recursive: true });
  if (category !== "portraits") {
    await fs.mkdir(thumbsDir, { recursive: true });
  }

  const entries = await fs.readdir(resolvedInput, { withFileTypes: true });
  let processed = 0;
  let totalIn = 0;
  let totalOut = 0;

  for (const entry of entries) {
    if (!entry.isFile()) continue;
    const ext = path.extname(entry.name).toLowerCase();
    const fullPath = path.join(resolvedInput, entry.name);

    if (VIDEO_EXTS.has(ext)) {
      console.log(
        `[VIDEO SKIP] ${entry.name} -> Compress with ffmpeg:\n` +
          `  ffmpeg -i "${fullPath}" -t 7 -an -vf "scale='min(1280,iw)':-2" -c:v libx264 -crf 26 -movflags +faststart "optimized-media/broll/${path.basename(entry.name, ext)}.mp4"`
      );
      continue;
    }

    if (!IMAGE_EXTS.has(ext)) continue;

    const baseSlug = path
      .basename(entry.name, ext)
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/^-+|-+$/g, "") || `frame-${processed + 1}`;

    const stat = await fs.stat(fullPath);
    const outPath = path.join(outDir, `${baseSlug}.webp`);

    // Keep transparent alpha channel & sharp hair edges for cutout portraits.
    if (category === "portraits") {
      await sharp(fullPath)
        .rotate()
        .resize({ width: 1400, withoutEnlargement: true })
        .webp({ quality: 92, alphaQuality: 100 })
        .toFile(outPath);
    } else {
      await sharp(fullPath)
        .rotate()
        .resize({ width: 2000, withoutEnlargement: true })
        .webp({ quality: 82 })
        .toFile(outPath);

      await sharp(fullPath)
        .rotate()
        .resize({ width: 800, withoutEnlargement: true })
        .webp({ quality: 76 })
        .toFile(path.join(thumbsDir, `${baseSlug}-thumb.webp`));
    }

    const outStat = await fs.stat(outPath);
    totalIn += stat.size;
    totalOut += outStat.size;
    processed += 1;

    console.log(
      `[OK] ${entry.name} -> ${baseSlug}.webp (${(stat.size / 1024).toFixed(0)} KB -> ${(outStat.size / 1024).toFixed(0)} KB)`
    );
  }

  console.log(
    `\nDone: ${processed} images optimized in ${outDir} ` +
      `(${(totalIn / (1024 * 1024)).toFixed(2)} MB -> ${(totalOut / (1024 * 1024)).toFixed(2)} MB)`
  );
}

run().catch((err) => {
  console.error("Optimization failed:", err);
  process.exit(1);
});
