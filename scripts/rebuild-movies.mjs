#!/usr/bin/env node
/**
 * rebuild-movies.mjs
 * ──────────────────
 * Complete rebuild of movies.json by searching TMDB by TITLE (not by ID).
 * Fixes: wrong posters, wrong titles, wrong IDs, AND adds per-movie trailers.
 *
 * Usage:
 *   node scripts/rebuild-movies.mjs YOUR_TMDB_API_KEY
 */

import { writeFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const MOVIES_PATH = resolve(__dirname, "../src/data/movies.json");

const API_KEY = process.argv[2];
if (!API_KEY) {
  console.error("❌ Usage: node scripts/rebuild-movies.mjs YOUR_TMDB_API_KEY");
  process.exit(1);
}

const TMDB_SEARCH = (q, y) =>
  `https://api.themoviedb.org/3/search/movie?api_key=${API_KEY}&query=${encodeURIComponent(q)}&year=${y}&language=en-US`;
const TMDB_SEARCH_NO_YEAR = (q) =>
  `https://api.themoviedb.org/3/search/movie?api_key=${API_KEY}&query=${encodeURIComponent(q)}&language=en-US`;
const TMDB_MOVIE = (id) =>
  `https://api.themoviedb.org/3/movie/${id}?api_key=${API_KEY}&append_to_response=credits,videos`;

const IMG_BASE = "https://image.tmdb.org/t/p/w500";
const BACKDROP_BASE = "https://image.tmdb.org/t/p/original";

const DELAY_MS = 300;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const MAX_RETRIES = 3;

async function fetchWithRetry(url, retries = MAX_RETRIES) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url);
      if (res.status === 429) {
        const wait = 2000 * attempt;
        console.warn(`  ⏳ Rate limited, waiting ${wait}ms …`);
        await sleep(wait);
        continue;
      }
      if (!res.ok) {
        console.warn(
          `  ⚠️  HTTP ${res.status} (attempt ${attempt}/${retries})`,
        );
        if (attempt < retries) {
          await sleep(1000 * attempt);
          continue;
        }
        return null;
      }
      return await res.json();
    } catch (err) {
      console.warn(
        `  ⚠️  Network error (attempt ${attempt}/${retries}): ${err.cause?.code || err.message}`,
      );
      if (attempt < retries) {
        await sleep(2000 * attempt);
        continue;
      }
      return null;
    }
  }
  return null;
}

