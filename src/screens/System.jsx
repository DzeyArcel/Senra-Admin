// src/screens/System.jsx
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { db } from "../firebase/firebase.js";
import { doc, onSnapshot } from "firebase/firestore";

export default function System() {
  const [system, setSystem] = useState(null);

  useEffect(() => {
    document.body.style.overflowX = "hidden";

    // Real-time Firestore listener
    const ref = doc(db, "system", "info");

    const unsub = onSnapshot(ref, (snap) => {
      if (snap.exists()) {
        setSystem(snap.data());
      }
    });

    return () => unsub();
  }, []);

  if (!system) {
    return (
      <div className="w-full text-white min-h-screen flex items-center justify-center text-lg">
        Loading system information...
      </div>
    );
  }

  return (
    <div className="w-full text-white min-h-screen mx-auto pl-5 sm:pl-6 overflow-x-hidden">

      {/* STANDARD HEADER */}
      <div className="mb-8">
        <h1 className="text-[38px] font-semibold tracking-tight text-teal-400 opacity-95">
          System
        </h1>
        <p className="text-sm text-white/40 mt-1 tracking-wide font-light">
          System information and maintenance.
        </p>
      </div>

      {/* CARDS GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">

        {/* APP INFORMATION CARD */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="bg-[#0A162A]/45 border border-white/6 rounded-2xl p-6 shadow-[0_0_26px_rgba(0,0,0,0.2)]"
        >
          <div className="flex items-center gap-3 mb-5">
            <div className="bg-teal-500/20 p-3 rounded-xl shadow-[0_0_12px_rgba(45,212,191,0.5)]">
              📱
            </div>
            <h2 className="text-[18px] font-medium text-teal-200/90">App Information</h2>
          </div>

          <div className="space-y-4">
            <div>
              <p className="text-[12px] text-white/55 mb-1">App Version</p>
              <div className="bg-[#101B33]/40 border border-white/8 rounded-xl px-5 py-3">
                {system.appVersion}
              </div>
            </div>

            <div>
              <p className="text-[12px] text-white/55 mb-1">Build Number</p>
              <div className="bg-[#101B33]/40 border border-white/8 rounded-xl px-5 py-3">
                {system.buildNumber}
              </div>
            </div>
          </div>
        </motion.div>

        {/* FIRMWARE INFORMATION CARD */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.10 }}
          className="bg-[#0A162A]/45 border border-white/6 rounded-2xl p-6 shadow-[0_0_26px_rgba(0,0,0,0.2)]"
        >
          <div className="flex items-center gap-3 mb-5">
            <div className="bg-blue-500/20 p-3 rounded-xl shadow-[0_0_12px_rgba(59,130,246,0.5)]">
              ⚙️
            </div>
            <h2 className="text-[18px] font-medium text-teal-200/90">Firmware Information</h2>
          </div>

          <div className="space-y-4">
            <div>
              <p className="text-[12px] text-white/55 mb-1">Firmware Version</p>
              <div className="bg-[#101B33]/40 border border-white/8 rounded-xl px-5 py-3">
                {system.firmwareVersion}
              </div>
            </div>

            <div>
              <p className="text-[12px] text-white/55 mb-1">Latest Available</p>
              <div className="bg-[#101B33]/40 border border-white/8 rounded-xl px-5 py-3 flex items-center gap-2">
                <span className="text-teal-400">{system.latestFirmware}</span>
                {system.latestFirmware === system.firmwareVersion ? (
                  <span className="text-white/40">(Up to date)</span>
                ) : (
                  <span className="text-yellow-400">(Update Available)</span>
                )}
              </div>
            </div>
          </div>
        </motion.div>

      </div>
    </div>
  );
}
