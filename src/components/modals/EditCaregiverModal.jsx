/* ============================
   EditCaregiverModal.jsx
   ============================ */
import { motion } from "framer-motion";
import { useState } from "react";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "../../firebase/firebase";

export default function EditCaregiverModal({ caregiver, onClose }) {
  const [name, setName] = useState(caregiver.name);
  const [phone, setPhone] = useState(caregiver.phone);
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    if (!name.trim()) {
      alert("Name cannot be empty.");
      return;
    }
    if (!phone.trim()) {
      alert("Phone number cannot be empty.");
      return;
    }

    setLoading(true);
    try {
      await updateDoc(doc(db, "caregivers", caregiver.id), { name, phone });
      onClose(true); // success
    } catch (err) {
      console.error("Update failed:", err);
      onClose(false);
    }
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
      <motion.div
        initial={{ scale: 0.85, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="
          bg-[#0C1624]/95 border border-white/10 
          rounded-2xl p-7 w-full max-w-md text-white shadow-2xl
        "
      >
        <h2 className="text-2xl font-semibold text-teal-400 mb-5">
          Edit Caregiver
        </h2>

        {/* NAME INPUT */}
        <label className="text-sm text-white/70">Full Name</label>
        <input
          className="
            w-full mt-1 mb-4 px-4 py-2 
            rounded-lg bg-white/5 border border-white/15 
            focus:border-teal-400 outline-none transition
          "
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        {/* PHONE INPUT */}
        <label className="text-sm text-white/70">Phone Number</label>
        <input
          className="
            w-full mt-1 mb-6 px-4 py-2 
            rounded-lg bg-white/5 border border-white/15 
            focus:border-teal-400 outline-none transition
          "
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />

        {/* BUTTONS */}
        <div className="flex justify-end gap-3">
          <button
            onClick={() => onClose(false)}
            className="
              px-4 py-2 rounded-lg 
              bg-white/10 hover:bg-white/20 
              transition text-sm
            "
          >
            Cancel
          </button>

          <button
            onClick={handleSave}
            disabled={loading}
            className="
              px-4 py-2 rounded-lg 
              bg-teal-500/40 border border-teal-500/60 
              hover:bg-teal-500/60 transition 
              text-sm text-white 
            "
          >
            {loading ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
