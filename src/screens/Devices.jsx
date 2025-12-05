// src/screens/Devices.jsx
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Edit, RefreshCcw, Wifi, Trash, X, MapPin, QrCode } from "lucide-react";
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
// TIMESTAMP HANDLING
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

export default function Devices() {
  const [devices, setDevices] = useState([]);

  // Edit Modal
  const [showEdit, setShowEdit] = useState(false);
  const [editDevice, setEditDevice] = useState(null);
  const [formWifi, setFormWifi] = useState("");
  const [formFirmware, setFormFirmware] = useState("");

  // Add Device Modal
  const [showAdd, setShowAdd] = useState(false);
  const [newId, setNewId] = useState("");
  const [newFirmware, setNewFirmware] = useState("v1.0");
  const [newNotes, setNewNotes] = useState("");

  // QR Modal
  const [showQR, setShowQR] = useState(false);
  const [qrDeviceId, setQRDeviceId] = useState(null);

  // =======================================================
  // LIVE DEVICE LISTENER
  // =======================================================
  useEffect(() => {
    document.body.style.overflowX = "hidden";

    const unsub = onSnapshot(collection(db, "devices"), async (snap) => {
      const list = [];

      for (const d of snap.docs) {
        const data = d.data();

        // caregiver
        let caregiverName = "—";
        let caregiverPhone = "—";

        const caregQ = query(
          collection(db, "caregivers"),
          where("pairedDevice", "==", d.id)
        );
        const caregSnap = await getDocs(caregQ);

        if (!caregSnap.empty) {
          const c = caregSnap.docs[0].data();
          caregiverName = c.name;
          caregiverPhone = c.phone;
        }

        // emergency contact
        let emergencyName = "—";
        let emergencyPhone = "—";

        if (!caregSnap.empty) {
          const caregId = caregSnap.docs[0].id;
          const ecSnap = await getDoc(
            doc(db, "caregivers", caregId, "contacts", "primary")
          );
          if (ecSnap.exists()) {
            const ec = ecSnap.data();
            emergencyName = ec.name;
            emergencyPhone = ec.phone;
          }
        }

        // GPS handling
        let lat = null;
        let lng = null;

        try {
          const gpsSnap = await getDoc(
            doc(db, "devices", d.id, "latestLocation", "gps")
          );
          if (gpsSnap.exists()) {
            const g = gpsSnap.data();
            lat = g.lat ?? null;
            lng = g.lng ?? null;
          }
        } catch {}

        if (lat === null) lat = data.lat ?? null;
        if (lng === null) lng = data.lng ?? null;

        list.push({
          id: d.id,
          owner: caregiverName,
          caregiverPhone,
          emergencyName,
          emergencyPhone,
          lat,
          lng,
          wifi: data.wifiName || "—",
          firmware: data.firmware || "—",
          battery: parseBattery(data.batteryLevel) + "%",
          rawBattery: parseBattery(data.batteryLevel),
          update: timeAgo(data.lastSync),
          status: computeStatus(data.lastSync),
        });
      }

      list.sort((a, b) => (a.status === "Online" ? -1 : 1));
      setDevices(list);
    });

    return () => unsub();
  }, []);

  // =======================================================
  // ACTIONS
  // =======================================================
  async function restartDevice(id) {
    await updateDoc(doc(db, "devices", id), { adminCommand: "restart" });
    alert(`Restart request sent to ${id}`);
  }

  async function resetWifi(id) {
    await updateDoc(doc(db, "devices", id), { adminCommand: "reset_wifi" });
    alert(`Wi-Fi reset request sent to ${id}`);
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

  function openEditModal(d) {
    setEditDevice(d);
    setFormWifi(d.wifi);
    setFormFirmware(d.firmware);
    setShowEdit(true);
  }

  async function saveEdit() {
    await updateDoc(doc(db, "devices", editDevice.id), {
      wifiName: formWifi,
      firmware: formFirmware,
    });
    setShowEdit(false);
    alert("Device updated.");
  }

  // =======================================================
  // REGISTER NEW DEVICE
  // =======================================================
  async function addDevice() {
    const id = newId.trim().toUpperCase();

    if (!id) {
      alert("Device ID is required.");
      return;
    }

    const ref = doc(db, "devices", id);
    const exists = await getDoc(ref);

    if (exists.exists()) {
      alert("Device already exists.");
      return;
    }

    await setDoc(ref, {
      device_id: id,
      paired_to: "",
      wifiName: "",
      firmware: newFirmware,
      notes: newNotes,
      createdAt: new Date(),
      batteryLevel: 0,
      lastSync: null,
      lat: null,
      lng: null,
    });

    setShowAdd(false);
    setNewId("");
    setNewFirmware("v1.0");
    setNewNotes("");

    // 🔥 After adding → open QR modal automatically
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
          className="bg-teal-500/20 hover:bg-teal-500/30 text-teal-300 
                     border border-teal-500/25 px-4 py-2 rounded-lg text-sm font-semibold"
        >
          + Add Device
        </button>
      </div>

      {/* STATS */}
      <div className="grid grid-cols-4 gap-4 mb-7">
        <div className="bg-[#0A162A]/35 border border-white/6 rounded-xl px-7 py-4">
          <p className="text-[12px] text-white/60">Total Devices</p>
          <h2 className="text-2xl font-semibold text-teal-300">{devices.length}</h2>
        </div>

        <div className="bg-[#0A162A]/35 border border-white/6 rounded-xl px-7 py-4">
          <p className="text-[12px] text-white/60">Online</p>
          <h2 className="text-2xl font-semibold text-green-400">
            {devices.filter((x) => x.status === "Online").length}
          </h2>
        </div>

        <div className="bg-[#0A162A]/35 border border-white/6 rounded-xl px-7 py-4">
          <p className="text-[12px] text-white/60">Offline</p>
          <h2 className="text-2xl font-semibold text-red-400">
            {devices.filter((x) => x.status === "Offline").length}
          </h2>
        </div>

        <div className="bg-[#0A162A]/35 border border-white/6 rounded-xl px-7 py-4">
          <p className="text-[12px] text-white/60">Low Battery</p>
          <h2 className="text-2xl font-semibold text-yellow-400">
            {devices.filter((x) => x.rawBattery < 30).length}
          </h2>
        </div>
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

            {/* BASIC INFO */}
            <div className="flex justify-between items-start mb-4">
              <div>
                <h2 className="text-base font-semibold text-white/85">{d.id}</h2>

                <div
                  className={`mt-2 inline-flex items-center gap-1 px-2.5 py-[3px] text-xs 
                    rounded-md ${
                      d.status === "Online"
                        ? "bg-green-500/15 border border-green-500/25 text-green-300"
                        : "bg-red-500/15 border border-red-500/25 text-red-300"
                    }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full animate-pulse ${
                      d.status === "Online" ? "bg-green-400" : "bg-red-400"
                    }`}
                  ></span>
                  {d.status}
                </div>
              </div>

              <div className="flex flex-col items-end">
                <div className="bg-teal-500/20 border border-teal-500/25 px-3 py-1 rounded-md text-teal-300 text-[11px]">
                  {d.battery}
                </div>
                <span className="text-[10px] text-white/45">{d.update}</span>
              </div>
            </div>

            {/* DETAILS */}
            <div className="text-[12px] space-y-2 text-white/65">

              <div className="flex justify-between">
                <span>Owner:</span>
                <span className="text-white/80">{d.owner}</span>
              </div>

              <div className="flex justify-between">
                <span>Caregiver Phone:</span>
                <span className="text-teal-300">{d.caregiverPhone}</span>
              </div>

              <div className="flex justify-between">
                <span>Emergency Contact:</span>
                <span className="text-white/80">{d.emergencyName}</span>
              </div>

              <div className="flex justify-between">
                <span>Emergency Phone:</span>
                <span className="text-teal-400">{d.emergencyPhone}</span>
              </div>

              <div className="flex justify-between">
                <span>Wi-Fi:</span>
                <span className="flex items-center gap-1 text-teal-300">
                  <Wifi className="w-4 h-4" />
                  {d.wifi}
                </span>
              </div>

              <div className="flex justify-between">
                <span>Firmware:</span>
                <span className="text-white/80">{d.firmware}</span>
              </div>

              {/* OSM GPS */}
              <div className="flex justify-between">
                <span>GPS:</span>
                {d.lat && d.lng ? (
                  <a
                    href={`https://www.openstreetmap.org/?mlat=${d.lat}&mlon=${d.lng}#map=18/${d.lat}/${d.lng}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-teal-300 underline"
                  >
                    <MapPin className="w-4 h-4" />
                    {d.lat.toFixed(5)}, {d.lng.toFixed(5)}
                  </a>
                ) : (
                  <span className="text-white/50">No GPS yet</span>
                )}
              </div>
            </div>

            {/* ACTION BUTTONS */}
            <div className="grid grid-cols-5 gap-2 mt-5">

              <button
                onClick={() => openEditModal(d)}
                className="bg-teal-500/20 border border-teal-500/25 text-[10px] text-teal-300 rounded-lg py-2 flex justify-center"
              >
                <Edit className="w-3 h-3" />
              </button>

              <button
                onClick={() => restartDevice(d.id)}
                className="bg-white/5 border border-white/10 rounded-lg p-2 flex justify-center"
              >
                <RefreshCcw className="w-4 h-4" />
              </button>

              <button
                onClick={() => resetWifi(d.id)}
                className="bg-[#040B16]/45 border border-white/10 text-white/60 text-[10px] rounded-lg py-2 flex justify-center"
              >
                <Wifi className="w-3 h-3" />
              </button>

              <button
                onClick={() => deleteDevice(d.id)}
                className="bg-red-500/25 border border-red-500/35 text-red-300 text-[10px] rounded-lg py-2 flex justify-center"
              >
                <Trash className="w-3 h-3" />
              </button>

              {/* Generate QR */}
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

      {/* EDIT MODAL */}
      {showEdit && (
        <EditDeviceModal />
      )}

      {/* ADD DEVICE MODAL */}
      {showAdd && (
        <AddDeviceModal />
      )}

      {/* QR MODAL */}
      {showQR && (
        <QRGeneratorModal
          deviceId={qrDeviceId}
          onClose={() => setShowQR(false)}
        />
      )}

    </main>
  );

  // ------------------------------
  //  EDIT DEVICE MODAL COMPONENT
  // ------------------------------
  function EditDeviceModal() {
    return (
      <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50">
        <div className="bg-[#0E1625] p-6 rounded-xl w-[360px] border border-white/10">

          <div className="flex justify-between mb-4">
            <h2 className="text-lg font-semibold text-white">Edit Device</h2>
            <button onClick={() => setShowEdit(false)}>
              <X className="text-white/60" />
            </button>
          </div>

          <label className="text-white/70 text-sm">Wi-Fi Name</label>
          <input
            className="w-full bg-[#1A2536] mt-1 mb-3 p-2 rounded text-white"
            value={formWifi}
            onChange={(e) => setFormWifi(e.target.value)}
          />

          <label className="text-white/70 text-sm">Firmware</label>
          <input
            className="w-full bg-[#1A2536] mt-1 mb-5 p-2 rounded text-white"
            value={formFirmware}
            onChange={(e) => setFormFirmware(e.target.value)}
          />

          <button
            onClick={saveEdit}
            className="w-full bg-teal-400 text-black py-2 rounded-lg font-semibold"
          >
            Save Changes
          </button>

        </div>
      </div>
    );
  }

  // ------------------------------
  //  ADD DEVICE MODAL COMPONENT
  // ------------------------------
  function AddDeviceModal() {
    return (
      <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50">
        <div className="bg-[#0E1625] p-6 rounded-xl w-[380px] border border-white/10">

          <div className="flex justify-between mb-4">
            <h2 className="text-lg font-semibold text-white">Register New Device</h2>
            <button onClick={() => setShowAdd(false)}>
              <X className="text-white/60" />
            </button>
          </div>

          <label className="text-white/70 text-sm">Device ID</label>
          <input
            className="w-full bg-[#1A2536] mt-1 mb-4 p-2 rounded text-white uppercase"
            placeholder="e.g., SENRA-001"
            value={newId}
            onChange={(e) => setNewId(e.target.value.toUpperCase())}
          />

          <label className="text-white/70 text-sm">Firmware Version</label>
          <input
            className="w-full bg-[#1A2536] mt-1 mb-4 p-2 rounded text-white"
            placeholder="v1.0"
            value={newFirmware}
            onChange={(e) => setNewFirmware(e.target.value)}
          />

          <label className="text-white/70 text-sm">Notes</label>
          <textarea
            className="w-full bg-[#1A2536] mt-1 mb-5 p-2 rounded text-white"
            rows={2}
            placeholder="Notes about this unit..."
            value={newNotes}
            onChange={(e) => setNewNotes(e.target.value)}
          />

          <button
            onClick={addDevice}
            className="w-full bg-teal-400 text-black py-2 rounded-lg font-semibold"
          >
            Add Device
          </button>
        </div>
      </div>
    );
  }
}
