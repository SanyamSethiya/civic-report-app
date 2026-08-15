import { useEffect, useState } from "react";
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

const STATUS_ORDER = ["pending", "in_progress", "resolved"];

// Only the next step forward is offered - enforced server-side too,
// so status can never be rolled back once advanced.
function nextStatusOptions(current) {
  const idx = STATUS_ORDER.indexOf(current);
  return STATUS_ORDER.slice(idx + 1);
}

export default function StaffDashboard() {
  const { user } = useAuth();
  const [issues, setIssues] = useState([]);
  const [stats, setStats] = useState(null);
  const [filter, setFilter] = useState("pending");
  const [noteDrafts, setNoteDrafts] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.role === "staff") loadData();
  }, [user]);

  function loadData() {
    setLoading(true);
    Promise.all([api.get("/issues"), api.get("/issues/stats")])
      .then(([issuesRes, statsRes]) => {
        setIssues(issuesRes.data.issues || []);
        setStats(statsRes.data);
      })
      .finally(() => setLoading(false));
  }

  async function handleAdvance(id, status) {
    try {
      await api.patch(`/issues/${id}/status`, {
        status,
        note: noteDrafts[id] || "",
      });
      loadData();
    } catch (err) {
      // could add a toast here
    }
  }

  if (!user) {
    return <div className="max-w-md mx-auto px-5 py-20 text-center text-gray-500">Please sign in.</div>;
  }
  if (user.role !== "staff") {
    return (
      <div className="max-w-md mx-auto px-5 py-20 text-center text-gray-500">
        This dashboard is only available to municipal staff accounts.
      </div>
    );
  }

  const filteredIssues = filter === "all" ? issues : issues.filter((i) => i.status === filter);

  return (
    <div className="max-w-5xl mx-auto px-5 py-8">
      <h1 className="font-display font-bold text-2xl md:text-3xl text-ink-navy dark:text-white mb-6">Staff dashboard</h1>

      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
          <StatCard label="Total" value={stats.total} />
          <StatCard label="Pending" value={stats.pending} colorClass="text-status-pending" />
          <StatCard label="In progress" value={stats.inProgress} colorClass="text-[#B5780A]" />
          <StatCard label="Resolved" value={stats.resolved} colorClass="text-status-resolved" />
        </div>
      )}

      <div className="flex gap-2 flex-wrap mb-5">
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

      <div className="flex flex-col gap-4">
        {filteredIssues.map((issue) => {
          const options = nextStatusOptions(issue.status);
          return (
            <motion.div
              key={issue._id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white dark:bg-[#16213A] rounded-2xl border border-gray-200 dark:border-white/10 p-5 grid md:grid-cols-3 gap-4"
            >
              <div className="md:col-span-1">
                {issue.photoUrl && (
                  <img src={issue.photoUrl} alt="" className="w-full h-32 object-cover rounded-xl mb-2" />
                )}
                <span className="text-sm font-semibold text-ink-navy dark:text-white block mb-1">
                  {CATEGORY_LABELS[issue.category]}
                </span>
                <StatusBadge status={issue.status} />
              </div>

              <div className="md:col-span-1">
                <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">{issue.description}</p>
                <p className="text-xs text-gray-400">
                  Reported by {issue.reportedBy?.name || "a citizen"} on{" "}
                  {new Date(issue.createdAt).toLocaleDateString()}
                </p>
                <p className="text-xs text-gray-400">👍 {issue.upvotes?.length || 0} upvotes</p>
                {issue.statusNote && (
                  <p className="text-xs text-gray-400 italic mt-1">Last note: "{issue.statusNote}"</p>
                )}
              </div>

              <div className="md:col-span-1 flex flex-col gap-2">
                {options.length === 0 ? (
                  <p className="text-xs text-status-resolved font-semibold">Resolved — no further action needed.</p>
                ) : (
                  <>
                    <textarea
                      rows={2}
                      placeholder="Add a note (e.g. progress update, or an issue you're facing)"
                      value={noteDrafts[issue._id] || ""}
                      onChange={(e) => setNoteDrafts({ ...noteDrafts, [issue._id]: e.target.value })}
                      className="text-xs border border-gray-200 dark:border-white/10 rounded-lg p-2 outline-none focus:border-signal-amber bg-transparent"
                    />
                    <div className="flex gap-2">
                      {options.map((opt) => (
                        <button
                          key={opt}
                          onClick={() => handleAdvance(issue._id, opt)}
                          className="flex-1 text-xs font-semibold px-3 py-2 rounded-lg bg-ink-navy text-white hover:bg-ink-navy/90"
                        >
                          Mark {opt.replace("_", " ")}
                        </button>
                      ))}
                    </div>
                    <p className="text-[10px] text-gray-400">Status moves forward only — cannot be reverted.</p>
                  </>
                )}
              </div>
            </motion.div>
          );
        })}
        {!loading && filteredIssues.length === 0 && (
          <p className="text-gray-400 text-sm">No issues in this category.</p>
        )}
      </div>
    </div>
  );
}

function StatCard({ label, value, colorClass = "text-ink-navy dark:text-white" }) {
  return (
    <div className="bg-white dark:bg-[#16213A] rounded-xl border border-gray-200 dark:border-white/10 p-4 text-center">
      <div className={`font-display font-bold text-2xl ${colorClass}`}>{value}</div>
      <div className="text-xs text-gray-500 mt-1">{label}</div>
    </div>
  );
}