// ────────────────────────────────────────────────────
// Complete list of the CORRECT movies we want.
// Searched by title+year — no fake IDs involved.
// ────────────────────────────────────────────────────
const MOVIE_LIST = [
  { title: "The Shawshank Redemption", year: 1994, badge: "Top Rated" },
  { title: "The Godfather", year: 1972, badge: "Top Rated" },
  { title: "The Dark Knight", year: 2008, badge: "Trending" },
  { title: "The Godfather Part II", year: 1974, badge: "Top Rated" },
  { title: "12 Angry Men", year: 1957, badge: "Top Rated" },
  { title: "Schindler's List", year: 1993, badge: "Top Rated" },
  {
    title: "The Lord of the Rings: The Return of the King",
    year: 2003,
    badge: "Trending",
  },
  { title: "Pulp Fiction", year: 1994, badge: "Top Rated" },
  { title: "The Good, the Bad and the Ugly", year: 1966, badge: "Top Rated" },
  {
    title: "The Lord of the Rings: The Fellowship of the Ring",
    year: 2001,
    badge: "Top Rated",
  },
  { title: "Fight Club", year: 1999, badge: "Top Rated" },
  { title: "Forrest Gump", year: 1994, badge: "Trending" },
  { title: "One Flew Over the Cuckoo's Nest", year: 1975, badge: "Top Rated" },
  { title: "The Matrix", year: 1999, badge: "Top Rated" },
  { title: "GoodFellas", year: 1990, badge: "Top Rated" },
  {
    title: "The Lord of the Rings: The Two Towers",
    year: 2002,
    badge: "Top Rated",
  },
  { title: "The Empire Strikes Back", year: 1980, badge: "Top Rated" },
  { title: "Interstellar", year: 2014, badge: "Top Rated" },
  { title: "Psycho", year: 1960, badge: "Top Rated" },
  { title: "Casablanca", year: 1942, badge: "Top Rated" },
  { title: "Whiplash", year: 2014, badge: "Trending" },
  { title: "Se7en", year: 1995, badge: "Top Rated" },
  { title: "The Usual Suspects", year: 1995, badge: "Top Rated" },
  { title: "The Silence of the Lambs", year: 1991, badge: "Top Rated" },
  { title: "It's a Wonderful Life", year: 1946, badge: "Top Rated" },
  { title: "Life Is Beautiful", year: 1997, badge: "Top Rated" },
  { title: "Saving Private Ryan", year: 1998, badge: "Trending" },
  { title: "Spirited Away", year: 2001, badge: "Top Rated" },
  { title: "The Lion King", year: 1994, badge: "Top Rated" },
  { title: "Gladiator", year: 2000, badge: "Trending" },
  { title: "North by Northwest", year: 1959, badge: "Top Rated" },
  { title: "Rear Window", year: 1954, badge: "Top Rated" },
  { title: "Modern Times", year: 1936, badge: "Top Rated" },
  { title: "Alien", year: 1979, badge: "Top Rated" },
  { title: "Citizen Kane", year: 1941, badge: "Top Rated" },
  { title: "The Lives of Others", year: 2006, badge: "Top Rated" },
  { title: "The Prestige", year: 2006, badge: "Top Rated" },
  { title: "The Fifth Element", year: 1997, badge: "Trending" },
  { title: "Dr. Strangelove", year: 1964, badge: "Top Rated" },
  { title: "Memento", year: 2000, badge: "Top Rated" },
  { title: "Sunset Boulevard", year: 1950, badge: "Top Rated" },
  { title: "The Great Dictator", year: 1940, badge: "Top Rated" },
  { title: "Paths of Glory", year: 1957, badge: "Top Rated" },
  { title: "Good Will Hunting", year: 1997, badge: "Top Rated" },
  { title: "Raiders of the Lost Ark", year: 1981, badge: "Top Rated" },
  { title: "Apocalypse Now", year: 1979, badge: "Top Rated" },
  { title: "2001: A Space Odyssey", year: 1968, badge: "Top Rated" },
  { title: "Joker", year: 2019, badge: "Trending" },
  { title: "Gone with the Wind", year: 1939, badge: "Top Rated" },
  {
    title: "Indiana Jones and the Last Crusade",
    year: 1989,
    badge: "Top Rated",
  },
  { title: "City Lights", year: 1931, badge: "Top Rated" },
  { title: "Inception", year: 2010, badge: "Trending" },
  { title: "Léon: The Professional", year: 1994, badge: "Top Rated" },
  { title: "The Wizard of Oz", year: 1939, badge: "Top Rated" },
  { title: "Cool Hand Luke", year: 1967, badge: "Top Rated" },
  { title: "The Terminator", year: 1984, badge: "Trending" },
  { title: "Aliens", year: 1986, badge: "Top Rated" },
  { title: "Terminator 2: Judgment Day", year: 1991, badge: "Top Rated" },
  { title: "Rocky", year: 1976, badge: "Top Rated" },
  { title: "Predator", year: 1987, badge: "Trending" },
  { title: "Toy Story", year: 1995, badge: "Top Rated" },
  { title: "Toy Story 2", year: 1999, badge: "Top Rated" },
  { title: "Toy Story 3", year: 2010, badge: "Top Rated" },
  { title: "Star Wars", year: 1977, badge: "Top Rated" },
  { title: "Return of the Jedi", year: 1983, badge: "Top Rated" },
  { title: "The Shining", year: 1980, badge: "Trending" },
  { title: "Heat", year: 1995, badge: "Top Rated" },
  { title: "Jurassic Park", year: 1993, badge: "Trending" },
  { title: "Halloween", year: 1978, badge: "Top Rated" },
  { title: "Apollo 13", year: 1995, badge: "Top Rated" },
  { title: "Amadeus", year: 1984, badge: "Top Rated" },
  { title: "Full Metal Jacket", year: 1987, badge: "Trending" },
  { title: "Trainspotting", year: 1996, badge: "Top Rated" },
  { title: "Eyes Wide Shut", year: 1999, badge: "Top Rated" },
  { title: "Braveheart", year: 1995, badge: "Top Rated" },
  { title: "Casino", year: 1995, badge: "Top Rated" },
  { title: "Oldboy", year: 2003, badge: "Top Rated" },
  { title: "American Beauty", year: 1999, badge: "Top Rated" },
  { title: "Requiem for a Dream", year: 2000, badge: "Trending" },
  { title: "Donnie Darko", year: 2001, badge: "Top Rated" },
  {
    title: "Eternal Sunshine of the Spotless Mind",
    year: 2004,
    badge: "Top Rated",
  },
  { title: "Inglourious Basterds", year: 2009, badge: "Trending" },
  { title: "The Departed", year: 2006, badge: "Top Rated" },
  { title: "The Truman Show", year: 1998, badge: "Trending" },
  { title: "Primal Fear", year: 1996, badge: "Top Rated" },
  { title: "The Sixth Sense", year: 1999, badge: "Top Rated" },
  { title: "Kill Bill: Vol. 1", year: 2003, badge: "Top Rated" },
  { title: "Kill Bill: Vol. 2", year: 2004, badge: "Top Rated" },
  { title: "The Last Emperor", year: 1987, badge: "Top Rated" },
  { title: "The Big Lebowski", year: 1998, badge: "Trending" },
  { title: "Night of the Living Dead", year: 1968, badge: "Top Rated" },
  { title: "Superman", year: 1978, badge: "Top Rated" },
  { title: "Dead Poets Society", year: 1989, badge: "Top Rated" },
  { title: "Platoon", year: 1986, badge: "Top Rated" },
  { title: "Die Hard", year: 1988, badge: "Trending" },
  { title: "Twelve Monkeys", year: 1995, badge: "Top Rated" },
  { title: "The Green Mile", year: 1999, badge: "Top Rated" },
  { title: "Amores Perros", year: 2000, badge: "Top Rated" },
  { title: "A Beautiful Mind", year: 2001, badge: "Top Rated" },
  { title: "Black Hawk Down", year: 2001, badge: "Trending" },
  { title: "Home Alone", year: 1990, badge: "Trending" },
  { title: "The Rock", year: 1996, badge: "Top Rated" },
  { title: "Titanic", year: 1997, badge: "Top Rated" },
  { title: "Snatch", year: 2000, badge: "Trending" },
  { title: "O Brother, Where Art Thou?", year: 2000, badge: "Top Rated" },
  { title: "Crouching Tiger, Hidden Dragon", year: 2000, badge: "Top Rated" },
  {
    title: "Lock, Stock and Two Smoking Barrels",
    year: 1998,
    badge: "Top Rated",
  },
  { title: "All Quiet on the Western Front", year: 1930, badge: "Top Rated" },
  { title: "Vertigo", year: 1958, badge: "Top Rated" },
  { title: "Chinatown", year: 1974, badge: "Top Rated" },
  { title: "Airplane!", year: 1980, badge: "Trending" },
  { title: "Gandhi", year: 1982, badge: "Top Rated" },
  { title: "Scarface", year: 1983, badge: "Top Rated" },
  { title: "Ghostbusters", year: 1984, badge: "Trending" },
  { title: "Ex Machina", year: 2014, badge: "Top Rated" },
  { title: "Stand by Me", year: 1986, badge: "Top Rated" },
  { title: "The Princess Bride", year: 1987, badge: "Top Rated" },
  { title: "The Thing", year: 1982, badge: "Top Rated" },
  { title: "Beauty and the Beast", year: 1991, badge: "Top Rated" },
  { title: "Unforgiven", year: 1992, badge: "Top Rated" },
  { title: "Interview with the Vampire", year: 1994, badge: "Top Rated" },
  { title: "The Bridges of Madison County", year: 1995, badge: "Top Rated" },
  { title: "Fargo", year: 1996, badge: "Top Rated" },
  { title: "The English Patient", year: 1996, badge: "Top Rated" },
  { title: "L.A. Confidential", year: 1997, badge: "Top Rated" },
  { title: "As Good as It Gets", year: 1997, badge: "Top Rated" },
  { title: "The Mission", year: 1986, badge: "Top Rated" },
  { title: "The Insider", year: 1999, badge: "Top Rated" },
  { title: "Cast Away", year: 2000, badge: "Top Rated" },
  { title: "No Country for Old Men", year: 2007, badge: "Top Rated" },
  { title: "The Help", year: 2011, badge: "Top Rated" },
  { title: "The Passion of the Christ", year: 2004, badge: "Top Rated" },
  { title: "The Pianist", year: 2002, badge: "Top Rated" },
  {
    title: "Master and Commander: The Far Side of the World",
    year: 2003,
    badge: "Top Rated",
  },
  { title: "A Very Long Engagement", year: 2004, badge: "Top Rated" },
  { title: "The Constant Gardener", year: 2005, badge: "Top Rated" },
  { title: "Children of Men", year: 2006, badge: "Top Rated" },
  { title: "Zodiac", year: 2007, badge: "Trending" },
  { title: "I Am Legend", year: 2007, badge: "Top Rated" },
  { title: "Slumdog Millionaire", year: 2008, badge: "Top Rated" },
  { title: "Milk", year: 2008, badge: "Top Rated" },
  { title: "The King's Speech", year: 2010, badge: "Top Rated" },
  { title: "The Social Network", year: 2010, badge: "Trending" },
  { title: "Gran Torino", year: 2008, badge: "Top Rated" },
  { title: "The Fighter", year: 2010, badge: "Top Rated" },
  { title: "The Master", year: 2012, badge: "Top Rated" },
  { title: "The Grand Budapest Hotel", year: 2014, badge: "Top Rated" },
  { title: "The Intouchables", year: 2011, badge: "Trending" },
  { title: "Django Unchained", year: 2012, badge: "Top Rated" },
  { title: "Argo", year: 2012, badge: "Top Rated" },
  { title: "Mad Max: Fury Road", year: 2015, badge: "Trending" },
  { title: "The Revenant", year: 2015, badge: "Top Rated" },
  { title: "Her", year: 2013, badge: "Top Rated" },
  { title: "Parasite", year: 2019, badge: "Top Rated" },
];

