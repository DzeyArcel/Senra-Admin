import { Link, useLocation, useNavigate } from "react-router-dom";

/* ---------------------- ICONS ---------------------- */
function IconDashboard() {
  return (
    <svg className="w-5 h-5 opacity-70 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="3" y="3" width="7" height="7" rx="1.2" />
      <rect x="14" y="3" width="7" height="7" rx="1.2" />
      <rect x="3" y="14" width="7" height="7" rx="1.2" />
      <rect x="14" y="14" width="7" height="7" rx="1.2" />
    </svg>
  );
}

function IconDevices() {
  return (
    <svg className="w-5 h-5 opacity-70 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="5" y="3" width="14" height="14" rx="2" />
      <path d="M9 21h6M12 17v4" />
    </svg>
  );
}

function IconAlerts() {
  return (
    <svg className="w-5 h-5 opacity-70 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M12 3L4 19h16L12 3z" />
      <path d="M12 9v4" />
      <circle cx="12" cy="15.5" r="1" fill="currentColor" />
    </svg>
  );
}

function IconCaregivers() {
  return (
    <svg className="w-5 h-5 opacity-70 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="9" cy="9" r="3" />
      <path d="M4 20c0-3 3-5 5-5s5 2 5 5M14 14.5c2.5-.5 6 1 6 5.5" />
    </svg>
  );
}

function IconSystem() {
  return (
    <svg className="w-5 h-5 opacity-70 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

/* White Exit Icon */
function IconExit() {
  return (
    <svg className="w-5 h-5 text-white opacity-80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  );
}

const iconMap = {
  Dashboard: IconDashboard,
  Devices: IconDevices,
  Alerts: IconAlerts,
  Caregivers: IconCaregivers,
  System: IconSystem,
};

export default function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();

  const nav = [
    { name: "Dashboard", path: "/" },
    { name: "Devices", path: "/devices" },
    { name: "Alerts", path: "/alerts" },
    { name: "Caregivers", path: "/caregivers" },
    { name: "System", path: "/system" },
  ];

  // 🔒 Proper logout (admin_session)
  const exitAdmin = () => {
    localStorage.removeItem("admin_session");
    navigate("/login", { replace: true });
  };

  return (
    <aside className="w-[260px] h-screen bg-[#040B16] border-r border-white/5 flex flex-col px-5 py-6">

      {/* Logo */}
      <div className="flex items-center gap-3 mb-10">
        <div className="w-11 h-11 rounded-2xl bg-teal-600 flex items-center justify-center shadow-[0_0_24px_rgba(0,255,240,0.3)]">
          <span className="text-white text-xl font-[500]">S</span>
        </div>
        <span className="text-white text-lg font-[400] opacity-95 tracking-wide">Senra</span>
      </div>

      {/* Navigation */}
      <nav className="flex flex-col gap-[5px] text-[15px] text-white flex-1">
        {nav.map((item) => {
          const Icon = iconMap[item.name];
          const active = location.pathname === item.path;

          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-[14px] py-[11px] rounded-xl transition-all ${
                active
                  ? "bg-teal-500/14 shadow-[0px_0px_18px_rgba(255,255,255,0.3)] mx-[-3px]"
                  : "opacity-75 hover:opacity-100 hover:bg-white/5"
              }`}
            >
              <Icon />
              <span className="leading-none text-white">{item.name}</span>
            </Link>
          );
        })}
      </nav>

      {/* EXIT ADMIN */}
      <button
        onClick={exitAdmin}
        className="
          mt-5 flex items-center gap-3 px-[14px] py-[11px]
          rounded-xl border border-white/10 text-white
          bg-white/5 hover:bg-white/10 transition
        "
      >
        <IconExit />
        <span className="text-white text-[15px]">Exit Admin</span>
      </button>

    </aside>
  );
}
