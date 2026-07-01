import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { api, BACKDROP, IMG } from "../services/api.js";
import { useMovieContext } from "../context/MovieContext.jsx";
import MovieRow from "../components/MovieRow.jsx";
import Modal from "../components/Modal.jsx";
import Loader from "../components/Loader.jsx";

// Full-page movie view, reached via the router (e.g. from "More Info" or a poster).
export default function MovieDetails() {
  const { id } = useParams();
  const { isInMyList, toggleMyList } = useMovieContext();

  const [movie, setMovie] = useState(null);
  const [cast, setCast] = useState([]);
  const [trailerKey, setTrailerKey] = useState(null);
  const [similar, setSimilar] = useState([]);
  const [playing, setPlaying] = useState(false);
  const [modalMovie, setModalMovie] = useState(null);

  useEffect(() => {
    setPlaying(false);
    setMovie(null);
    window.scrollTo(0, 0);

    api.details(id).then(setMovie);
    api.credits(id).then((d) => setCast((d.cast || []).slice(0, 8)));
    api.videos(id).then((d) => {
      const t = (d.results || []).find((v) => v.type === "Trailer" && v.site === "YouTube") || d.results?.[0];
      setTrailerKey(t?.key || null);
    });
    api.similar(id).then((d) => setSimilar(d.results || []));
  }, [id]);

  if (!movie) return <Loader fullPage />;

  const inList = isInMyList(movie.id);

  return (
    <div className="pb-16">
      <div className="relative h-[50vh] sm:h-[70vh] w-full bg-black">
        {playing && trailerKey ? (
          <iframe
            className="w-full h-full"
            src={`https://www.youtube.com/embed/${trailerKey}?autoplay=1`}
            title="Trailer"
            allow="autoplay; encrypted-media"
            allowFullScreen
          />
        ) : (
          <>
            <img src={`${BACKDROP}${movie.backdrop_path || movie.poster_path}`} alt={movie.title} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-bg via-black/30 to-black/40" />
            <div className="absolute inset-0 bg-gradient-to-r from-black/80 to-transparent" />
          </>
        )}

        {!playing && (
          <div className="absolute bottom-8 left-4 sm:left-8 max-w-2xl">
            <h1 className="font-display text-5xl sm:text-7xl leading-none mb-3">{movie.title}</h1>
            <div className="flex items-center gap-2 text-sm text-muted mb-3">
              <span>{movie.release_date?.slice(0, 4)}</span>
              {movie.runtime ? <><span>•</span><span>{Math.floor(movie.runtime / 60)}h {movie.runtime % 60}m</span></> : null}
              <span>•</span>
              <span className="text-yellow-400 font-bold">★ {movie.vote_average?.toFixed(1)}</span>
            </div>
            <div className="flex gap-2 flex-wrap mb-4">
              {(movie.genres || []).map((g) => (
                <span key={g.id} className="text-xs bg-white/10 px-2.5 py-1 rounded-full">{g.name}</span>
              ))}
            </div>
            <div className="flex gap-3">
              {trailerKey && (
                <button onClick={() => setPlaying(true)} className="bg-accent hover:bg-accent2 transition-colors px-5 py-2.5 rounded-md font-semibold">
                  ▶ Watch Trailer
                </button>
              )}
              <button
                onClick={() => toggleMyList(movie)}
                className={`px-5 py-2.5 rounded-md font-semibold border ${inList ? "bg-white/20 border-white/40" : "border-white/40 hover:bg-white/10"}`}
              >
                {inList ? "✓ In My List" : "+ My List"}
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="px-4 sm:px-8 mt-8 grid sm:grid-cols-[200px_1fr] gap-6">
        <img
          src={movie.poster_path ? `${IMG}${movie.poster_path}` : "https://placehold.co/200x280/1f1f1f/666?text=No+Image"}
          alt={movie.title}
          className="hidden sm:block w-full rounded-md"
        />
        <div>
          <h2 className="text-sm font-bold tracking-wider text-muted mb-2">OVERVIEW</h2>
          <p className="text-gray-200 mb-6">{movie.overview}</p>

          {cast.length > 0 && (
            <>
              <h2 className="text-sm font-bold tracking-wider text-muted mb-3">TOP CAST</h2>
              <div className="flex gap-4 flex-wrap mb-6">
                {cast.map((c) => (
                  <div key={c.cast_id || c.id} className="w-16 text-center">
                    {c.profile_path ? (
                      <img src={`${IMG}${c.profile_path}`} alt={c.name} className="w-14 h-14 rounded-full object-cover mx-auto" />
                    ) : (
                      <div className="w-14 h-14 rounded-full bg-surface2 flex items-center justify-center font-bold mx-auto">
                        {c.name.split(" ").map((n) => n[0]).slice(0, 2).join("")}
                      </div>
                    )}
                    <p className="text-xs mt-1.5 line-clamp-2">{c.name}</p>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {similar.length > 0 && (
        <div className="mt-10">
          <MovieRow title="More Like This" movies={similar} onCardClick={setModalMovie} />
        </div>
      )}

      <Link to="/" className="block mt-8 px-4 sm:px-8 text-accent2 hover:underline font-semibold">
        ← Back to Home
      </Link>

      {modalMovie && <Modal movie={modalMovie} onClose={() => setModalMovie(null)} />}
    </div>
  );
}
