import { motion } from "framer-motion";

export default function Dashboard() {
  const stats = [
    { label: "Active Devices", sub: "3 Online", icon: "⚙️", value: "5" },
    { label: "Recent Falls Detected", sub: "Last 24 hours", icon: "⚠️", value: "2" },
    { label: "Last Data Sync", sub: "2 min ago", icon: "🔵", value: "2m" }
  ];

  const activity = [
    { text: "Fall Detected", id: "SNR-001 • Dzey", time: "2 min ago", dot: "bg-red-500" },
    { text: "Device Online", id: "SNR-002 • Jane", time: "15 min ago", dot: "bg-green-500" },
    { text: "Low Battery", id: "SNR-045 • Sarah", time: "1 hour ago", dot: "bg-yellow-500" },
    { text: "Connection Test", id: "SNR-001 • John", time: "2 hours ago", dot: "bg-blue-500" }
  ];

  return (
    <div className="w-full text-white">

      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-teal-400">Dashboard</h1>
        <p className="text-gray-400 text-sm mt-1">Monitor system status and recent activity.</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-3 gap-6 mb-10">
        {stats.map((s) => (
          <motion.div
            key={s.label}
            whileHover={{ scale: 1.03 }}
            className="
              bg-[#0F172A]/60 backdrop-blur-xl border border-teal-500/20 
              rounded-2xl p-6 shadow-lg shadow-teal-500/10
              flex flex-col justify-between
            "
          >
            <div>
              <div className="text-teal-400 text-2xl mb-3">{s.icon}</div>
              <h2 className="text-lg font-semibold text-teal-300">{s.label}</h2>
              <p className="text-gray-400 text-xs">{s.sub}</p>
            </div>

            <div className="text-right text-5xl font-bold mt-4 text-teal-400">
              {s.value}
            </div>
          </motion.div>
        ))}
      </div>


      {/* Recent Activity Log */}
      <section className="bg-[#0F172A]/50 backdrop-blur-2xl border border-teal-500/10 rounded-2xl p-7">
        <h3 className="text-teal-200 text-xl font-semibold mb-5 flex items-center gap-2">
          📌 Recent Activity Log
        </h3>

        <div className="flex flex-col gap-4">
          {activity.map((a) => (
            <div
              key={a.time + a.id}
              className="
                bg-[#1E293B]/40 border border-teal-500/10 
                rounded-xl p-4 flex items-center justify-between
                hover:bg-teal-500/5 transition
              "
            >
              <div className="flex items-center gap-3">
                <div className={`w-2.5 h-2.5 rounded-full ${a.dot}`}></div>
                <div>
                  <p className="font-medium text-base text-teal-100">{a.text}</p>
                  <p className="text-xs text-gray-400">{a.id}</p>
                </div>
              </div>

              <span className="text-xs text-gray-400/60">{a.time}</span>
            </div>
          ))}
        </div>
      </section>

    </div>
  );
}
