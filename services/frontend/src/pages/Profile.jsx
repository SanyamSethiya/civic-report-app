import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

export default function Profile() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    api.get("/users/profile").then((res) => {
      setData(res.data);
      setCity(res.data.user.city || "");
      setState(res.data.user.state || "");
    });
  }, []);

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await api.patch("/users/profile", { city, state });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } finally {
      setSaving(false);
    }
  }

  if (!user || !data) {
    return <div className="max-w-md mx-auto px-5 py-20 text-center text-gray-400">Loading…</div>;
  }

  return (
    <div className="max-w-2xl mx-auto px-5 py-10">
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center gap-4 mb-8">
          <div className="w-16 h-16 rounded-full bg-signal-amber flex items-center justify-center text-2xl font-bold text-ink-navy">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h1 className="font-display font-bold text-2xl text-ink-navy dark:text-white">{user.name}</h1>
            <span className="text-xs font-semibold uppercase tracking-wide px-2 py-1 rounded-full bg-signal-amber/15 text-signal-amber">
              {user.role === "staff" ? "Municipal staff account" : "Citizen account"}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="bg-white dark:bg-[#16213A] rounded-2xl border border-gray-200 dark:border-white/10 p-5 text-center">
            <div className="font-display font-bold text-3xl text-signal-amber">{user.points || 0}</div>
            <div className="text-xs text-gray-500 mt-1">Points earned</div>
          </div>
          <div className="bg-white dark:bg-[#16213A] rounded-2xl border border-gray-200 dark:border-white/10 p-5 text-center">
            <div className="font-display font-bold text-3xl text-ink-navy dark:text-white">{data.reportCount}</div>
            <div className="text-xs text-gray-500 mt-1">Issues reported</div>
          </div>
        </div>

        <div className="bg-signal-amber/10 border border-signal-amber/30 rounded-2xl p-5 mb-8">
          <p className="text-sm text-ink-navy dark:text-signal-amber italic">"{data.quote}"</p>
        </div>

        <form onSubmit={handleSave} className="bg-white dark:bg-[#16213A] rounded-2xl border border-gray-200 dark:border-white/10 p-6">
          <h2 className="font-display font-semibold text-lg text-ink-navy dark:text-white mb-4">
            Location (for the leaderboard)
          </h2>
          <div className="grid sm:grid-cols-2 gap-4 mb-4">
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">City</span>
              <input value={city} onChange={(e) => setCity(e.target.value)} className="form-input" placeholder="e.g. Indore" />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">State</span>
              <input value={state} onChange={(e) => setState(e.target.value)} className="form-input" placeholder="e.g. Madhya Pradesh" />
            </label>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="bg-ink-navy text-white rounded-full px-6 py-2.5 text-sm font-semibold hover:bg-ink-navy/90 transition-colors disabled:opacity-60"
          >
            {saving ? "Saving…" : saved ? "Saved ✓" : "Save"}
          </button>
        </form>
      </motion.div>

      <style>{`
        .form-input {
          border: 1px solid #E5E7EB;
          border-radius: 12px;
          padding: 12px 14px;
          font-size: 0.9rem;
          outline: none;
        }
        .form-input:focus { border-color: #F2A93B; }
      `}</style>
    </div>
  );
}
