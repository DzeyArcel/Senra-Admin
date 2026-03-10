// src/screens/Devices.jsx
import { useEffect, useState, memo } from "react";
import { motion } from "framer-motion";
import { Edit, Trash, X, MapPin, QrCode } from "lucide-react";
import { db } from "../firebase/firebase.js";

import {
  collection,
  onSnapshot,
  updateDoc,
  deleteDoc,
  doc,
  getDocs,
  query,
  where,
  getDoc,
  setDoc,
} from "firebase/firestore";

import QRGeneratorModal from "../components/modals/QRGeneratorModal";

// =======================================================
// TIMESTAMP HELPERS
// =======================================================

function normalizeTimestamp(ts) {
  if (!ts) return null;
  if (typeof ts === "string") return new Date(ts);
  if (ts.toDate) return ts.toDate();
  return null;
}

function timeAgo(t) {
  const date = normalizeTimestamp(t);
  if (!date) return "—";

  const diff = Math.floor((Date.now() - date.getTime()) / 1000);

  if (diff < 60) return "Just now";
  if (diff < 3600) return Math.floor(diff / 60) + " min ago";
  if (diff < 86400) return Math.floor(diff / 3600) + " hrs ago";

  return Math.floor(diff / 86400) + " days ago";
}

function computeStatus(ts) {
  const date = normalizeTimestamp(ts);
  if (!date) return "Offline";

  return Date.now() - date.getTime() < 20000 ? "Online" : "Offline";
}

function parseBattery(b) {
  if (typeof b === "number") return b;
  if (b?.integerValue) return parseInt(b.integerValue);
  return 0;
}

// =======================================================
// COMPONENT
// =======================================================

