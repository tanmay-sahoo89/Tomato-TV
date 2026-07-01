import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { BACKDROP } from "../services/api.js";

const AUTOPLAY_MS = 6000;

// Auto-playing hero carousel. "More Info" routes to the full details page,
// "Watch Trailer" hands the active movie back up to open the trailer modal.
export default function HeroBanner({ movies = [], onWatchTrailer }) {
  const [index, setIndex] = useState(0);
  const slides = movies.slice(0, 5);

  const next = useCallback(() => setIndex((i) => (i + 1) % Math.max(slides.length, 1)), [slides.length]);

  useEffect(() => {
    if (slides.length < 2) return;
    const t = setInterval(next, AUTOPLAY_MS);
    return () => clearInterval(t);
  }, [next, slides.length]);

  if (slides.length === 0) {
    return <div className="h-[60vh] shimmer-bg" />;
  }

  const movie = slides[index];

  return (
    <div className="relative h-[60vh] sm:h-[80vh] w-full overflow-hidden">
      {slides.map((m, i) => (
        <img
          key={m.id}
          src={`${BACKDROP}${m.backdrop_path || m.poster_path}`}
          alt={m.title}
          onError={(e) => { e.currentTarget.style.opacity = "0"; }}
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000
          ${i === index ? "opacity-100" : "opacity-0"}`}
        />
      ))}

      {/* Gradient overlays for readable text + seamless blend into the page */}
      <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/30 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-t from-bg via-transparent to-black/40" />

      <div className="absolute bottom-10 sm:bottom-20 left-4 sm:left-8 max-w-xl animate-fadeIn">
        <span className="inline-block bg-accent text-xs font-bold px-3 py-1 rounded-full mb-3">
          🏆 HAND PICKED
        </span>
        <h1 className="font-display text-5xl sm:text-7xl leading-none mb-3">{movie.title}</h1>
        <p className="text-sm sm:text-base text-gray-200 line-clamp-3 mb-3">{movie.overview}</p>
        <div className="text-sm text-muted mb-4 flex items-center gap-2">
          <span>{movie.release_date?.slice(0, 4)}</span>
          <span>•</span>
          <span className="text-yellow-400 font-bold">★ {movie.vote_average?.toFixed(1)}</span>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => onWatchTrailer(movie)}
            className="flex items-center gap-2 bg-accent hover:bg-accent2 transition-colors
            px-5 py-2.5 rounded-md font-semibold"
          >
            ▶ Watch Trailer
          </button>
          <Link
            to={`/movie/${movie.id}`}
            className="flex items-center gap-2 bg-white/15 hover:bg-white/25 transition-colors
            px-5 py-2.5 rounded-md font-semibold backdrop-blur-sm"
          >
            ⓘ More Info
          </Link>
        </div>
      </div>

      {/* Slide indicators */}
      <div className="absolute bottom-4 right-4 sm:right-8 flex gap-1.5">
        {slides.map((_, i) => (
          <button
            key={i}
            aria-label={`Go to slide ${i + 1}`}
            onClick={() => setIndex(i)}
            className={`h-1.5 rounded-full transition-all ${i === index ? "w-6 bg-accent" : "w-3 bg-white/40"}`}
          />
        ))}
      </div>
    </div>
  );
}
