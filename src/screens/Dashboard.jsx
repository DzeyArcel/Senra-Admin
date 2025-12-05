import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { db } from "../firebase/firebase.js";
import {
  collection,
  onSnapshot,
  query,
  orderBy,
  limit,
} from "firebase/firestore";

export default function Dashboard() {
  const [devices, setDevices] = useState([]);
  const [alerts, setAlerts] = useState([]);

  // LIVE DEVICE LISTENER
  useEffect(() => {
    const unsub = onSnapshot(collection(db, "devices"), (snap) => {
      const list = [];
      snap.forEach((doc) => {
        const d = doc.data();
        list.push({
          id: doc.id,
          status: d.status || "offline",
          battery: d.batteryLevel ?? 0,
          lastSync: d.lastSync || null,
        });
      });
      setDevices(list);
    });

    return () => unsub();
  }, []);

  // LIVE ALERT LISTENER (LATEST 10)
  useEffect(() => {
    const q = query(
      collection(db, "alerts"),
      orderBy("timestamp", "desc"),
      limit(10)
    );

    const unsub = onSnapshot(q, (snap) => {
      const list = [];
      snap.forEach((doc) => list.push({ id: doc.id, ...doc.data() }));
      setAlerts(list);
    });

    return () => unsub();
  }, []);

  // STATS CALCULATION
  const totalDevices = devices.length;
  const onlineDevices = devices.filter((d) => d.status === "online").length;
  const offlineDevices = totalDevices - onlineDevices;
  const lowBattery = devices.filter((d) => d.battery < 30).length;

  const recentFalls = alerts.length; // last 10 only

  // Format lastSync into "X min ago"
  function timeAgo(date) {
    if (!date) return "—";
    const ts = new Date(date);
    const now = new Date();
    const diff = Math.floor((now - ts) / 1000);

    if (diff < 60) return "Just now";
    if (diff < 3600) return Math.floor(diff / 60) + " min ago";
    if (diff < 86400) return Math.floor(diff / 3600) + " hr ago";
    return Math.floor(diff / 86400) + " days ago";
  }

  return (
    <div className="w-full text-white max-w-[1200px] mx-auto pl-8 sm:pl-3">
      {/* Header */}
      <div className="mb-10 text-center sm:text-left">
        <h1 className="text-[38px] font-[600] tracking-tight text-teal-400 opacity-95">
          Device Dashboard
        </h1>
        <p className="text-[16px] text-white/40 font-[330] mt-1">
          Monitor system status and recent activity
        </p>
      </div>

      {/* Statistics */}
      <section className="grid grid-cols-2 sm:grid-cols-3 gap-6 mb-11">
        <StatBox
          icon="⚙️"
          label="Total Devices"
          sub={`${onlineDevices} Online`}
          value={totalDevices}
        />

        <StatBox
          icon="⚠️"
          label="Recent Falls Detected"
          sub="Latest Alerts"
          value={recentFalls}
        />

        <StatBox
          icon="🔋"
          label="Low Battery"
          sub="< 30%"
          value={lowBattery}
        />
      </section>

      {/* Recent Activity */}
      <section className="bg-[#0F172A]/18 border border-white/4 rounded-3xl p-6 shadow-[0_0_36px_rgba(0,0,0,0.3)]">
        <h3 className="text-white/60 text-lg font-[410] mb-[14px]">
          📌 Recent Activity
        </h3>

        <div className="flex flex-col gap-3">
          {alerts.length === 0 && (
            <p className="text-white/40 text-sm">No recent events.</p>
          )}

          {alerts.map((a, i) => (
            <motion.div
              key={a.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              className="bg-[#1E293B]/22 border border-white/6 rounded-2xl p-4 flex items-center justify-between hover:bg-white/7 transition"
            >
              <div className="flex items-center gap-3">
                <div className="w-2.5 h-2.5 bg-red-500 rounded-full"></div>
                <div>
                  <p className="text-base font-medium text-white/90">
                    Fall Detected
                  </p>
                  <p className="text-[11px] text-white/40">
                    {a.deviceId || "Unknown"} • {a.caregiverName || "—"}
                  </p>
                </div>
              </div>
              <span className="text-[11px] text-white/40">
                {timeAgo(a.timestamp)}
              </span>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}

/* 📦 Small Component */
function StatBox({ icon, label, sub, value }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      whileHover={{ scale: 1.02 }}
      className="bg-[#0F172A]/40 border border-white/6 rounded-3xl p-[24px] shadow-[0_0_32px_rgba(0,0,0,0.25)] flex flex-col justify-between min-h-[150px]"
    >
      <div>
        <div className="text-2xl mb-[14px] opacity-80 text-teal-400">{icon}</div>
        <p className="text-lg font-[420] text-teal-200">{label}</p>
        <p className="text-[12px] text-white/40 mt-1">{sub}</p>
      </div>
      <h2 className="text-right text-[52px] font-[650] text-teal-400 opacity-98 mt-4">
        {value}
      </h2>
    </motion.div>
  );
}
