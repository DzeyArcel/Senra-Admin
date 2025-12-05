import { useState } from "react";
import { motion } from "framer-motion";
import { db } from "../firebase/firebase.js";
import { doc, getDoc } from "firebase/firestore";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const [pin, setPin] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function handleLogin() {
    if (pin.length < 4) return;
    setLoading(true);

    try {
      // Fetch PIN from Firestore
      const ref = doc(db, "admin", "config");
      const snap = await getDoc(ref);

      if (!snap.exists()) {
        alert("⚠ Admin configuration missing in Firestore.");
        setLoading(false);
        return;
      }

      const realPin = snap.data().pin;

      if (pin === realPin) {
        // Save secure session
        localStorage.setItem("admin_session", "active");

        // Navigate to dashboard
        navigate("/", { replace: true });
      } else {
        alert("❗ Incorrect PIN");
      }

      setPin(""); // reset input

    } catch (err) {
      console.error(err);
      alert("Server error. Try again.");
    }

    setLoading(false);
  }

  return (
    <div className="w-screen h-screen flex items-center justify-center bg-[#0A0F1B] relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-[#0A1122] via-[#112240] to-[#0A1122]" />

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.30 }}
        className="
          bg-[#111827]/30 
          backdrop-blur-2xl 
          border border-teal-400/15
          shadow-[0px_0px_50px_rgba(45,212,191,0.22)]
          rounded-3xl
          p-12
          w-[620px] h-auto
        "
      >
        {/* Logo */}
        <div className="flex justify-center mb-7 mt-3">
          <div className="bg-teal-500 w-20 h-20 rounded-xl flex items-center justify-center text-white font-bold text-3xl shadow-lg">
            S
          </div>
        </div>

        <h1 className="text-center text-white font-semibold text-5xl mb-3 tracking-tight">
          Senra Admin Login
        </h1>

        <p className="text-center text-teal-300/60 text-lg mb-8">
          Enter 4-digit secure PIN to continue
        </p>

        {/* PIN Input */}
        <input
          type="password"
          maxLength={4}
          inputMode="numeric"
          value={pin}
          onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
          placeholder="••••"
          className="
            w-full h-16
            bg-[#1F2937]/20
            border border-gray-600/40
            text-center text-white text-3xl tracking-[18px]
            rounded-xl outline-none focus:border-teal-400 transition
          "
        />

        {/* Login Button */}
        <button
          onClick={handleLogin}
          disabled={loading || pin.length < 4}
          className="
            w-full h-[66px]
            bg-teal-600 text-white text-2xl font-bold mt-6 rounded-xl
            hover:shadow-[0px_0px_35px_rgba(20,184,166,0.40)]
            transition disabled:opacity-30
          "
        >
          {loading ? "Checking..." : "Login"}
        </button>

      </motion.div>
    </div>
  );
}
