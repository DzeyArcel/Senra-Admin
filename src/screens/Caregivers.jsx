import { useEffect, useState, memo } from "react";
import { motion } from "framer-motion";
import { db } from "../firebase/firebase";
import {
  collection,
  onSnapshot,
  getDocs,
} from "firebase/firestore";

import EditCaregiverModal from "../components/modals/EditCaregiverModal";
import DeleteCaregiverModal from "../components/modals/DeleteCaregiverModal";

/* ================= ICONS ================= */

function PhoneIcon() {
  return (
    <svg
      className="w-4 h-4 text-teal-400"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path
        strokeWidth="2"
        d="M22 16.92v3a2 2 0 0 1-2.18 2A19.8 19.8 0 0 1 3 5.18 2 2 0 0 1 5 3h3a2 2 0 0 1 2 1.72c.12.81.32 1.6.59 2.35a2 2 0 0 1-.45 2.11L9 10.91a16 16 0 0 0 6.09 6.09l1.73-1.14a2 2 0 0 1 2.11-.45c.75.27 1.54.47 2.35.59a2 2 0 0 1 1.72 2z"
      />
    </svg>
  );
}

function IconEdit() {
  return (
    <svg
      className="w-5 h-5 text-teal-400 hover:text-teal-300 transition"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
    >
      <path strokeWidth="2" d="M12 20h9" />
      <path
        strokeWidth="2"
        d="M16.5 3.5a2.1 2.1 0 1 1 3 3L7 19l-4 1 1-4 12.5-12.5z"
      />
    </svg>
  );
}

function IconTrash() {
  return (
    <svg
      className="w-5 h-5 text-red-400 hover:text-red-300 transition"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
    >
      <path strokeWidth="2" d="M3 6h18" />
      <path strokeWidth="2" d="M8 6v14M16 6v14" />
      <path
        strokeWidth="2"
        d="M5 6l1 14a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-14"
      />
      <path
        strokeWidth="2"
        d="M10 3h4a1 1 0 0 1 1 1v2H9V4a1 1 0 0 1 1-1z"
      />
    </svg>
  );
}

/* ================= PAGE ================= */

function Caregivers() {
  const [rows, setRows] = useState([]);
  const [selected, setSelected] = useState(null);
  const [showEdit, setShowEdit] = useState(false);
  const [showDelete, setShowDelete] = useState(false);

  useEffect(() => {

    const unsub = onSnapshot(collection(db, "devices"), async (deviceSnap) => {

      const caregiversSnap = await getDocs(collection(db, "caregivers"));

      const caregiverMap = {};

      caregiversSnap.forEach((doc) => {
        const cg = doc.data();
        caregiverMap[cg.pairedDevice] = {
          id: doc.id,
          name: cg.name,
          phone: cg.phone,
        };
      });

      const list = deviceSnap.docs.map((d) => {

        const device = d.data();
        const cg = caregiverMap[d.id];

        let online = false;

        if (device.lastSync?.toDate) {
          online =
            Date.now() - device.lastSync.toDate().getTime() < 60000;
        }

        return {
          id: d.id,
          device: d.id,
          caregiver: cg?.name || "Unassigned",
          phone: cg?.phone || "—",
          caregiverId: cg?.id || null,
          battery: device.batteryLevel ?? 0,
          status: online ? "online" : "offline",
        };

      });

      setRows(list);

    });

    return () => unsub();

  }, []);

  return (
    <motion.div
      className="flex flex-col gap-6"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
    >

      <div>
        <h1 className="text-3xl font-semibold text-teal-400">
          Caregiver Management
        </h1>

        <p className="text-slate-400 text-sm mt-1">
          View and manage caregiver–device assignments.
        </p>
      </div>

      <div className="bg-[#0A162A]/60 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden shadow-lg">

        <div className="grid grid-cols-[2fr_2fr_2fr_1fr_1fr_1fr] px-6 py-4 text-xs uppercase tracking-wide text-white/40 border-b border-white/10">
          <span>Caregiver</span>
          <span>Phone</span>
          <span>Device</span>
          <span>Battery</span>
          <span>Status</span>
          <span className="text-right">Actions</span>
        </div>

        <div className="divide-y divide-white/5 max-h-[70vh] overflow-y-auto">

          {rows.map((r) => (
            <div
              key={r.id}
              className="grid grid-cols-[2fr_2fr_2fr_1fr_1fr_1fr] px-6 py-4 items-center hover:bg-white/5 transition"
            >

              <span className="font-medium text-white/85">
                {r.caregiver}
              </span>

              <span className="flex items-center gap-2 text-teal-300">
                {r.phone !== "—" && <PhoneIcon />}
                <span className={r.phone === "—" ? "text-white/40" : ""}>
                  {r.phone}
                </span>
              </span>

              <span className="text-teal-300 font-mono text-sm">
                {r.device}
              </span>

              <span
                className={
                  r.battery > 20 ? "text-green-400" : "text-red-400"
                }
              >
                {r.battery}%
              </span>

              <span
                className={`px-3 py-1 rounded-full text-xs w-fit font-medium ${
                  r.status === "online"
                    ? "bg-green-500/15 text-green-300"
                    : "bg-red-500/15 text-red-300"
                }`}
              >
                {r.status}
              </span>

              <div className="flex justify-end gap-3">

                <button
                  onClick={() => {
                    setSelected(r);
                    setShowEdit(true);
                  }}
                >
                  <IconEdit />
                </button>

                <button
                  onClick={() => {
                    setSelected(r);
                    setShowDelete(true);
                  }}
                >
                  <IconTrash />
                </button>

              </div>

            </div>
          ))}

        </div>

      </div>

      {showEdit && selected && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center">
          <EditCaregiverModal
            device={selected}
            onClose={() => setShowEdit(false)}
          />
        </div>
      )}

      {showDelete && selected && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center">
          <DeleteCaregiverModal
            device={selected}
            onClose={() => setShowDelete(false)}
          />
        </div>
      )}

    </motion.div>
  );
}

export default memo(Caregivers);