import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import api from "../api/axios";

export default function Landing() {
  const [counts, setCounts] = useState({ pending: 0, inProgress: 0, resolved: 0, total: 0 });

  useEffect(() => {
    // Stats endpoint requires staff auth, so for the public homepage we just
    // fetch a light-weight public issue count instead.
    api
      .get("/issues")
      .then((res) => {
        const issues = res.data.issues || [];
        setCounts({
          pending: issues.filter((i) => i.status === "pending").length,
          inProgress: issues.filter((i) => i.status === "in_progress").length,
          resolved: issues.filter((i) => i.status === "resolved").length,
          total: issues.length,
        });
      })
      .catch(() => {});
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-5">
      <section className="pt-16 pb-10 md:pt-24 md:pb-16 grid md:grid-cols-2 gap-10 items-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <span className="inline-block text-xs font-semibold tracking-wide uppercase text-signal-amber mb-4">
            Community infrastructure reporting
          </span>
          <h1 className="font-display font-bold text-4xl md:text-5xl text-ink-navy leading-tight mb-5">
            See something broken?<br />
            <span className="text-signal-amber">Put it on the map.</span>
          </h1>
          <p className="text-gray-600 text-lg mb-8 max-w-md">
            Report potholes, broken streetlights, and water leaks in seconds.
            Track every issue until your municipal team marks it fixed.
          </p>
          <div className="flex flex-wrap gap-4">
            <Link
              to="/report"
              className="bg-ink-navy text-white px-6 py-3 rounded-full font-semibold hover:bg-ink-navy/90 transition-colors"
            >
              Report an issue
            </Link>
            <Link
              to="/map"
              className="border-2 border-ink-navy text-ink-navy px-6 py-3 rounded-full font-semibold hover:bg-ink-navy hover:text-white transition-colors"
            >
              View live map
            </Link>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.15 }}
          className="relative"
        >
          <div className="relative bg-white rounded-3xl border border-gray-200 p-6 shadow-lg">
            <div className="flex items-center gap-2 mb-4">
              <span className="status-dot pending"></span>
              <span className="status-dot in_progress"></span>
              <span className="status-dot resolved"></span>
              <span className="text-xs text-gray-400 ml-auto">Live from India</span>
            </div>
            <div className="grid grid-cols-3 gap-3 text-center">
              <StatBlock label="Pending" value={counts.pending} colorClass="text-status-pending" />
              <StatBlock label="In progress" value={counts.inProgress} colorClass="text-[#B5780A]" />
              <StatBlock label="Resolved" value={counts.resolved} colorClass="text-status-resolved" />
            </div>
          </div>
          <div className="absolute -z-10 -top-6 -right-6 w-32 h-32 bg-signal-amber/20 rounded-full blur-2xl"></div>
        </motion.div>
      </section>

      <section className="py-14 border-t border-gray-200">
        <h2 className="font-display font-bold text-2xl text-ink-navy mb-8 text-center">
          How it works
        </h2>
        <div className="grid md:grid-cols-3 gap-6">
          <HowItWorksCard
            emoji="📸"
            title="Snap and pin"
            body="Take a photo, and we'll auto-detect your location — or drop a pin manually if you're reporting from elsewhere."
          />
          <HowItWorksCard
            emoji="🗺️"
            title="It goes on the map"
            body="Your report appears instantly on the public map, visible to your neighbors and municipal staff."
          />
          <HowItWorksCard
            emoji="✅"
            title="Track it to resolution"
            body="Municipal staff update the status as work progresses, right through to resolved."
          />
        </div>
      </section>
    </div>
  );
}

function StatBlock({ label, value, colorClass }) {
  return (
    <div>
      <div className={`font-display font-bold text-3xl ${colorClass}`}>{value}</div>
      <div className="text-xs text-gray-500 mt-1">{label}</div>
    </div>
  );
}

function HowItWorksCard({ emoji, title, body }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.5 }}
      className="bg-white rounded-2xl border border-gray-200 p-6"
    >
      <div className="text-3xl mb-3">{emoji}</div>
      <h3 className="font-display font-semibold text-lg text-ink-navy mb-2">{title}</h3>
      <p className="text-gray-600 text-sm">{body}</p>
    </motion.div>
  );
}