function Devices() {
  const [devices, setDevices] = useState([]);

  const [showEdit, setShowEdit] = useState(false);
  const [editDevice, setEditDevice] = useState(null);
  const [formFirmware, setFormFirmware] = useState("");

  const [showAdd, setShowAdd] = useState(false);
  const [newId, setNewId] = useState("");
  const [newFirmware, setNewFirmware] = useState("v1.0");
  const [newNotes, setNewNotes] = useState("");

  const [showQR, setShowQR] = useState(false);
  const [qrDeviceId, setQRDeviceId] = useState(null);

  // =======================================================
  // FAST DEVICE LISTENER
  // =======================================================

  useEffect(() => {

    const unsub = onSnapshot(collection(db, "devices"), async (snap) => {

      // Load caregivers once
      const caregiversSnap = await getDocs(collection(db, "caregivers"));

      const caregiverMap = {};
      caregiversSnap.forEach((doc) => {
        const c = doc.data();
        caregiverMap[c.pairedDevice] = c;
      });

      const list = snap.docs.map((d) => {

        const data = d.data();
        const caregiver = caregiverMap[d.id];

        return {
          id: d.id,
          owner: caregiver?.name || "—",
          caregiverPhone: caregiver?.phone || "—",
          lat: data.lat ?? null,
          lng: data.lng ?? null,
          firmware: data.firmware || "—",
          battery: parseBattery(data.batteryLevel),
          update: timeAgo(data.lastSync),
          status: computeStatus(data.lastSync),
        };

      });

      list.sort((a, b) => (a.status === "Online" ? -1 : 1));

      setDevices(list);

    });

    return () => unsub();

  }, []);

  // =======================================================
  // ACTIONS
  // =======================================================

  function openEditModal(d) {
    setEditDevice(d);
    setFormFirmware(d.firmware);
    setShowEdit(true);
  }

  async function saveEdit() {

    await updateDoc(doc(db, "devices", editDevice.id), {
      firmware: formFirmware,
    });

    setShowEdit(false);
    alert("Device updated.");

  }

  async function deleteDevice(id) {

    if (!confirm(`Delete device ${id}?`)) return;

    const caregSnap = await getDocs(
      query(collection(db, "caregivers"), where("pairedDevice", "==", id))
    );

    for (const c of caregSnap.docs) {
      await updateDoc(doc(db, "caregivers", c.id), { pairedDevice: "" });
    }

    await deleteDoc(doc(db, "devices", id));

    alert("Device deleted.");

  }

  // =======================================================
  // ADD DEVICE
  // =======================================================

  async function addDevice() {

    const id = newId.trim().toUpperCase();

    if (id.length < 5) {
      alert("Invalid Device ID.");
      return;
    }

    const ref = doc(db, "devices", id);
    const exists = await getDoc(ref);

    if (exists.exists()) {
      alert("Device already exists.");
      return;
    }

    await setDoc(
      ref,
      {
        device_id: id,
        pairedDevice: "",
        firmware: newFirmware,
        notes: newNotes,
        createdAt: new Date(),
        batteryLevel: 0,
        lastSync: null,
        lat: null,
        lng: null,
        wifiReset: false,
        wifiResetAck: false,
      },
      { merge: true }
    );

    setShowAdd(false);
    setNewId("");
    setNewFirmware("v1.0");
    setNewNotes("");

    setQRDeviceId(id);
    setShowQR(true);

  }

  // =======================================================
  // UI
  // =======================================================

  return (
    <main className="ml-[5px] px-3 py-0">

      {/* HEADER */}

      <div className="flex justify-between items-center mb-8">

        <div>
          <h1 className="text-[38px] font-semibold text-teal-400 tracking-tight">
            Device Management
          </h1>

          <p className="text-sm text-white/40 mt-1">
            Monitor and manage Senra wearables.
          </p>
        </div>

        <button
          onClick={() => setShowAdd(true)}
          className="bg-teal-500/20 hover:bg-teal-500/30 text-teal-300 border border-teal-500/25 px-4 py-2 rounded-lg text-sm font-semibold"
        >
          + Add Device
        </button>

      </div>

      {/* DEVICE CARDS */}

      <section className="grid grid-cols-2 gap-5">

        {devices.map((d, i) => (

          <motion.div
            key={d.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="bg-[#0A162A]/32 border border-white/6 rounded-2xl p-6"
          >

            <div className="flex justify-between mb-4">

              <div>
                <h2 className="text-base font-semibold text-white/85">
                  {d.id}
                </h2>

                <span
                  className={`inline-block mt-2 px-3 py-1 text-xs rounded-md ${
                    d.status === "Online"
                      ? "bg-green-500/15 text-green-300"
                      : "bg-red-500/15 text-red-300"
                  }`}
                >
                  {d.status}
                </span>
              </div>

              <div className="text-right">

                <div className="text-teal-300 text-xs">
                  {d.battery}%
                </div>

                <div className="text-white/40 text-[10px]">
                  {d.update}
                </div>

              </div>

            </div>

            <div className="text-[12px] text-white/65 space-y-2">

              <div className="flex justify-between">
                <span>Owner</span>
                <span>{d.owner}</span>
              </div>

              <div className="flex justify-between">
                <span>Caregiver Phone</span>
                <span className="text-teal-300">{d.caregiverPhone}</span>
              </div>

              <div className="flex justify-between">
                <span>Firmware</span>
                <span>{d.firmware}</span>
              </div>

              <div className="flex justify-between">

                <span>GPS</span>

                {d.lat !== null && d.lng !== null ? (

                  <a
                    href={`https://www.openstreetmap.org/?mlat=${d.lat}&mlon=${d.lng}#map=18/${d.lat}/${d.lng}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-teal-300 underline"
                  >
                    <MapPin className="w-3 h-3" />
                    {d.lat.toFixed(5)}, {d.lng.toFixed(5)}
                  </a>

                ) : (

                  <span className="text-white/40">No GPS</span>

                )}

              </div>

            </div>

            <div className="grid grid-cols-3 gap-2 mt-5">

              <button
                onClick={() => openEditModal(d)}
                className="bg-teal-500/20 border border-teal-500/25 text-teal-300 text-xs rounded-lg py-2 flex justify-center"
              >
                <Edit className="w-4 h-4" />
              </button>

              <button
                onClick={() => deleteDevice(d.id)}
                className="bg-red-500/25 border border-red-500/35 text-red-300 text-xs rounded-lg py-2 flex justify-center"
              >
                <Trash className="w-4 h-4" />
              </button>

              <button
                onClick={() => {
                  setQRDeviceId(d.id);
                  setShowQR(true);
                }}
                className="bg-blue-500/25 border border-blue-500/35 text-blue-300 rounded-lg p-2 flex justify-center"
              >
                <QrCode className="w-4 h-4" />
              </button>

            </div>

          </motion.div>

        ))}

      </section>

      {showQR && (
        <QRGeneratorModal
          deviceId={qrDeviceId}
          onClose={() => setShowQR(false)}
        />
      )}

    </main>
  );
}

export default memo(Devices);