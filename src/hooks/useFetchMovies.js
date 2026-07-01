import { useState, useEffect } from "react";

// Generic fetch hook: runs `fetcher` whenever `deps` change.
// fetcher must return a TMDB-shaped { results: [...] } payload.
export default function useFetchMovies(fetcher, deps = []) {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    fetcher()
      .then((data) => { if (alive) setMovies(data.results || []); })
      .catch((err) => { if (alive) setError(err.message); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return { movies, loading, error };
}
