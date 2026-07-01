import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { api } from "../services/api.js";

const MovieContext = createContext(null);

const LIST_KEY = "tomato-tv-my-list";

export function MovieProvider({ children }) {
  const [genres, setGenres] = useState([]);
  const [myList, setMyList] = useState(() => {
    try { return JSON.parse(localStorage.getItem(LIST_KEY)) || []; }
    catch { return []; }
  });
  const [searchQuery, setSearchQuery] = useState("");

  // Genres are global and rarely change — fetch once.
  useEffect(() => {
    api.genres().then((d) => setGenres(d.genres || [])).catch(() => {});
  }, []);

  // Keep "My List" in sync with localStorage.
  useEffect(() => {
    localStorage.setItem(LIST_KEY, JSON.stringify(myList));
  }, [myList]);

  const isInMyList = useCallback(
    (id) => myList.some((m) => m.id === id),
    [myList]
  );

  const toggleMyList = useCallback((movie) => {
    setMyList((prev) =>
      prev.some((m) => m.id === movie.id)
        ? prev.filter((m) => m.id !== movie.id)
        : [...prev, movie]
    );
  }, []);

  const value = {
    genres,
    myList,
    isInMyList,
    toggleMyList,
    searchQuery,
    setSearchQuery,
  };

  return <MovieContext.Provider value={value}>{children}</MovieContext.Provider>;
}

export function useMovieContext() {
  const ctx = useContext(MovieContext);
  if (!ctx) throw new Error("useMovieContext must be used inside MovieProvider");
  return ctx;
}