async function main() {
  console.log(
    `🔨 Rebuilding movies.json from TMDB (${MOVIE_LIST.length} movies) …\n`,
  );

  const results = [];
  let success = 0;
  let failed = 0;

  for (let i = 0; i < MOVIE_LIST.length; i++) {
    const m = MOVIE_LIST[i];
    const progress = `[${i + 1}/${MOVIE_LIST.length}]`;

    try {
      // 1 — Search TMDB by title + year
      let search = await fetchWithRetry(TMDB_SEARCH(m.title, m.year));
      await sleep(DELAY_MS);

      // Fallback: search without year if no results
      if (!search?.results?.length) {
        search = await fetchWithRetry(TMDB_SEARCH_NO_YEAR(m.title));
        await sleep(DELAY_MS);
      }

      if (!search?.results?.length) {
        console.log(`${progress} ❌ ${m.title} — not found on TMDB`);
        failed++;
        continue;
      }

      const tmdbId = search.results[0].id;

      // 2 — Get full details (includes credits + videos in one call)
      const details = await fetchWithRetry(TMDB_MOVIE(tmdbId));
      await sleep(DELAY_MS);

      if (!details) {
        console.log(`${progress} ❌ ${m.title} — details fetch failed`);
        failed++;
        continue;
      }

      // 3 — Extract trailer (prefer official trailer, then any YouTube video)
      const videos = details.videos?.results || [];
      const trailer =
        videos.find(
          (v) => v.site === "YouTube" && v.type === "Trailer" && v.official,
        ) ||
        videos.find((v) => v.site === "YouTube" && v.type === "Trailer") ||
        videos.find((v) => v.site === "YouTube" && v.type === "Teaser") ||
        videos.find((v) => v.site === "YouTube");

      // 4 — Extract top 5 cast
      const cast = (details.credits?.cast || []).slice(0, 5).map((c) => c.name);

      // 5 — Build movie object
      const movie = {
        id: details.imdb_id || `tmdb-${tmdbId}`,
        title: details.title,
        year: details.release_date
          ? parseInt(details.release_date.slice(0, 4), 10)
          : m.year,
        runtime: details.runtime || 0,
        rating: Math.round(details.vote_average * 10) / 10,
        genres: (details.genres || []).map((g) => g.name),
        overview: details.overview || "",
        poster: details.poster_path ? `${IMG_BASE}${details.poster_path}` : "",
        backdrop: details.backdrop_path
          ? `${BACKDROP_BASE}${details.backdrop_path}`
          : "",
        badge: m.badge,
        trailerKey: trailer?.key || null,
        cast,
      };

      results.push(movie);
      const trailerStatus = trailer ? `🎬 ${trailer.key}` : "⚠️ no trailer";
      console.log(
        `${progress} ✅ ${details.title} (${details.release_date?.slice(0, 4)}) — ${trailerStatus}`,
      );
      success++;
    } catch (err) {
      console.log(`${progress} ❌ ${m.title} — error: ${err.message}`);
      failed++;
    }
  }

  // Write results
  writeFileSync(MOVIES_PATH, JSON.stringify(results, null, 2) + "\n", "utf-8");

  console.log("\n" + "═".repeat(50));
  console.log("📊 Summary:");
  console.log(`   ✅ Success: ${success}`);
  console.log(`   ❌ Failed:  ${failed}`);
  console.log(`   📁 Written: ${MOVIES_PATH}`);
  console.log("═".repeat(50));
}

main().catch((err) => {
  console.error("💥 Fatal error:", err);
  process.exit(1);
});
