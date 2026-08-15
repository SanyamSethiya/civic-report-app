import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

export default function Signup() {
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "citizen", city: "", state: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await api.post("/auth/signup", form);
      login(res.data.token, res.data.user);
      navigate("/home");
    } catch (err) {
      setError(err.response?.data?.message || "Signup failed. Please try again.");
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
        <h1 className="font-display font-bold text-2xl text-ink-navy mb-1">Create your account</h1>
        <p className="text-gray-500 text-sm mb-6">Report issues and track them until they're fixed.</p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Field label="Full name">
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="form-input"
              placeholder="Jane Doe"
            />
          </Field>
          <Field label="Email">
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="form-input"
              placeholder="you@example.com"
            />
          </Field>
          <Field label="Password">
            <input
              type="password"
              required
              minLength={6}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="form-input"
              placeholder="At least 6 characters"
            />
          </Field>
          <Field label="I am a...">
            <select
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
              className="form-input"
            >
              <option value="citizen">Citizen reporting issues</option>
              <option value="staff">Municipal staff member</option>
            </select>
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="City (optional)">
              <input
                type="text"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="form-input"
                placeholder="e.g. Indore"
              />
            </Field>
            <Field label="State (optional)">
              <input
                type="text"
                value={form.state}
                onChange={(e) => setForm({ ...form, state: e.target.value })}
                className="form-input"
                placeholder="e.g. MP"
              />
            </Field>
          </div>

          {error && <p className="text-sm text-status-pending">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="bg-ink-navy text-white rounded-full py-3 font-semibold hover:bg-ink-navy/90 transition-colors disabled:opacity-60"
          >
            {loading ? "Creating account…" : "Create account"}
          </button>
        </form>

        <p className="text-sm text-gray-500 mt-6 text-center">
          Already have an account? <Link to="/login" className="text-signal-amber font-semibold">Sign in</Link>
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

function Field({ label, children }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{label}</span>
      {children}
    </label>
  );
}
