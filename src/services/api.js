// Static movie data adapted to TMDB shape
export const IMG = "";
export const BACKDROP = "";

import RAW_MOVIES from '../data/movies.json';

const seenTitles = new Set();
const MOVIES = [];
for (const m of RAW_MOVIES) {
  const baseTitle = m.title.replace(/\s+\d+$/, '');
  if (!seenTitles.has(baseTitle)) {
    MOVIES.push({ ...m, title: baseTitle });
    seenTitles.add(baseTitle);
  }
}

// Helper to map our static data into TMDB's shape
const mapMovie = (m) => ({
  id: m.id,
  title: m.title,
  vote_average: m.rating,
  release_date: m.year.toString(),
  poster_path: m.poster,
  backdrop_path: m.backdrop,
  overview: m.overview,
  runtime: m.runtime,
  genres: m.genres.map((name, i) => ({ id: i, name })),
  trailerKey: m.trailerKey || null,
});

const STATIC_GENRES = ['Action', 'Comedy', 'Drama', 'Sci-Fi', 'Thriller', 'Crime', 'Fantasy', 'Animation', 'Adventure', 'History']
  .map((name, i) => ({ id: name.toLowerCase(), name }));

export const api = {
  trending: async () => ({ results: MOVIES.map(mapMovie) }),
  popular: async () => ({ results: MOVIES.map(mapMovie) }),
  topRated: async () => ({ results: [...MOVIES].map(mapMovie).sort((a,b) => b.vote_average - a.vote_average) }),
  genres: async () => ({ genres: STATIC_GENRES }),
  byGenre: async (genreId) => {
    // Our static genres use the name as ID, lowercase. But let's just use string match
    const match = STATIC_GENRES.find(g => g.id === genreId)?.name || '';
    const filtered = MOVIES.filter(m => m.genres.includes(match));
    return { results: filtered.map(mapMovie) };
  },
  search: async (query) => {
    const q = query.toLowerCase();
    const filtered = MOVIES.filter(m => 
      m.title.toLowerCase().includes(q) || 
      m.genres.some(g => g.toLowerCase().includes(q))
    );
    return { results: filtered.map(mapMovie) };
  },
  details: async (id) => {
    const m = MOVIES.find(x => x.id === id);
    if (!m) throw new Error("Not found");
    return mapMovie(m);
  },
  credits: async (id) => {
    const m = MOVIES.find(x => x.id === id);
    if (!m) return { cast: [] };
    const cast = m.cast.map((name, i) => ({
      id: i,
      name,
      profile_path: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&size=150&background=2a2a3a&color=fff&bold=true`
    }));
    return { cast };
  },
  videos: async (id) => {
    const m = MOVIES.find(x => x.id === id);
    if (!m?.trailerKey) return { results: [] };
    return { results: [{ key: m.trailerKey, type: 'Trailer', site: 'YouTube' }] };
  },
  similar: async (id) => ({ results: MOVIES.map(mapMovie).slice(0, 6) }),
};
