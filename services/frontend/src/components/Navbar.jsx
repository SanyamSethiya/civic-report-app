import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import NotificationBell from "./NotificationBell";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { dark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  function handleLogout() {
    logout();
    navigate("/");
  }

  const links = (
    <>
      <Link to="/map" className="nav-link" onClick={() => setMenuOpen(false)}>Live map</Link>
      <Link to="/report" className="nav-link" onClick={() => setMenuOpen(false)}>Report an issue</Link>
      {user?.role === "citizen" && (
        <>
          <Link to="/my-issues" className="nav-link" onClick={() => setMenuOpen(false)}>My issues</Link>
          <Link to="/leaderboard" className="nav-link" onClick={() => setMenuOpen(false)}>Leaderboard</Link>
        </>
      )}
      <Link to="/resolved" className="nav-link" onClick={() => setMenuOpen(false)}>Resolved</Link>
      {user?.role === "staff" && (
        <Link to="/dashboard" className="nav-link" onClick={() => setMenuOpen(false)}>Staff dashboard</Link>
      )}
      {user && (
        <Link to="/profile" className="nav-link" onClick={() => setMenuOpen(false)}>Profile</Link>
      )}
    </>
  );

  return (
    <nav className="sticky top-0 z-50 bg-ink-navy text-white">
      <div className="max-w-6xl mx-auto px-5 py-4 flex items-center justify-between">
        <Link to={user ? "/home" : "/"} className="font-display font-bold text-lg flex items-center gap-2">
          <span className="text-signal-amber">📍</span> FixMyStreet
        </Link>

        <div className="hidden md:flex items-center gap-5 text-sm font-medium">
          {links}
          <button onClick={toggleTheme} aria-label="Toggle dark mode" className="text-lg">
            {dark ? "☀️" : "🌙"}
          </button>
          {user && <NotificationBell />}
          {user ? (
            <button onClick={handleLogout} className="text-signal-amber font-semibold">
              Log out
            </button>
          ) : (
            <Link to="/login" className="bg-signal-amber text-ink-navy px-4 py-2 rounded-full font-semibold">
              Sign in
            </Link>
          )}
        </div>

        <div className="flex items-center gap-3 md:hidden">
          <button onClick={toggleTheme} aria-label="Toggle dark mode" className="text-lg">
            {dark ? "☀️" : "🌙"}
          </button>
          {user && <NotificationBell />}
          <button className="text-2xl" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu">
            {menuOpen ? "✕" : "☰"}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="md:hidden overflow-hidden border-t border-white/10"
          >
            <div className="flex flex-col gap-1 px-5 py-4 text-sm font-medium">
              {links}
              {user ? (
                <button onClick={handleLogout} className="text-left text-signal-amber font-semibold py-2">
                  Log out
                </button>
              ) : (
                <Link to="/login" className="text-signal-amber font-semibold py-2" onClick={() => setMenuOpen(false)}>
                  Sign in
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        .nav-link { color: rgba(255,255,255,0.85); transition: color 0.15s ease; padding: 8px 0; }
        .nav-link:hover { color: #F2A93B; }
      `}</style>
    </nav>
  );
}
