import { useState, useRef } from "react";

// Uses OpenStreetMap's free Nominatim geocoding API - no API key required.
// Rate-limited to ~1 request/second, which is fine for interactive typing
// since we debounce the search to only fire on explicit submit/select.
export default function LocationSearchBar({ onSelect, placeholder }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const debounceRef = useRef(null);

  function handleChange(e) {
    const value = e.target.value;
    setQuery(value);
    clearTimeout(debounceRef.current);

    if (value.trim().length < 3) {
      setResults([]);
      return;
    }

    debounceRef.current = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&limit=5&q=${encodeURIComponent(value)}`
        );
        const data = await res.json();
        setResults(data);
      } catch (err) {
        setResults([]);
      } finally {
        setSearching(false);
      }
    }, 600); // debounce so we stay well within Nominatim's free rate limit
  }

  function handleSelect(place) {
    setQuery(place.display_name);
    setResults([]);
    onSelect({ lat: parseFloat(place.lat), lng: parseFloat(place.lon), label: place.display_name });
  }

  return (
    <div className="relative">
      <input
        type="text"
        value={query}
        onChange={handleChange}
        placeholder={placeholder || "Search for a place or address…"}
        className="w-full border border-gray-200 dark:border-white/10 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-signal-amber bg-white dark:bg-[#101A2E] dark:text-white"
      />
      {searching && (
        <span className="absolute right-3 top-2.5 text-xs text-gray-400">Searching…</span>
      )}
      {results.length > 0 && (
        <div className="absolute z-[1000] mt-1 w-full bg-white dark:bg-[#16213A] border border-gray-200 dark:border-white/10 rounded-xl shadow-lg overflow-hidden max-h-56 overflow-y-auto">
          {results.map((place) => (
            <button
              key={place.place_id}
              type="button"
              onClick={() => handleSelect(place)}
              className="block w-full text-left px-4 py-2.5 text-xs text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-white/5 border-b border-gray-100 dark:border-white/5 last:border-0"
            >
              {place.display_name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
