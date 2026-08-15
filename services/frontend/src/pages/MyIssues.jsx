import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import StatusBadge from "../components/StatusBadge";

const CATEGORY_LABELS = {
  pothole: "🕳️ Pothole",
  streetlight: "💡 Streetlight",
  water_leak: "💧 Water leak",
  garbage: "🗑️ Garbage",
  other: "📌 Other",
};

export default function MyIssues() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [issues, setIssues] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    setLoading(true);
    api
      .get("/issues/mine", { params: { mine: "true" } })
      .then((res) => setIssues(res.data.issues || []))
      .finally(() => setLoading(false));
  }, [user]);

  const filtered = filter === "all" ? issues : issues.filter((i) => i.status === filter);

  function goToMap(issue) {
    navigate(`/map?lat=${issue.location.coordinates[1]}&lng=${issue.location.coordinates[0]}`);
  }

  if (!user) {
    return <div className="max-w-md mx-auto px-5 py-20 text-center text-gray-400">Please sign in to view your issues.</div>;
  }

  return (
    <div className="max-w-4xl mx-auto px-5 py-10">
      <h1 className="font-display font-bold text-2xl md:text-3xl text-ink-navy dark:text-white mb-6">
        My reported issues
      </h1>

      <div className="flex gap-2 flex-wrap mb-6">
        {["all", "pending", "in_progress", "resolved"].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`text-xs font-semibold px-3 py-1.5 rounded-full border transition-colors ${
              filter === f
                ? "bg-ink-navy text-white border-ink-navy"
                : "border-gray-200 dark:border-white/10 text-gray-600 dark:text-gray-300"
            }`}
          >
            {f === "all" ? "All" : f.replace("_", " ")}
          </button>
        ))}
      </div>

      {loading && <p className="text-gray-400 text-sm">Loading…</p>}

      <div className="grid sm:grid-cols-2 gap-4">
        {filtered.map((issue) => (
          <motion.div
            key={issue._id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            onClick={() => goToMap(issue)}
            className="bg-white dark:bg-[#16213A] rounded-2xl border border-gray-200 dark:border-white/10 p-4 cursor-pointer hover:shadow-md transition-shadow"
          >
            {issue.photoUrl && (
              <img src={issue.photoUrl} alt="" className="w-full h-32 object-cover rounded-xl mb-3" />
            )}
            <div className="flex justify-between items-start mb-2">
              <span className="text-sm font-semibold text-ink-navy dark:text-white">
                {CATEGORY_LABELS[issue.category]}
              </span>
              <StatusBadge status={issue.status} />
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-300 mb-2 line-clamp-2">{issue.description}</p>
            {issue.statusNote && (
              <p className="text-xs text-gray-400 italic mb-2">Municipal note: "{issue.statusNote}"</p>
            )}
            <div className="text-xs text-gray-400 flex justify-between">
              <span>Reported {new Date(issue.createdAt).toLocaleDateString()}</span>
              {issue.resolvedAt && <span>Resolved {new Date(issue.resolvedAt).toLocaleDateString()}</span>}
            </div>
          </motion.div>
        ))}
        {!loading && filtered.length === 0 && (
          <p className="text-gray-400 text-sm col-span-2 text-center py-10">No issues in this category yet.</p>
        )}
      </div>
    </div>
  );
}
