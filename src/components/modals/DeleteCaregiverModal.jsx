/* ============================
   DeleteCaregiverModal.jsx
   ============================ */
import { motion } from "framer-motion";
import { doc, deleteDoc } from "firebase/firestore";
import { db } from "../../firebase/firebase";

export default function DeleteCaregiverModal({ caregiver, onClose }) {
  const handleDelete = async () => {
    try {
      await deleteDoc(doc(db, "caregivers", caregiver.id));
      onClose(true); // success
    } catch (err) {
      console.error("Delete failed:", err);
      onClose(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
      <motion.div
        initial={{ scale: 0.85, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-[#120A0A]/90 border border-red-700/40 rounded-2xl p-7 w-full max-w-md text-white shadow-2xl"
      >
        <h2 className="text-2xl font-semibold text-red-400 mb-4">
          Delete Caregiver
        </h2>

        <p className="text-[15px] text-red-200/90 leading-relaxed mb-7">
          Are you sure you want to delete <b>{caregiver.name}</b>?  
          <br />
          This action is permanent and cannot be undone.
        </p>

        <div className="flex justify-end gap-3">
          <button
            onClick={() => onClose(false)}
            className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-sm transition"
          >
            Cancel
          </button>

          <button
            onClick={handleDelete}
            className="px-4 py-2 rounded-lg bg-red-500/40 border border-red-500/50 hover:bg-red-500/60 text-white text-sm transition"
          >
            Delete
          </button>
        </div>
      </motion.div>
    </div>
  );
}
