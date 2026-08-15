import { useState, useCallback } from "react";
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from "react-leaflet";
import L from "leaflet";
import { motion, AnimatePresence } from "framer-motion";
import LocationSearchBar from "./LocationSearchBar";

const pinIcon = L.divIcon({
  className: "custom-pin",
  html: `<div class="pin-drop-animate" style="position:relative;">
      <span class="pin-ripple"></span>
      <svg width="30" height="30" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 2C7.6 2 4 5.6 4 10c0 6 8 12 8 12s8-6 8-12c0-4.4-3.6-8-8-8z" fill="#F2A93B" stroke="#0F1B2D" stroke-width="1"/>
        <circle cx="12" cy="10" r="3" fill="#0F1B2D"/>
      </svg>
    </div>`,
  iconSize: [30, 30],
  iconAnchor: [15, 30],
});

function ClickHandler({ onPick }) {
  useMapEvents({
    click(e) {
      onPick([e.latlng.lat, e.latlng.lng]);
    },
  });
  return null;
}

// Flies the map to a new center whenever `target` changes - this is what
// makes "search and jump" work instead of manually dragging the map.
function FlyToTarget({ target }) {
  const map = useMap();
  if (target) {
    map.flyTo(target, 17, { duration: 0.9 });
  }
  return null;
}

const DEFAULT_CENTER = [28.6139, 77.209]; // fallback: New Delhi, if geolocation is denied

export default function LocationPicker({ onLocationChange }) {
  const [mode, setMode] = useState(null); // "gps" | "manual"
  const [position, setPosition] = useState(null);
  const [flyTarget, setFlyTarget] = useState(null);
  const [error, setError] = useState("");
  const [locating, setLocating] = useState(false);

  const handleUseGPS = useCallback(() => {
    setError("");
    setLocating(true);
    setMode("gps");

    if (!navigator.geolocation) {
      setError("Your browser doesn't support geolocation. Try picking your location on the map instead.");
      setLocating(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = [pos.coords.latitude, pos.coords.longitude];
        setPosition(coords);
        setFlyTarget(coords);
        onLocationChange({ lat: coords[0], lng: coords[1], source: "gps" });
        setLocating(false);
      },
      () => {
        setError("Couldn't get your location. You can pick it manually on the map below instead.");
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  }, [onLocationChange]);

  const handleManualPick = useCallback(
    (coords) => {
      setPosition(coords);
      onLocationChange({ lat: coords[0], lng: coords[1], source: "manual" });
    },
    [onLocationChange]
  );

  const handleSearchSelect = useCallback(
    (place) => {
      const coords = [place.lat, place.lng];
      setFlyTarget(coords);
      setPosition(coords);
      onLocationChange({ lat: place.lat, lng: place.lng, source: "manual" });
    },
    [onLocationChange]
  );

  return (
    <div>
      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <button
          type="button"
          onClick={handleUseGPS}
          className={`flex-1 rounded-xl border-2 px-4 py-3 text-sm font-semibold transition-colors ${
            mode === "gps"
              ? "border-signal-amber bg-signal-amber/10 text-ink-navy dark:text-signal-amber"
              : "border-gray-200 dark:border-white/10 text-gray-600 dark:text-gray-300 hover:border-gray-300"
          }`}
        >
          📍 Use my current location
        </button>
        <button
          type="button"
          onClick={() => setMode("manual")}
          className={`flex-1 rounded-xl border-2 px-4 py-3 text-sm font-semibold transition-colors ${
            mode === "manual"
              ? "border-signal-amber bg-signal-amber/10 text-ink-navy dark:text-signal-amber"
              : "border-gray-200 dark:border-white/10 text-gray-600 dark:text-gray-300 hover:border-gray-300"
          }`}
        >
          🗺️ Pick location on map
        </button>
      </div>

      <AnimatePresence>
        {error && (
          <motion.p
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="text-sm text-status-pending mb-3"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>

      {locating && <p className="text-sm text-gray-500 mb-3">Finding your location…</p>}

      {mode === "manual" && (
        <div className="mb-3">
          <LocationSearchBar
            onSelect={handleSearchSelect}
            placeholder="Search a place, then fine-tune by tapping the map…"
          />
          <p className="text-xs text-gray-500 mt-2">
            Search jumps the map straight there — no need to drag around. You can still tap the map to fine-tune the exact pin.
          </p>
        </div>
      )}

      {mode && (
        <div className="rounded-2xl overflow-hidden border border-gray-200 dark:border-white/10" style={{ height: "280px" }}>
          <MapContainer
            center={position || DEFAULT_CENTER}
            zoom={position ? 16 : 12}
            preferCanvas={true}
            style={{ height: "100%", width: "100%" }}
          >
            <TileLayer
              url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
              attribution='&copy; OpenStreetMap contributors &copy; CARTO'
            />
            {mode === "manual" && <ClickHandler onPick={handleManualPick} />}
            {flyTarget && <FlyToTarget target={flyTarget} />}
            {position && <Marker position={position} icon={pinIcon} />}
          </MapContainer>
        </div>
      )}

      {position && (
        <p className="text-xs text-gray-500 mt-2">
          Pin set at {position[0].toFixed(5)}, {position[1].toFixed(5)}
        </p>
      )}
    </div>
  );
}
