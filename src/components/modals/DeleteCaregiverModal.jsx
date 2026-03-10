import { motion } from "framer-motion";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "../../firebase/firebase";

export default function DeleteCaregiverModal({ device, onClose }) {
  const handleDelete = async () => {
    if (!device.caregiverId) {
      alert("No caregiver assigned to this device.");
      return;
    }

    try {
      // ✅ SOURCE OF TRUTH
      await updateDoc(doc(db, "caregivers", device.caregiverId), {
        pairedDevice: "",
      });

      onClose(true);
    } catch (err) {
      console.error("Unassign failed:", err);
      alert("Failed to remove caregiver");
    }
  };

  return (
    <motion.div
      initial={{ scale: 0.95, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className="bg-slate-900 p-6 rounded-xl w-[360px] border border-white/10"
    >
      <h2 className="text-lg font-semibold text-red-400 mb-3">
        Remove Caregiver
      </h2>

      <p className="text-slate-400 mb-5">
        Remove caregiver from <b>{device.device}</b>?
      </p>

      <div className="flex justify-end gap-3">
        <button
          onClick={() => onClose(false)}
          className="px-4 py-2 rounded bg-slate-700 text-white"
        >
          Cancel
        </button>

        <button
          onClick={handleDelete}
          className="px-4 py-2 rounded bg-red-500 text-black font-semibold"
        >
          Remove
        </button>
      </div>
    </motion.div>
  );
}
