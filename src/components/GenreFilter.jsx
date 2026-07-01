// Horizontal chip list used to filter the "Browse" grid on the Home page.
export default function GenreFilter({ genres, selected, onSelect }) {
  return (
    <div className="flex gap-2 overflow-x-auto hide-scrollbar px-4 sm:px-8 pb-2">
      <button
        onClick={() => onSelect(null)}
        className={`shrink-0 px-4 py-1.5 rounded-full text-sm font-semibold border transition
        ${selected === null ? "bg-accent border-accent" : "bg-transparent border-white/20 hover:border-white/50"}`}
      >
        All
      </button>
      {genres.map((g) => (
        <button
          key={g.id}
          onClick={() => onSelect(g.id)}
          className={`shrink-0 px-4 py-1.5 rounded-full text-sm font-semibold border transition
          ${selected === g.id ? "bg-accent border-accent" : "bg-transparent border-white/20 hover:border-white/50"}`}
        >
          {g.name}
        </button>
      ))}
    </div>
  );
}
