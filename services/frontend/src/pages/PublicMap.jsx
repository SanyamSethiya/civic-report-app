import { useEffect, useState, useMemo, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import MarkerClusterGroup from "react-leaflet-cluster";
import L from "leaflet";
import { motion } from "framer-motion";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import StatusBadge from "../components/StatusBadge";
import LocationSearchBar from "../components/LocationSearchBar";

const STATUS_COLORS = {
  pending: "#D6483F",
  in_progress: "#E8A93B",
  resolved: "#1F9D6D",
};

function pinIconFor(status) {
  const color = STATUS_COLORS[status] || "#0F1B2D";
  return L.divIcon({
    className: "custom-pin",
    html: `<div class="pin-drop-animate">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M12 2C7.6 2 4 5.6 4 10c0 6 8 12 8 12s8-6 8-12c0-4.4-3.6-8-8-8z" fill="${color}" stroke="#0F1B2D" stroke-width="1"/>
          <circle cx="12" cy="10" r="3" fill="white"/>
        </svg>
      </div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 28],
  });
}

const DEFAULT_CENTER = [28.6139, 77.209];

const CATEGORY_LABELS = {
  pothole: "🕳️ Pothole",
  streetlight: "💡 Streetlight",
  water_leak: "💧 Water leak",
  garbage: "🗑️ Garbage",
  other: "📌 Other",
};

// Flies the map to a target location once (e.g. from search, or a
// notification/leaderboard deep-link) without re-triggering on every render.
function FlyToOnce({ target }) {
  const map = useMap();
  const done = useRef(false);
  if (target && !done.current) {
    map.flyTo(target, 17, { duration: 1 });
    done.current = true;
  }
  return null;
}

export default function PublicMap() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const [issues, setIssues] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [flyTarget, setFlyTarget] = useState(null);

  useEffect(() => {
    fetchIssues();
  }, []);

  // Deep-link support: /map?issueId=... (from notifications) or /map?lat=&lng= (from leaderboard/my-issues)
  useEffect(() => {
    const lat = searchParams.get("lat");
    const lng = searchParams.get("lng");
    if (lat && lng) {
      setFlyTarget([parseFloat(lat), parseFloat(lng)]);
    } else {
      const issueId = searchParams.get("issueId");
      if (issueId && issues.length > 0) {
        const target = issues.find((i) => i._id === issueId);
        if (target) {
          setFlyTarget([target.location.coordinates[1], target.location.coordinates[0]]);
        }
      }
    }
  }, [searchParams, issues]);

  function fetchIssues() {
    setLoading(true);
    api
      .get("/issues", { params: { hideOldResolved: "true" } })
      .then((res) => setIssues(res.data.issues || []))
      .finally(() => setLoading(false));
  }

  async function handleUpvote(id) {
    if (!user) return;
    try {
      await api.post(`/issues/${id}/upvote`);
      fetchIssues();
    } catch (err) {
      // non-critical, ignore
    }
  }

  function handleSearchSelect(place) {
    setFlyTarget([place.lat, place.lng]);
  }

  const filteredIssues = useMemo(() => {
    if (filter === "all") return issues;
    return issues.filter((i) => i.status === filter);
  }, [issues, filter]);

  return (
    <div className="max-w-6xl mx-auto px-5 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
        <div>
          <h1 className="font-display font-bold text-2xl md:text-3xl text-ink-navy dark:text-white">
            Live issue map
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            {filteredIssues.length} issue(s) shown · resolved pins clear after 7 days
          </p>
        </div>
        <div className="flex gap-2 flex-wrap">
          {["all", "pending", "in_progress", "resolved"].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`text-xs font-semibold px-3 py-1.5 rounded-full border transition-colors ${
                filter === f
                  ? "bg-ink-navy text-white border-ink-navy"
                  : "border-gray-200 dark:border-white/10 text-gray-600 dark:text-gray-300 hover:border-gray-300"
              }`}
            >
              {f === "all" ? "All" : f.replace("_", " ")}
            </button>
          ))}
        </div>
      </div>

      <div className="mb-5 max-w-md">
        <LocationSearchBar onSelect={handleSearchSelect} placeholder="Jump to a place on the map…" />
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <div className="md:col-span-2 rounded-2xl overflow-hidden border border-gray-200 dark:border-white/10" style={{ height: "500px" }}>
          <MapContainer center={DEFAULT_CENTER} zoom={12} preferCanvas={true} style={{ height: "100%", width: "100%" }}>
            <TileLayer
              url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
              attribution='&copy; OpenStreetMap contributors &copy; CARTO'
            />
            {flyTarget && <FlyToOnce target={flyTarget} />}
            <MarkerClusterGroup chunkedLoading maxClusterRadius={50}>
              {filteredIssues.map((issue) => (
                <Marker
                  key={issue._id}
                  position={[issue.location.coordinates[1], issue.location.coordinates[0]]}
                  icon={pinIconFor(issue.status)}
                >
                  <Popup>
                    <div className="text-sm">
                      <strong>{CATEGORY_LABELS[issue.category]}</strong>
                      <p className="my-1">{issue.description}</p>
                      <StatusBadge status={issue.status} />
                      {issue.statusNote && (
                        <p className="text-xs text-gray-500 mt-2 italic">"{issue.statusNote}"</p>
                      )}
                    </div>
                  </Popup>
                </Marker>
              ))}
            </MarkerClusterGroup>
          </MapContainer>
        </div>

        <div className="flex flex-col gap-3 max-h-[500px] overflow-y-auto pr-1">
          {loading && <p className="text-gray-400 text-sm">Loading issues…</p>}
          {!loading && filteredIssues.length === 0 && (
            <p className="text-gray-400 text-sm">No issues reported yet in this category.</p>
          )}
          {filteredIssues.map((issue) => (
            <motion.div
              key={issue._id}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              onClick={() =>
                setFlyTarget([issue.location.coordinates[1], issue.location.coordinates[0]])
              }
              className="bg-white dark:bg-[#16213A] rounded-xl border border-gray-200 dark:border-white/10 p-3 cursor-pointer hover:shadow-md transition-shadow"
            >
              <div className="flex justify-between items-start mb-1">
                <span className="text-sm font-semibold text-ink-navy dark:text-white">
                  {CATEGORY_LABELS[issue.category]}
                </span>
                <StatusBadge status={issue.status} />
              </div>
              <p className="text-xs text-gray-500 line-clamp-2 mb-1">{issue.description}</p>
              {issue.statusNote && (
                <p className="text-xs text-gray-400 italic mb-2">Municipal note: "{issue.statusNote}"</p>
              )}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleUpvote(issue._id);
                }}
                disabled={!user}
                className="text-xs font-medium text-gray-500 hover:text-signal-amber disabled:opacity-40"
              >
                👍 {issue.upvotes?.length || 0} found this helpful
              </button>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
