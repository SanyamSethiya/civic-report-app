import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import LocationPicker from "../components/LocationPicker";

const CATEGORIES = [
  { value: "pothole", label: "🕳️ Pothole" },
  { value: "streetlight", label: "💡 Broken streetlight" },
  { value: "water_leak", label: "💧 Water leak" },
  { value: "garbage", label: "🗑️ Garbage overflow" },
  { value: "other", label: "📌 Other" },
];

export default function ReportIssue() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [category, setCategory] = useState("pothole");
  const [description, setDescription] = useState("");
  const [photo, setPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [location, setLocation] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  function handlePhotoChange(e) {
    const file = e.target.files[0];
    if (file) {
      setPhoto(file);
      setPhotoPreview(URL.createObjectURL(file));
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!location) {
      setError("Please set the issue's location first, using GPS or the map.");
      return;
    }
    if (!description.trim()) {
      setError("Please add a short description of the issue.");
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("category", category);
      formData.append("description", description);
      formData.append("latitude", location.lat);
      formData.append("longitude", location.lng);
      formData.append("source", location.source);
      if (photo) formData.append("photo", photo);

      await api.post("/issues", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setSuccess(true);
      setTimeout(() => navigate("/map"), 1500);
    } catch (err) {
      setError(err.response?.data?.message || "Could not submit the report. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-5 py-20 text-center">
        <p className="text-gray-600 mb-4">Sign in to report an issue.</p>
        <Link to="/login" className="bg-ink-navy text-white px-6 py-3 rounded-full font-semibold">
          Sign in
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto px-5 py-12">
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="font-display font-bold text-3xl text-ink-navy mb-2">Report an issue</h1>
        <p className="text-gray-500 mb-8">
          A photo and location help municipal staff find and fix it faster.
        </p>

        {success ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-status-resolved/10 border border-status-resolved rounded-2xl p-6 text-center"
          >
            <div className="text-3xl mb-2">✅</div>
            <p className="font-semibold text-status-resolved">Thank you for contributing to a better city!</p>
            <p className="text-sm text-gray-500 mt-1">Your report is live and you've earned points. Redirecting to the live map…</p>
          </motion.div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-6">
            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2 block">
                Category
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {CATEGORIES.map((c) => (
                  <button
                    type="button"
                    key={c.value}
                    onClick={() => setCategory(c.value)}
                    className={`rounded-xl border-2 px-3 py-3 text-sm font-medium text-left transition-colors ${
                      category === c.value
                        ? "border-signal-amber bg-signal-amber/10 text-ink-navy"
                        : "border-gray-200 text-gray-600 hover:border-gray-300"
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2 block">
                Description
              </label>
              <textarea
                required
                rows={3}
                maxLength={500}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="e.g. Large pothole in the middle of the road, dangerous for two-wheelers."
                className="w-full border border-gray-200 rounded-xl p-3 text-sm outline-none focus:border-signal-amber"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2 block">
                Photo (optional)
              </label>
              <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handlePhotoChange} />
              {photoPreview && (
                <img src={photoPreview} alt="Preview" className="mt-3 w-full h-44 object-cover rounded-xl" />
              )}
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2 block">
                Location
              </label>
              <LocationPicker onLocationChange={setLocation} />
            </div>

            {error && <p className="text-sm text-status-pending">{error}</p>}

            <button
              type="submit"
              disabled={submitting}
              className="bg-ink-navy text-white rounded-full py-3 font-semibold hover:bg-ink-navy/90 transition-colors disabled:opacity-60"
            >
              {submitting ? "Submitting…" : "Submit report"}
            </button>
          </form>
        )}
      </motion.div>
    </div>
  );
}
