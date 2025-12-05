// src/screens/Alerts.jsx
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { db } from "../firebase/firebase.js";
import {
  collection,
  onSnapshot,
  query,
  orderBy,
  deleteDoc,
  doc,
  getDoc,
} from "firebase/firestore";

function LocationIcon() {
  return (
    <svg
      className="w-4 h-4 text-teal-300 opacity-80"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <path d="M12 21s-6-5.2-6-10a6 6 0 0 1 12 0c0 4.8-6 10-6 10zm0 0z" />
      <circle cx="12" cy="11" r="2.5" />
    </svg>
  );
}

// Format timestamps
function timeAgo(ts) {
  if (!ts) return "—";
  const date = ts.toDate ? ts.toDate() : new Date(ts);
  const now = new Date();
  const diff = Math.floor((now - date) / 1000);

  if (diff < 60) return "Just now";
  if (diff < 3600) return Math.floor(diff / 60) + " min ago";
  if (diff < 86400) return Math.floor(diff / 3600) + " hr ago";
  return Math.floor(diff / 86400) + " days ago";
}

export default function Alerts() {
  const [alerts, setAlerts] = useState([]);

  // ============================================================
  // REAL-TIME ALERTS FETCH
  // ============================================================
  useEffect(() => {
    document.body.style.overflowX = "hidden";

    const q = query(collection(db, "alerts"), orderBy("timestamp", "desc"));

    const unsubscribe = onSnapshot(q, async (snap) => {
      const list = [];

      for (const d of snap.docs) {
        const a = d.data();

        // ---------- GET CAREGIVER NAME ----------
        let caregiverName = "Unknown Caregiver";
        if (a.caregiverId) {
          const cSnap = await getDoc(doc(db, "caregivers", a.caregiverId));
          if (cSnap.exists()) caregiverName = cSnap.data().name || caregiverName;
        }

        // ---------- GET DEVICE OWNER ----------
        let deviceName = a.deviceId || "Unknown Device";

        // Safe fallback for location string
        const locationText =
          a.location ||
          `${a.lat ?? "?"}, ${a.lng ?? "?"}`;

        list.push({
          id: d.id,
          caregiverName,
          deviceName,
          ...a,
          locationText,
        });
      }

      setAlerts(list);
    });

    return () => unsubscribe();
  }, []);

  // ============================================================
  // DELETE ALERT
  // ============================================================
  async function handleDelete(id) {
    if (!confirm("Delete this alert?")) return;
    await deleteDoc(doc(db, "alerts", id));
  }

  return (
    <div className="w-full min-h-screen text-white mx-auto pl-5 sm:pl-6 overflow-x-hidden">

      {/* Header */}
      <div className="mb-6">
        <h1 className="text-[38px] font-semibold tracking-tight text-teal-400 opacity-95">
          Alert Management
        </h1>
        <p className="text-sm text-white/40 mt-1 tracking-wide font-light">
          Monitor fall detection and emergency alerts.
        </p>
      </div>

      {/* Alert Stats */}
      <div className="mb-6">
        <div className="inline-flex">
          <div className="bg-[#0A162A]/35 border border-white/6 rounded-xl px-8 py-5 min-w-[130px] shadow-md">
            <p className="text-[12px] text-white/60 mb-2">Fall Alerts</p>
            <h2 className="text-3xl font-semibold text-teal-300 opacity-90">
              {alerts.length}
            </h2>
          </div>
        </div>
      </div>

      {/* Alert Cards */}
      <section className="flex flex-col gap-6 pb-10 w-full">
        {alerts.length === 0 && (
          <p className="text-white/40 text-sm pl-2">No fall alerts recorded.</p>
        )}

        {alerts.map((a, i) => (
          <motion.div
            key={a.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.07 }}
            whileHover={{ scale: 1.01 }}
            className="bg-[#0A162A]/45 border border-white/6 rounded-2xl p-6 shadow-[0_0_26px_rgba(0,0,0,0.2)] relative"
          >
            {/* Delete */}
            <button
              className="absolute top-5 right-5 bg-white/5 hover:bg-red-500/30 p-2.5 rounded-lg border border-white/10 transition"
              onClick={() => handleDelete(a.id)}
            >
              🗑️
            </button>

            {/* Header */}
            <div className="flex items-center gap-4 mb-5">
              <div className="bg-[#F87171]/20 rounded-xl p-3 shadow-[0_0_14px_rgba(248,113,113,0.5)]">
                <span className="text-xl">⚠️</span>
              </div>

              <div>
                <h2 className="text-[18px] font-medium text-teal-100 mb-[3px]">
                  Fall Detected — {a.deviceName}
                </h2>
                <span className="inline-flex items-center gap-2 bg-green-500/15 border border-green-500/25 px-3 py-[3px] rounded-full text-[10px] text-green-200/85">
                  ✅ Alert Delivered
                </span>
              </div>
            </div>

            {/* Info Row */}
            <div className="flex flex-wrap gap-8 text-[12px] text-white/55 font-light tracking-wide mb-4">

              <div>
                <span className="text-white/40 mr-1.5">Device:</span>
                <span className="text-teal-300 font-medium">{a.deviceName}</span>
              </div>

              <div>
                <span className="text-white/40 mr-1.5">Caregiver:</span>
                <span className="font-medium text-white/75">{a.caregiverName}</span>
              </div>

              <div>
                <span className="text-white/40 mr-1.5">Time:</span>
                <span className="font-medium text-white/75">{timeAgo(a.timestamp)}</span>
              </div>
            </div>

            {/* Location Box */}
            <div className="bg-[#101B33]/40 border border-white/8 rounded-xl px-5 py-3 w-full">
              <p className="text-[12px] text-white/60 mb-1">Location</p>

              <div className="flex items-center gap-2 text-teal-300 font-medium text-[13px]">
                <LocationIcon />
                <span>{a.locationText}</span>
              </div>

              <p className="text-[11px] text-white/40 mt-1">
                {a.lat && a.lng ? `${a.lat}, ${a.lng}` : "No GPS data"}
              </p>

              {/* 🔗 Map URL */}
              {(a.lat && a.lng) && (
                <>
                  <a
                    href={`https://www.google.com/maps?q=${a.lat},${a.lng}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block mt-3 text-[12px] text-blue-300 underline hover:text-blue-400"
                  >
                    🌍 Open in Google Maps
                  </a>

                  <a
                    href={`https://www.openstreetmap.org/?mlat=${a.lat}&mlon=${a.lng}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ml-4 inline-block mt-3 text-[12px] text-teal-300 underline hover:text-teal-400"
                  >
                    🗺️ Open in OpenStreetMap
                  </a>
                </>
              )}
            </div>
          </motion.div>
        ))}
      </section>
    </div>
  );
}
