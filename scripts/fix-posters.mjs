#!/usr/bin/env node
/**
 * fix-posters.mjs
 * ───────────────
 * One-time script to replace fabricated TMDB image URLs in movies.json
 * with correct ones fetched from the TMDB API (free tier).
 *
 * Usage:
 *   node scripts/fix-posters.mjs YOUR_TMDB_API_KEY
 *
 * What it does:
 *   1. Reads src/data/movies.json
 *   2. Deduplicates entries by ID (keeps first occurrence)
 *   3. Looks up each movie on TMDB via its IMDB ID (the tt… values)
 *   4. Replaces poster, backdrop, title, and year with TMDB data
 *   5. Writes the corrected file back
 */

import { readFileSync, writeFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const MOVIES_PATH = resolve(__dirname, "../src/data/movies.json");

const API_KEY = process.argv[2];
if (!API_KEY) {
  console.error("❌ Usage: node scripts/fix-posters.mjs YOUR_TMDB_API_KEY");
  console.error("   Get a free key at https://www.themoviedb.org/settings/api");
  process.exit(1);
}

const TMDB_FIND = (imdbId) =>
  `https://api.themoviedb.org/3/find/${imdbId}?api_key=${API_KEY}&external_source=imdb_id`;

const IMG_BASE = "https://image.tmdb.org/t/p/w500";
const BACKDROP_BASE = "https://image.tmdb.org/t/p/original";

// Rate-limit: be gentle on TMDB's free tier
const DELAY_MS = 150;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const MAX_RETRIES = 3;

async function fetchWithRetry(url, retries = MAX_RETRIES) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url);
      if (!res.ok) {
        console.warn(`  ⚠️  HTTP ${res.status} (attempt ${attempt}/${retries})`);
        if (attempt < retries) { await sleep(1000 * attempt); continue; }
        return null;
      }
      return await res.json();
    } catch (err) {
      console.warn(`  ⚠️  Network error (attempt ${attempt}/${retries}): ${err.cause?.code || err.message}`);
      if (attempt < retries) { await sleep(2000 * attempt); continue; }
      return null;
    }
  }
  return null;
}

async function fetchTmdbData(imdbId) {
  const json = await fetchWithRetry(TMDB_FIND(imdbId));
  if (!json) return null;
  const movie = json.movie_results?.[0];
  if (!movie) {
    console.warn(`  ⚠️  No TMDB match for ${imdbId}`);
    return null;
  }
  return movie;
}

async function main() {
  console.log("📖 Reading movies.json …");
  const raw = JSON.parse(readFileSync(MOVIES_PATH, "utf-8"));
  console.log(`   Found ${raw.length} entries.\n`);

  // 1 — Deduplicate by ID (keep first occurrence)
  const seen = new Set();
  const deduped = [];
  for (const m of raw) {
    if (seen.has(m.id)) {
      console.log(`🔄 Removing duplicate ID: ${m.id} ("${m.title}")`);
      continue;
    }
    seen.add(m.id);
    deduped.push(m);
  }
  console.log(`   ${raw.length - deduped.length} duplicates removed. ${deduped.length} unique movies.\n`);

  // 2 — Fetch correct data from TMDB
  let fixed = 0;
  let failed = 0;
  let unchanged = 0;

  for (let i = 0; i < deduped.length; i++) {
    const m = deduped[i];
    const progress = `[${i + 1}/${deduped.length}]`;

    try {
      const tmdb = await fetchTmdbData(m.id);
      if (!tmdb) {
        failed++;
        console.log(`${progress} ❌ ${m.title} (${m.id}) — no TMDB data, keeping original`);
        await sleep(DELAY_MS);
        continue;
      }

      const newPoster = tmdb.poster_path ? `${IMG_BASE}${tmdb.poster_path}` : m.poster;
      const newBackdrop = tmdb.backdrop_path ? `${BACKDROP_BASE}${tmdb.backdrop_path}` : m.backdrop;
      const newTitle = tmdb.title || m.title;
      const newYear = tmdb.release_date ? parseInt(tmdb.release_date.slice(0, 4), 10) : m.year;

      const changed =
        newPoster !== m.poster ||
        newBackdrop !== m.backdrop ||
        newTitle !== m.title ||
        newYear !== m.year;

      if (changed) {
        const changes = [];
        if (newPoster !== m.poster) changes.push("poster");
        if (newBackdrop !== m.backdrop) changes.push("backdrop");
        if (newTitle !== m.title) changes.push(`title: "${m.title}" → "${newTitle}"`);
        if (newYear !== m.year) changes.push(`year: ${m.year} → ${newYear}`);

        console.log(`${progress} ✅ ${m.title} — fixed: ${changes.join(", ")}`);
        m.poster = newPoster;
        m.backdrop = newBackdrop;
        m.title = newTitle;
        m.year = newYear;
        fixed++;
      } else {
        unchanged++;
        console.log(`${progress} ✓  ${m.title} — already correct`);
      }
    } catch (err) {
      failed++;
      console.log(`${progress} ❌ ${m.title} (${m.id}) — error: ${err.message}`);
    }

    await sleep(DELAY_MS);
  }

  // 3 — Write corrected data
  writeFileSync(MOVIES_PATH, JSON.stringify(deduped, null, 2) + "\n", "utf-8");

  console.log("\n" + "═".repeat(50));
  console.log("📊 Summary:");
  console.log(`   ✅ Fixed:     ${fixed}`);
  console.log(`   ✓  Unchanged: ${unchanged}`);
  console.log(`   ❌ Failed:    ${failed}`);
  console.log(`   🔄 Dupes removed: ${raw.length - deduped.length}`);
  console.log(`   📁 Written to: ${MOVIES_PATH}`);
  console.log("═".repeat(50));
}

main().catch((err) => {
  console.error("💥 Fatal error:", err);
  process.exit(1);
});
