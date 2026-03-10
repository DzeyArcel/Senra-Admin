import { useEffect, useState, memo } from "react";
import { motion } from "framer-motion";
import { db } from "../firebase/firebase.js";
import {
  collection,
  onSnapshot,
  query,
  orderBy,
  deleteDoc,
  doc,
  getDocs,
} from "firebase/firestore";

// -------------------------------------------------------
// ICON
// -------------------------------------------------------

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
      <path d="M12 21s-6-5.2-6-10a6 6 0 0 1 12 0c0 4.8-6 10-6 10z" />
      <circle cx="12" cy="11" r="2.5" />
    </svg>
  );
}

// -------------------------------------------------------
// TIME FORMAT
// -------------------------------------------------------

function timeAgo(ts) {
  if (!ts) return "—";

  const date = ts.toDate ? ts.toDate() : new Date(ts);
  const diff = Math.floor((Date.now() - date.getTime()) / 1000);

  if (diff < 60) return "Just now";
  if (diff < 3600) return Math.floor(diff / 60) + " min ago";
  if (diff < 86400) return Math.floor(diff / 3600) + " hr ago";

  return Math.floor(diff / 86400) + " days ago";
}

// -------------------------------------------------------
// ALERT SCREEN
// -------------------------------------------------------

function Alerts() {

  const [alerts, setAlerts] = useState([]);

  // -------------------------------------------------------
  // FAST ALERT LISTENER
  // -------------------------------------------------------

  useEffect(() => {

    const q = query(collection(db, "alerts"), orderBy("timestamp", "desc"));

    const unsub = onSnapshot(q, async (snap) => {

      const caregiversSnap = await getDocs(collection(db, "caregivers"));

      const caregiverMap = {};

      caregiversSnap.forEach((doc) => {
        caregiverMap[doc.id] = doc.data();
      });

      const list = snap.docs.map((d) => {

        const a = d.data();
        const caregiver = caregiverMap[a.caregiverId];

        return {
          id: d.id,
          caregiverName: caregiver?.name || "—",
          deviceName: a.deviceId || "Unknown Device",
          locationText: a.location || `${a.lat ?? "?"}, ${a.lng ?? "?"}`,
          ...a,
        };

      });

      setAlerts(list);

    });

    return () => unsub();

  }, []);

  // -------------------------------------------------------
  // DELETE ALERT
  // -------------------------------------------------------

  async function handleDelete(id) {

    if (!confirm("Delete this alert permanently?")) return;

    try {

      await deleteDoc(doc(db, "alerts", id));

      // instantly update UI
      setAlerts(prev => prev.filter(a => a.id !== id));

    } catch (err) {

      console.error("Delete failed:", err);
      alert("Failed to delete alert.");

    }

  }

  // -------------------------------------------------------
  // UI
  // -------------------------------------------------------

  return (
    <div className="w-full min-h-screen text-white mx-auto px-6 pb-12">

      {/* HEADER */}

      <div className="mb-8">

        <h1 className="text-[38px] font-semibold tracking-tight text-teal-400">
          Alerts
        </h1>

        <p className="text-sm text-white/40 mt-1">
          Fall detection and emergency alert history
        </p>

      </div>

      {/* SUMMARY */}

      <div className="mb-8">

        <div className="inline-flex bg-[#0A162A]/40 border border-white/6 rounded-2xl px-7 py-5">

          <div>

            <p className="text-[12px] text-white/60 mb-1">
              Total Alerts
            </p>

            <h2 className="text-3xl font-semibold text-teal-300">
              {alerts.length}
            </h2>

          </div>

        </div>

      </div>

      {/* ALERT LIST */}

      <section className="flex flex-col gap-6">

        {alerts.length === 0 && (
          <p className="text-white/40 text-sm">
            No alerts recorded.
          </p>
        )}

        {alerts.map((a, i) => {

          const delivered =
            a.delivered === true &&
            a.status !== "cancelled_by_device";

          return (

            <motion.div
              key={a.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06 }}
              className="relative bg-[#0A162A]/45 border border-white/6 rounded-2xl p-6"
            >

              {/* DELETE BUTTON */}

              <button
                onClick={() => handleDelete(a.id)}
                className="absolute top-5 right-5 text-white/40 hover:text-red-400 text-sm"
              >
                🗑
              </button>

              {/* HEADER */}

              <div className="flex items-start gap-4 mb-5">

                <div className="bg-red-500/20 rounded-xl p-3">
                  <span className="text-xl">⚠️</span>
                </div>

                <div className="flex-1">

                  <h2 className="text-[18px] font-medium text-white">
                    Fall Detected — {a.deviceName}
                  </h2>

                  <div className="mt-2">

                    {delivered ? (

                      <span className="inline-flex items-center gap-2 bg-green-500/15 border border-green-500/25 px-3 py-[3px] rounded-full text-[11px] text-green-200">
                        ✅ Delivered
                      </span>

                    ) : (

                      <span className="inline-flex items-center gap-2 bg-yellow-500/15 border border-yellow-500/25 px-3 py-[3px] rounded-full text-[11px] text-yellow-200">
                        ⏳ Pending Delivery
                      </span>

                    )}

                  </div>

                </div>

              </div>

              {/* META */}

              <div className="grid grid-cols-3 gap-6 text-[12px] text-white/60 mb-5">

                <div>
                  <span className="block text-white/40">Device</span>
                  <span className="text-teal-300 font-medium">
                    {a.deviceName}
                  </span>
                </div>

                <div>
                  <span className="block text-white/40">Caregiver</span>
                  <span className="text-white/80 font-medium">
                    {a.caregiverName}
                  </span>
                </div>

                <div>
                  <span className="block text-white/40">Time</span>
                  <span className="text-white/80 font-medium">
                    {timeAgo(a.timestamp)}
                  </span>
                </div>

              </div>

              {/* LOCATION */}

              <div className="bg-[#101B33]/45 border border-white/8 rounded-xl px-5 py-4">

                <p className="text-[12px] text-white/50 mb-2">
                  Location
                </p>

                <div className="flex items-center gap-2 text-teal-300 font-medium text-[13px]">

                  <LocationIcon />
                  <span>{a.locationText}</span>

                </div>

                <p className="text-[11px] text-white/40 mt-1">
                  {a.lat && a.lng
                    ? `${a.lat}, ${a.lng}`
                    : "No GPS data"}
                </p>

                {a.lat && a.lng && (

                  <div className="mt-3 flex gap-4 text-[12px]">

                    <a
                      href={`https://www.google.com/maps?q=${a.lat},${a.lng}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-300 underline hover:text-blue-400"
                    >
                      Open Google Maps
                    </a>

                    <a
                      href={`https://www.openstreetmap.org/?mlat=${a.lat}&mlon=${a.lng}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-teal-300 underline hover:text-teal-400"
                    >
                      Open OpenStreetMap
                    </a>

                  </div>

                )}

              </div>

            </motion.div>

          );

        })}

      </section>

    </div>
  );
}

export default memo(Alerts);