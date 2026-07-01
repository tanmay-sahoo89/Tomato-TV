import { useRef } from "react";
import MovieCard from "./MovieCard.jsx";
import Loader from "./Loader.jsx";

// A horizontally-scrollable Netflix-style row with arrow controls.
export default function MovieRow({ title, movies, loading, onCardClick }) {
  const trackRef = useRef(null);

  const scrollBy = (dir) => {
    trackRef.current?.scrollBy({ left: dir * trackRef.current.clientWidth * 0.9, behavior: "smooth" });
  };

  if (!loading && (!movies || movies.length === 0)) return null;

  return (
    <section className="mb-8 relative">
      <h2 className="text-lg sm:text-xl font-bold px-4 sm:px-8 mb-3">{title}</h2>

      {loading ? (
        <Loader />
      ) : (
        <div className="group/row relative">
          <button
            onClick={() => scrollBy(-1)}
            aria-label="Scroll left"
            className="hidden sm:flex absolute left-0 top-0 bottom-0 z-20 w-10 items-center
            justify-center bg-gradient-to-r from-black/80 to-transparent
            opacity-0 group-hover/row:opacity-100 transition-opacity"
          >
            ‹
          </button>

          <div ref={trackRef} className="flex gap-3 overflow-x-auto hide-scrollbar px-4 sm:px-8 pb-2 scroll-smooth">
            {movies.map((m) => (
              <MovieCard key={m.id} movie={m} onOpen={onCardClick} />
            ))}
          </div>

          <button
            onClick={() => scrollBy(1)}
            aria-label="Scroll right"
            className="hidden sm:flex absolute right-0 top-0 bottom-0 z-20 w-10 items-center
            justify-center bg-gradient-to-l from-black/80 to-transparent
            opacity-0 group-hover/row:opacity-100 transition-opacity"
          >
            ›
          </button>
        </div>
      )}
    </section>
  );
}
