// src/components/modals/QRGeneratorModal.jsx
import { useEffect, useRef } from "react";
import QRCode from "qrcode";
import { X } from "lucide-react";

export default function QRGeneratorModal({ deviceId, onClose }) {
  const canvasRef = useRef(null);

  // Generate QR code once
  useEffect(() => {
    if (!deviceId || !canvasRef.current) return;

    QRCode.toCanvas(canvasRef.current, deviceId, {
      width: 260,
      margin: 2,
      color: {
        dark: "#00f0ff",
        light: "#0A162A"
      }
    });
  }, [deviceId]);

  // Download PNG file
  const downloadQR = () => {
    const canvas = canvasRef.current;
    const pngUrl = canvas.toDataURL("image/png");

    const link = document.createElement("a");
    link.href = pngUrl;
    link.download = `${deviceId}_QR.png`;
    link.click();
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex justify-center items-center z-50 px-3">
      <div className="bg-[#0E1625] border border-white/10 p-6 rounded-xl w-[360px]">

        {/* Header */}
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl text-teal-300 font-semibold">QR Code</h2>
          <button onClick={onClose}>
            <X className="text-white/60" />
          </button>
        </div>

        <p className="text-white/60 text-sm mb-4">
          Scan this QR during device pairing.
        </p>

        {/* QR Display */}
        <div className="flex justify-center mb-4">
          <canvas ref={canvasRef} className="bg-[#07121F] p-2 rounded-xl" />
        </div>

        <p className="text-white/70 text-center text-sm mb-2">
          {deviceId}
        </p>

        {/* Download Button */}
        <button
          onClick={downloadQR}
          className="w-full bg-teal-400 hover:bg-teal-300 text-black py-2 rounded-lg font-semibold mt-2"
        >
          Download QR Code
        </button>

      </div>
    </div>
  );
}
