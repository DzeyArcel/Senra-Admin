import { Link, useLocation } from "react-router-dom";

export default function Sidebar() {
  const location = useLocation();

  const nav = [
    { name: "Dashboard", path: "/", icon: "" },
    { name: "Devices", path: "/devices", icon: "" },
    { name: "Alerts", path: "/alerts", icon: "" },
    { name: "Caregivers", path: "/caregivers", icon: "" },
    { name: "System", path: "/system", icon: "" },
  ];

  return (
    <aside
      className="
        w-[280px]
        h-screen
        bg-gradient-to-b from-[#091731] via-[#060D1A] to-[#091731]
        border-r border-white/5
        flex flex-col
        px-6 py-6
      "
    >
      {/* LOGO + BRAND */}
      <div className="flex items-center gap-4 mb-10">
        <div
          className="
            bg-teal-500
            w-12 h-12
            rounded-xl
            flex items-center justify-center
            text-white font-medium text-2xl
            shadow-[0px_0px_20px_rgba(45,212,191,0.6)]
          "
        >
          S
        </div>
        <span className="text-white text-lg font-[400] opacity-90 tracking-wide">
          SENRA
        </span>
      </div>

      {/* NAVIGATION LINKS */}
      <nav className="flex flex-col gap-3">
        {nav.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`
              flex items-center gap-3 px-5 py-3 rounded-xl text-[15px]
              ${
                location.pathname === item.path
                  ? "bg-gradient-to-r from-[#6B21A8]/70 via-[#9333EA]/40 to-transparent text-white shadow-[0px_0px_14px_rgba(147,51,234,0.4)]"
                  : "text-white/70 hover:bg-white/5"
              }
            `}
          >
            <span className="text-base opacity-80">{item.icon}</span>
            {item.name}
          </Link>
        ))}
      </nav>
    </aside>
  );
}
