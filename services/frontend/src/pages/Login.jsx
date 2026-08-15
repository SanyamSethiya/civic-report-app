import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await api.post("/auth/login", form);
      login(res.data.token, res.data.user);
      navigate("/home");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-md mx-auto px-5 py-16">
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-3xl border border-gray-200 p-8 shadow-sm"
      >
        <h1 className="font-display font-bold text-2xl text-ink-navy mb-1">Welcome back</h1>
        <p className="text-gray-500 text-sm mb-6">Sign in to report or manage issues.</p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Email</span>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="form-input"
              placeholder="you@example.com"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Password</span>
            <input
              type="password"
              required
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="form-input"
              placeholder="Your password"
            />
          </label>

          {error && <p className="text-sm text-status-pending">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="bg-ink-navy text-white rounded-full py-3 font-semibold hover:bg-ink-navy/90 transition-colors disabled:opacity-60"
          >
            {loading ? "Signing in…" : "Sign in"}
          </button>
        </form>

        <p className="text-sm text-gray-500 mt-6 text-center">
          Don't have an account? <Link to="/signup" className="text-signal-amber font-semibold">Sign up</Link>
        </p>
      </motion.div>

      <style>{`
        .form-input {
          border: 1px solid #E5E7EB;
          border-radius: 12px;
          padding: 12px 14px;
          font-size: 0.9rem;
          outline: none;
          transition: border-color 0.15s ease;
        }
        .form-input:focus { border-color: #F2A93B; }
      `}</style>
    </div>
  );
}
