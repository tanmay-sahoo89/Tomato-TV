import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { api, BACKDROP, IMG } from "../services/api.js";
import { useMovieContext } from "../context/MovieContext.jsx";

// Quick-view popup: poster/trailer, overview, rating, release date, genres, cast.
// `startWithTrailer` lets HeroBanner's "Watch Trailer" button open straight into playback.
export default function Modal({ movie, onClose, startWithTrailer = false }) {
  const [details, setDetails] = useState(movie);
  const [cast, setCast] = useState([]);
  const [trailerKey, setTrailerKey] = useState(null);
  const [playing, setPlaying] = useState(startWithTrailer);
  const { isInMyList, toggleMyList } = useMovieContext();

  useEffect(() => {
    api.details(movie.id).then(setDetails).catch(() => {});
    api.credits(movie.id).then((d) => setCast((d.cast || []).slice(0, 6))).catch(() => {});
    api.videos(movie.id).then((d) => {
      const trailer = (d.results || []).find((v) => v.type === "Trailer" && v.site === "YouTube") || d.results?.[0];
      setTrailerKey(trailer?.key || null);
    }).catch(() => {});
  }, [movie.id]);

  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, []);

  const inList = isInMyList(movie.id);

  return (
    <div
      className="fixed inset-0 z-[100] bg-black/80 flex items-center justify-center p-4 animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="bg-surface w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-lg relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          aria-label="Close"
          className="absolute top-3 right-3 z-10 w-9 h-9 rounded-full bg-black/60 hover:bg-black/90
          flex items-center justify-center"
        >
          ✕
        </button>

        <div className="relative h-72 sm:h-96 bg-black">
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
              <img
                src={`${BACKDROP}${details.backdrop_path || details.poster_path}`}
                alt={details.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-surface via-black/20 to-transparent" />
              {trailerKey && (
                <button
                  onClick={() => setPlaying(true)}
                  className="absolute inset-0 flex items-center justify-center group"
                >
                  <span className="w-16 h-16 rounded-full bg-accent/90 group-hover:bg-accent flex items-center justify-center text-2xl">▶</span>
                </button>
              )}
            </>
          )}
        </div>

        <div className="p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <h2 className="text-2xl sm:text-3xl font-display tracking-wide">{details.title}</h2>
            <button
              onClick={() => toggleMyList(details)}
              className={`px-4 py-2 rounded-md text-sm font-semibold border whitespace-nowrap
              ${inList ? "bg-accent border-accent" : "border-white/30 hover:border-white"}`}
            >
              {inList ? "✓ In My List" : "+ My List"}
            </button>
          </div>

          <div className="flex items-center gap-2 text-sm text-muted mt-2">
            <span>{details.release_date?.slice(0, 4)}</span>
            {details.runtime ? <><span>•</span><span>{Math.floor(details.runtime / 60)}h {details.runtime % 60}m</span></> : null}
            <span>•</span>
            <span className="text-yellow-400 font-bold">★ {details.vote_average?.toFixed(1)}</span>
          </div>

          <div className="flex gap-2 flex-wrap mt-3">
            {(details.genres || []).map((g) => (
              <span key={g.id} className="text-xs bg-surface2 px-2.5 py-1 rounded-full">{g.name}</span>
            ))}
          </div>

          <p className="text-gray-300 mt-4 text-sm sm:text-base">{details.overview}</p>

          <Link
            to={`/movie/${movie.id}`}
            onClick={onClose}
            className="inline-block mt-4 text-accent2 hover:underline text-sm font-semibold"
          >
            View full details →
          </Link>

          {cast.length > 0 && (
            <div className="mt-6">
              <h3 className="text-xs font-bold tracking-wider text-muted mb-3">TOP CAST</h3>
              <div className="flex gap-4 flex-wrap">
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
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
