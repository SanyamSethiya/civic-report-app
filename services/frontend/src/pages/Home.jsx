import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

export default function Home() {
  const { user } = useAuth();
  const [profileData, setProfileData] = useState(null);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    if (!user) return;
    if (user.role === "citizen") {
      api.get("/users/profile").then((res) => setProfileData(res.data));
    } else {
      api.get("/issues/stats").then((res) => setStats(res.data));
    }
  }, [user]);

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-5 py-20 text-center">
        <p className="text-gray-500 mb-4">Sign in to see your home dashboard.</p>
        <Link to="/login" className="bg-ink-navy text-white px-6 py-3 rounded-full font-semibold">Sign in</Link>
      </div>
    );
  }

  if (user.role === "staff") {
    return (
      <div className="max-w-4xl mx-auto px-5 py-12">
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="font-display font-bold text-3xl text-ink-navy dark:text-white mb-2">
            Welcome back, {user.name.split(" ")[0]}.
          </h1>
          <p className="text-gray-500 mb-8">Here's what needs your attention today.</p>

          {stats && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
              <StatCard label="Total" value={stats.total} />
              <StatCard label="Pending" value={stats.pending} colorClass="text-status-pending" />
              <StatCard label="In progress" value={stats.inProgress} colorClass="text-[#B5780A]" />
              <StatCard label="Resolved" value={stats.resolved} colorClass="text-status-resolved" />
            </div>
          )}

          <Link to="/dashboard" className="bg-ink-navy text-white px-6 py-3 rounded-full font-semibold inline-block">
            Go to staff dashboard →
          </Link>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-5 py-12">
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="font-display font-bold text-3xl text-ink-navy dark:text-white mb-2">
          Welcome back, {user.name.split(" ")[0]}.
        </h1>

        {profileData && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-signal-amber/10 border border-signal-amber/30 rounded-2xl p-6 my-6"
          >
            <p className="text-ink-navy dark:text-signal-amber italic">"{profileData.quote}"</p>
          </motion.div>
        )}

        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="bg-white dark:bg-[#16213A] rounded-2xl border border-gray-200 dark:border-white/10 p-6 text-center">
            <div className="font-display font-bold text-4xl text-signal-amber">
              {profileData?.user.points || 0}
            </div>
            <div className="text-xs text-gray-500 mt-1">Points earned</div>
          </div>
          <div className="bg-white dark:bg-[#16213A] rounded-2xl border border-gray-200 dark:border-white/10 p-6 text-center">
            <div className="font-display font-bold text-4xl text-ink-navy dark:text-white">
              {profileData?.reportCount || 0}
            </div>
            <div className="text-xs text-gray-500 mt-1">Issues reported</div>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link to="/report" className="bg-ink-navy text-white px-5 py-2.5 rounded-full text-sm font-semibold">
            Report an issue
          </Link>
          <Link to="/my-issues" className="border-2 border-ink-navy text-ink-navy dark:text-white dark:border-white/30 px-5 py-2.5 rounded-full text-sm font-semibold">
            Track my issues
          </Link>
          <Link to="/leaderboard" className="border-2 border-ink-navy text-ink-navy dark:text-white dark:border-white/30 px-5 py-2.5 rounded-full text-sm font-semibold">
            View leaderboard
          </Link>
        </div>
      </motion.div>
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
