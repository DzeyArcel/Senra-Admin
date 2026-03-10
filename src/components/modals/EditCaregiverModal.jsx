import { motion } from "framer-motion";
import { useState } from "react";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "../../firebase/firebase";

export default function EditCaregiverModal({ device, onClose }) {
  const [name, setName] = useState(
    device.caregiver === "Unassigned" ? "" : device.caregiver
  );
  const [phone, setPhone] = useState(device.phone || "");
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    if (!name || !phone) {
      alert("Fill all fields");
      return;
    }

    if (!device.caregiverId) {
      alert("No caregiver assigned to this device.");
      return;
    }

    try {
      setLoading(true);

      // ✅ UPDATE CAREGIVER DOC
      await updateDoc(doc(db, "caregivers", device.caregiverId), {
        name,
        phone,
      });

      onClose(true);
    } catch (err) {
      console.error("Update failed:", err);
      alert("Failed to update caregiver");
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ scale: 0.95, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className="bg-slate-900 p-6 rounded-xl w-[400px] border border-white/10"
    >
      <h2 className="text-lg font-semibold mb-4 text-cyan-400">
        Edit Caregiver
      </h2>

      <input
        className="w-full mb-3 p-2 rounded bg-slate-800 text-white"
        placeholder="Caregiver name"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />

      <input
        className="w-full mb-4 p-2 rounded bg-slate-800 text-white"
        placeholder="Phone number"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
      />

      <div className="flex justify-end gap-3">
        <button
          onClick={() => onClose(false)}
          className="px-4 py-2 rounded bg-slate-700 text-white"
        >
          Cancel
        </button>

        <button
          onClick={handleSave}
          disabled={loading}
          className="px-4 py-2 rounded bg-cyan-500 text-black font-semibold disabled:opacity-60"
        >
          {loading ? "Saving..." : "Save"}
        </button>
      </div>
    </motion.div>
  );
}
