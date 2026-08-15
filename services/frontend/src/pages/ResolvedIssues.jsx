import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import api from "../api/axios";

const CATEGORY_LABELS = {
  pothole: "🕳️ Pothole",
  streetlight: "💡 Streetlight",
  water_leak: "💧 Water leak",
  garbage: "🗑️ Garbage",
  other: "📌 Other",
};

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export default function ResolvedIssues() {
  const navigate = useNavigate();
  const currentYear = new Date().getFullYear();
  const [year, setYear] = useState(String(currentYear));
  const [month, setMonth] = useState("");
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const params = {};
    if (year) params.year = year;
    if (month) params.month = month;
    api
      .get("/issues/resolved", { params })
      .then((res) => setIssues(res.data.issues || []))
      .finally(() => setLoading(false));
  }, [year, month]);

  function goToMap(issue) {
    navigate(`/map?lat=${issue.location.coordinates[1]}&lng=${issue.location.coordinates[0]}`);
  }

  const yearOptions = Array.from({ length: 5 }, (_, i) => currentYear - i);

  return (
    <div className="max-w-4xl mx-auto px-5 py-10">
      <h1 className="font-display font-bold text-2xl md:text-3xl text-ink-navy dark:text-white mb-2">
        Resolved issues archive
      </h1>
      <p className="text-gray-500 text-sm mb-6">
        Full history of fixed issues — kept here even after their map pin disappears.
      </p>

      <div className="flex gap-3 mb-6">
        <select value={year} onChange={(e) => setYear(e.target.value)} className="form-input">
          {yearOptions.map((y) => (
            <option key={y} value={y}>{y}</option>
          ))}
        </select>
        <select value={month} onChange={(e) => setMonth(e.target.value)} className="form-input">
          <option value="">All months</option>
          {MONTHS.map((m, i) => (
            <option key={m} value={i + 1}>{m}</option>
          ))}
        </select>
      </div>

      {loading && <p className="text-gray-400 text-sm">Loading…</p>}

      <div className="grid sm:grid-cols-2 gap-4">
        {issues.map((issue) => (
          <motion.div
            key={issue._id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            onClick={() => goToMap(issue)}
            className="bg-white dark:bg-[#16213A] rounded-2xl border border-status-resolved/30 p-4 cursor-pointer hover:shadow-md transition-shadow"
          >
            <div className="flex justify-between items-start mb-2">
              <span className="text-sm font-semibold text-ink-navy dark:text-white">
                {CATEGORY_LABELS[issue.category]}
              </span>
              <span className="status-pill resolved">✓ Resolved</span>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-300 mb-2 line-clamp-2">{issue.description}</p>
            {issue.resolutionNote && (
              <p className="text-xs text-gray-400 italic mb-2">"{issue.resolutionNote}"</p>
            )}
            <div className="text-xs text-gray-400 flex justify-between">
              <span>Reported {new Date(issue.createdAt).toLocaleDateString()}</span>
              <span>Resolved {new Date(issue.resolvedAt).toLocaleDateString()}</span>
            </div>
          </motion.div>
        ))}
        {!loading && issues.length === 0 && (
          <p className="text-gray-400 text-sm col-span-2 text-center py-10">
            No resolved issues in this period.
          </p>
        )}
      </div>

      <style>{`
        .form-input {
          border: 1px solid #E5E7EB;
          border-radius: 12px;
          padding: 8px 14px;
          font-size: 0.85rem;
          outline: none;
        }
      `}</style>
    </div>
  );
}
