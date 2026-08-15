import { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import api from "../api/axios";

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const ref = useRef(null);

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000); // poll every 30s
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    function handleClickOutside(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function fetchNotifications() {
    api
      .get("/notifications")
      .then((res) => {
        setNotifications(res.data.notifications || []);
        setUnreadCount(res.data.unreadCount || 0);
      })
      .catch(() => {});
  }

  async function handleOpen() {
    setOpen((o) => !o);
    if (unreadCount > 0) {
      await api.patch("/notifications/read-all");
      setUnreadCount(0);
    }
  }

  return (
    <div className="relative" ref={ref}>
      <button onClick={handleOpen} className="relative text-lg" aria-label="Notifications">
        🔔
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-status-pending text-white text-[10px] rounded-full w-4 h-4 flex items-center justify-center">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="absolute right-0 mt-3 w-80 bg-white dark:bg-[#16213A] border border-gray-200 dark:border-white/10 rounded-2xl shadow-lg overflow-hidden z-50"
          >
            <div className="px-4 py-3 border-b border-gray-200 dark:border-white/10 text-sm font-semibold text-ink-navy dark:text-signal-amber">
              Notifications
            </div>
            <div className="max-h-80 overflow-y-auto">
              {notifications.length === 0 && (
                <p className="text-xs text-gray-400 px-4 py-6 text-center">No notifications yet.</p>
              )}
              {notifications.map((n) => (
                <Link
                  key={n._id}
                  to={`/map?issueId=${n.issue}`}
                  onClick={() => setOpen(false)}
                  className="block px-4 py-3 text-xs text-gray-600 dark:text-gray-300 border-b border-gray-100 dark:border-white/5 hover:bg-gray-50 dark:hover:bg-white/5"
                >
                  {n.message}
                  <div className="text-[10px] text-gray-400 mt-1">
                    {new Date(n.createdAt).toLocaleString()}
                  </div>
                </Link>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
