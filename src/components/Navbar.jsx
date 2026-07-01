import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useMovieContext } from "../context/MovieContext.jsx";

export default function Navbar() {
  const { searchQuery, setSearchQuery } = useMovieContext();
  const [scrolled, setScrolled] = useState(false);
  const [input, setInput] = useState(searchQuery);
  const navigate = useNavigate();

  // Solid background once the user scrolls past the hero.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const submit = (e) => {
    e.preventDefault();
    setSearchQuery(input.trim());
    navigate("/");
  };

  return (
    <nav
      className={`fixed top-0 inset-x-0 z-50 flex items-center justify-between
      px-4 sm:px-8 py-3 transition-colors duration-300
      ${scrolled ? "bg-bg/95 shadow-lg" : "bg-gradient-to-b from-black/80 to-transparent"}`}
    >
      <Link to="/" onClick={() => setSearchQuery("")} className="flex items-center gap-2 shrink-0">
        <span className="text-2xl sm:text-3xl mb-1 pb-0.5">🍅</span>
        <div className="flex gap-1.5 font-body">
          <span className="text-xl sm:text-2xl font-bold tracking-tight text-white">Tomato</span>
          <span className="text-xl sm:text-2xl font-bold tracking-tight text-accent">Tv</span>
        </div>
      </Link>

      <form onSubmit={submit} className="relative w-40 sm:w-72">
        <input
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            setSearchQuery(e.target.value);
          }}
          placeholder="Search movies…"
          className="w-full bg-surface2/80 border border-white/10 rounded-full
          py-2 pl-4 pr-10 text-sm placeholder:text-muted focus:outline-none
          focus:ring-2 focus:ring-accent"
        />
        <button
          type="submit"
          aria-label="Search"
          className="absolute right-1.5 top-1/2 -translate-y-1/2 bg-accent
          rounded-full w-7 h-7 flex items-center justify-center"
        >
          🔍
        </button>
      </form>
    </nav>
  );
}
