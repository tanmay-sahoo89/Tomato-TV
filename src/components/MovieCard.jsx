import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { IMG } from "../services/api.js";
import { useMovieContext } from "../context/MovieContext.jsx";

const POSTER_FALLBACK = "https://placehold.co/200x280/1f1f1f/666?text=No+Image";

// A single poster card. Hover scales it up with a shadow (Netflix style).
// Click opens the quick-view modal (via onOpen) or, with no handler, the full page.
export default function MovieCard({ movie, onOpen }) {
  const navigate = useNavigate();
  const { isInMyList, toggleMyList } = useMovieContext();
  const inList = isInMyList(movie.id);
  const [imgErr, setImgErr] = useState(false);

  const posterSrc = !imgErr && movie.poster_path
    ? `${IMG}${movie.poster_path}`
    : POSTER_FALLBACK;

  return (
    <div
      className="group relative min-w-[160px] sm:min-w-[200px] shrink-0 rounded-md
      overflow-hidden cursor-pointer transition-transform duration-300
      hover:scale-105 hover:z-10 hover:shadow-2xl hover:shadow-black/80"
      onClick={() => (onOpen ? onOpen(movie) : navigate(`/movie/${movie.id}`))}
    >
      <img
        src={posterSrc}
        alt={movie.title}
        loading="lazy"
        onError={() => setImgErr(true)}
        className="w-full h-[240px] sm:h-[280px] object-cover bg-surface2"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/10 to-transparent
        opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-3">
        <p className="font-semibold text-sm line-clamp-2">{movie.title}</p>
        <div className="flex items-center justify-between mt-1">
          <span className="text-yellow-400 text-xs font-bold">★ {movie.vote_average?.toFixed(1)}</span>
          <button
            aria-label="Toggle My List"
            onClick={(e) => { e.stopPropagation(); toggleMyList(movie); }}
            className={`w-7 h-7 rounded-full border flex items-center justify-center text-sm
            ${inList ? "bg-accent border-accent" : "bg-black/50 border-white/40"}`}
          >
            {inList ? "✓" : "+"}
          </button>
        </div>
      </div>
      <span className="absolute top-2 left-2 bg-black/70 text-yellow-400 text-xs font-bold
        px-1.5 py-0.5 rounded group-hover:hidden">
        ★ {movie.vote_average?.toFixed(1)}
      </span>
    </div>
  );
}
