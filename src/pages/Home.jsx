import { useState, useEffect, useCallback } from "react";
import HeroBanner from "../components/HeroBanner.jsx";
import MovieRow from "../components/MovieRow.jsx";
import GenreFilter from "../components/GenreFilter.jsx";
import MovieCard from "../components/MovieCard.jsx";
import Modal from "../components/Modal.jsx";
import Loader from "../components/Loader.jsx";
import useFetchMovies from "../hooks/useFetchMovies.js";
import useDebounce from "../hooks/useDebounce.js";
import { api } from "../services/api.js";
import { useMovieContext } from "../context/MovieContext.jsx";

export default function Home() {
  const { genres, myList, searchQuery } = useMovieContext();
  const query = useDebounce(searchQuery, 400);
  const isSearching = query.trim().length > 0;

  const { movies: trending, loading: trendingLoading } = useFetchMovies(() => api.trending(), []);
  const { movies: topRated, loading: topRatedLoading } = useFetchMovies(() => api.topRated(), []);

  // "Browse" grid: either a genre-filtered/popular list, or live search results.
  const [genreId, setGenreId] = useState(null);
  const [page, setPage] = useState(1);
  const [browse, setBrowse] = useState([]);
  const [browseLoading, setBrowseLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  const fetchPage = useCallback((p) => {
    if (isSearching) return api.search(query, p);
    if (genreId) return api.byGenre(genreId, p);
    return api.popular(p);
  }, [isSearching, query, genreId]);

  // Reset to page 1 whenever the search term or genre filter changes.
  useEffect(() => {
    setBrowseLoading(true);
    setPage(1);
    fetchPage(1)
      .then((d) => setBrowse(d.results || []))
      .finally(() => setBrowseLoading(false));
  }, [isSearching, query, genreId, fetchPage]);

  const loadMore = () => {
    const next = page + 1;
    setLoadingMore(true);
    fetchPage(next)
      .then((d) => { setBrowse((prev) => [...prev, ...(d.results || [])]); setPage(next); })
      .finally(() => setLoadingMore(false));
  };

  const [modalMovie, setModalMovie] = useState(null);
  const [modalTrailer, setModalTrailer] = useState(false);
  const openModal = (movie, trailer = false) => { setModalMovie(movie); setModalTrailer(trailer); };
  const closeModal = () => setModalMovie(null);

  return (
    <div className="pb-16">
      {!isSearching && (
        <HeroBanner movies={trending} onWatchTrailer={(m) => openModal(m, true)} />
      )}

      <div className={isSearching ? "pt-24" : "-mt-10 relative z-10"}>
        {!isSearching && (
          <>
            <MovieRow title="Trending Now" movies={trending} loading={trendingLoading} onCardClick={openModal} />
            <MovieRow title="Top Rated" movies={topRated} loading={topRatedLoading} onCardClick={openModal} />
            {myList.length > 0 && <MovieRow title="My List" movies={myList} onCardClick={openModal} />}
          </>
        )}

        <section className="px-4 sm:px-8">
          <h2 className="text-lg sm:text-xl font-bold mb-3">
            {isSearching ? `Search results for "${query}"` : "Popular Movies"}
          </h2>

          {!isSearching && (
            <div className="-mx-4 sm:-mx-8 mb-4">
              <GenreFilter genres={genres} selected={genreId} onSelect={setGenreId} />
            </div>
          )}

          {browseLoading ? (
            <Loader />
          ) : browse.length === 0 ? (
            <p className="text-muted py-10 text-center">No movies found. Try another search or genre.</p>
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {browse.map((m) => (
                  <MovieCard key={m.id} movie={m} onOpen={openModal} />
                ))}
              </div>
              <div className="flex justify-center mt-8">
                <button
                  onClick={loadMore}
                  disabled={loadingMore}
                  className="border border-accent text-accent hover:bg-accent hover:text-white
                  transition-colors px-6 py-2.5 rounded-full font-semibold disabled:opacity-50"
                >
                  {loadingMore ? "Loading…" : "Load More"}
                </button>
              </div>
            </>
          )}
        </section>
      </div>

      {modalMovie && <Modal movie={modalMovie} startWithTrailer={modalTrailer} onClose={closeModal} />}
    </div>
  );
}
