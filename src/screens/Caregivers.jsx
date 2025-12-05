// src/screens/Caregivers.jsx
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { db } from "../firebase/firebase.js";
import {
  collection,
  doc,
  onSnapshot,
  getDoc,
  query,
  where,
} from "firebase/firestore";

import EditCaregiverModal from "../components/modals/EditCaregiverModal";
import DeleteCaregiverModal from "../components/modals/DeleteCaregiverModal";

// ===============================
// ICONS
// ===============================
function PhoneIcon() {
  return (
    <svg className="w-4 h-4 text-teal-400" viewBox="0 0 24 24" fill="none" stroke="currentColor">
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2A19.79 19.79 0 0 1 11.19 19a19.5 19.5 0 0 1-6-6 
      19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4 2.18h3a2 2 0 0 1 2 1.72 
      12.9 12.9 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L10.3 10.3a16 16 0 0 0 6 6
      l1.47-1.47a2 2 0 0 1 2.11-.45 12.9 12.9 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>
    </svg>
  );
}

function IconEdit() {
  return (
    <svg className="w-4 h-4 text-teal-400" viewBox="0 0 24 24">
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2 2 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z" />
    </svg>
  );
}

function IconTrash() {
  return (
    <svg className="w-4 h-4 text-red-400" viewBox="0 0 24 24">
      <path d="M3 6h18" />
      <path d="M9 6V4h6v2" />
      <path d="M10 11v6" />
      <path d="M14 11v6" />
      <path d="M5 6l1 14h12l1-14" />
    </svg>
  );
}

// ===============================
// HELPERS
// ===============================
function computeStatus(lastSync) {
  if (!lastSync) return "offline";

  const t = lastSync.toDate ? lastSync.toDate() : new Date(lastSync);
  const diff = (Date.now() - t.getTime()) / 1000;

  return diff <= 20 ? "online" : "offline";
}

// ===============================
// MAIN COMPONENT
// ===============================
export default function Caregivers() {
  const [list, setList] = useState([]);
  const [editModal, setEditModal] = useState(null);
  const [deleteModal, setDeleteModal] = useState(null);

  // =========================================================
  // LOAD CAREGIVERS + DEVICE INFO
  // =========================================================
  useEffect(() => {
    document.body.style.overflowX = "hidden";

    const unsub = onSnapshot(collection(db, "caregivers"), async (snap) => {
      const rows = [];

      for (const cg of snap.docs) {
        const cgData = cg.data();
        const caregiverId = cg.id;

        let pairedDevice = cgData.pairedDevice || "—";
        let deviceStatus = "offline";
        let battery = "—";
        let lastSync = null;

        // If caregiver has a device, fetch device info
        if (cgData.pairedDevice) {
          const dSnap = await getDoc(doc(db, "devices", cgData.pairedDevice));
          if (dSnap.exists()) {
            const d = dSnap.data();
            lastSync = d.lastSync;

            deviceStatus = computeStatus(d.lastSync);
            battery =
              typeof d.batteryLevel === "number"
                ? d.batteryLevel + "%"
                : "—";
          }
        }

        rows.push({
          id: caregiverId,
          name: cgData.name ?? "Unknown",
          phone: cgData.phone ?? "—",
          pairedDevice,
          lastSync,
          deviceStatus,
          battery,
        });
      }

      setList(rows);
    });

    return () => unsub();
  }, []);

  // =========================================================
  // UI
  // =========================================================
  return (
    <main className="text-white pl-2 sm:pl-6 w-full">

      {/* HEADER */}
      <h1 className="text-[38px] font-semibold text-teal-400 mb-1">
        Caregiver Management
      </h1>
      <p className="text-white/60 mb-6">
        Manage caregiver accounts and device assignments.
      </p>

      {/* TABLE */}
      <div className="bg-[#0A162A]/40 border border-white/5 rounded-2xl p-6">

        {/* HEADER ROW */}
        <div className="flex items-center border-b border-white/10 pb-3 px-2 text-white/60 text-sm">
          <div className="w-[25%]">Caregiver</div>
          <div className="w-[22%]">Phone</div>
          <div className="w-[18%] text-center">Device</div>
          <div className="w-[15%] text-center">Battery</div>
          <div className="w-[12%] text-center">Status</div>
          <div className="w-[8%] text-right pr-2">Actions</div>
        </div>

        {/* DATA ROWS */}
        <div className="flex flex-col gap-3 mt-4">
          {list.map((c, i) => (
            <motion.div
              key={c.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="flex items-center bg-[#071222]/60 border border-white/5 rounded-xl px-5 py-4"
            >
              {/* NAME */}
              <div className="w-[25%]">
                <p className="font-semibold text-[15px]">{c.name}</p>
              </div>

              {/* PHONE */}
              <div className="w-[22%] flex items-center gap-2 text-teal-300">
                <PhoneIcon /> {c.phone}
              </div>

              {/* DEVICE */}
              <div className="w-[18%] text-center text-teal-300 font-semibold">
                {c.pairedDevice}
              </div>

              {/* BATTERY */}
              <div className="w-[15%] text-center text-yellow-300 font-medium">
                {c.battery}
              </div>

              {/* STATUS */}
              <div className="w-[12%] flex justify-center">
                <span
                  className={`inline-flex items-center gap-2 px-4 py-[6px] rounded-full text-[12px] border
                    ${
                      c.deviceStatus === "online"
                        ? "bg-green-500/20 border-green-500/40 text-green-200"
                        : "bg-red-500/20 border-red-500/40 text-red-200"
                    }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full animate-pulse
                    ${c.deviceStatus === "online" ? "bg-green-400" : "bg-red-400"}
                    `}
                  ></span>
                  {c.deviceStatus}
                </span>
              </div>

              {/* ACTIONS */}
              <div className="w-[8%] flex justify-end gap-3 pr-2">
                <button
                  onClick={() => setEditModal(c)}
                  className="bg-teal-500/15 p-2 rounded-lg hover:bg-teal-500/25 border border-teal-500/25"
                >
                  <IconEdit />
                </button>

                <button
                  onClick={() => setDeleteModal(c)}
                  className="bg-red-500/15 p-2 rounded-lg hover:bg-red-500/30 border border-red-500/25"
                >
                  <IconTrash />
                </button>
              </div>
            </motion.div>
          ))}

          {list.length === 0 && (
            <div className="text-center text-white/40 text-sm py-8">
              No caregivers found.
            </div>
          )}
        </div>
      </div>

      {/* MODALS */}
      {editModal && (
        <EditCaregiverModal
          caregiver={editModal}
          onClose={() => setEditModal(null)}
        />
      )}

      {deleteModal && (
        <DeleteCaregiverModal
          caregiver={deleteModal}
          onClose={() => setDeleteModal(null)}
        />
      )}
    </main>
  );
}
