import { motion } from "framer-motion";
import StatusBadge from "./StatusBadge";

const CATEGORY_LABELS = {
  pothole: "🕳️ Pothole",
  streetlight: "💡 Streetlight",
  water_leak: "💧 Water leak",
  garbage: "🗑️ Garbage",
  other: "📌 Other",
};

export default function IssueCard({ issue, onUpvote, onClick }) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -3 }}
      onClick={onClick}
      className="bg-white rounded-2xl border border-gray-200 p-4 cursor-pointer transition-shadow hover:shadow-md"
    >
      <div className="flex justify-between items-start mb-2">
        <span className="text-sm font-semibold text-ink-navy">
          {CATEGORY_LABELS[issue.category] || issue.category}
        </span>
        <StatusBadge status={issue.status} />
      </div>

      {issue.photoUrl && (
        <img
          src={issue.photoUrl}
          alt={issue.category}
          className="w-full h-36 object-cover rounded-xl mb-3"
        />
      )}

      <p className="text-sm text-gray-600 mb-3 line-clamp-2">{issue.description}</p>

      <div className="flex items-center justify-between text-xs text-gray-400">
        <span>{new Date(issue.createdAt).toLocaleDateString()}</span>
        {onUpvote && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onUpvote(issue._id);
            }}
            className="flex items-center gap-1 text-gray-500 hover:text-signal-amber font-medium"
          >
            👍 {issue.upvotes?.length || 0}
          </button>
        )}
      </div>
    </motion.div>
  );
}
