import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

export default function Leaderboard() {
  const { user } = useAuth();
  const [leaders, setLeaders] = useState([]);
  const [scope, setScope] = useState("national"); // national | state | city
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadLeaders();
  }, [scope]);

  function loadLeaders() {
    setLoading(true);
    const params = {};
    if (scope === "city" && user?.city) params.city = user.city;
    if (scope === "state" && user?.state) params.state = user.state;

    api
      .get("/users/leaderboard", { params })
      .then((res) => setLeaders(res.data.leaders || []))
      .finally(() => setLoading(false));
  }

  const scopeDisabled = (s) => s !== "national" && !user?.[s];

  return (
    <div className="max-w-3xl mx-auto px-5 py-10">
      <h1 className="font-display font-bold text-2xl md:text-3xl text-ink-navy dark:text-white mb-2">
        Leaderboard
      </h1>
      <p className="text-gray-500 text-sm mb-6">Top contributors making their city better.</p>

      <div className="flex gap-2 mb-6">
        {[
          { key: "national", label: "🇮🇳 India" },
          { key: "state", label: "State" },
          { key: "city", label: "City" },
        ].map((s) => (
          <button
            key={s.key}
            onClick={() => setScope(s.key)}
            disabled={scopeDisabled(s.key)}
            title={scopeDisabled(s.key) ? "Set your city/state in Profile first" : ""}
            className={`text-sm font-semibold px-4 py-2 rounded-full border transition-colors disabled:opacity-40 ${
              scope === s.key
                ? "bg-ink-navy text-white border-ink-navy"
                : "border-gray-200 dark:border-white/10 text-gray-600 dark:text-gray-300"
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      {loading && <p className="text-gray-400 text-sm">Loading…</p>}

      <div className="flex flex-col gap-2">
        {leaders.map((leader, i) => (
          <motion.div
            key={leader._id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.03 }}
            className={`flex items-center gap-4 rounded-xl p-4 border ${
              i < 3
                ? "bg-signal-amber/10 border-signal-amber/30"
                : "bg-white dark:bg-[#16213A] border-gray-200 dark:border-white/10"
            }`}
          >
            <span className="font-display font-bold text-lg w-8 text-center text-ink-navy dark:text-white">
              {i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : i + 1}
            </span>
            <div className="flex-1">
              <div className="font-semibold text-sm text-ink-navy dark:text-white">{leader.name}</div>
              <div className="text-xs text-gray-500">
                {[leader.city, leader.state].filter(Boolean).join(", ") || "Location not set"}
              </div>
            </div>
            <span className="font-display font-bold text-signal-amber">{leader.points} pts</span>
          </motion.div>
        ))}
        {!loading && leaders.length === 0 && (
          <p className="text-gray-400 text-sm text-center py-10">No contributors in this scope yet.</p>
        )}
      </div>
    </div>
  );
}
