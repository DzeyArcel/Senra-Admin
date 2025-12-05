import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./components/Login.jsx";
import Dashboard from "./screens/Dashboard.jsx";
import Devices from "./screens/Devices.jsx";
import Alerts from "./screens/Alerts.jsx";
import Caregivers from "./screens/Caregivers.jsx";
import System from "./screens/System.jsx";
import Sidebar from "./components/Sidebar.jsx";

function Layout({ children }) {
  return (
    <div className="w-screen h-screen flex bg-[#040B16] text-white">
      <Sidebar />
      <main className="flex-1 p-6 overflow-y-auto overflow-x-hidden">
        {children}
      </main>
    </div>
  );
}

/* --------------------------------------------------------
   🔒 Secure Admin Wrapper (New)
   Checks admin_session instead of admin_passcode
-------------------------------------------------------- */
function ProtectedWrapper({ children }) {
  const session = localStorage.getItem("admin_session");

  if (session !== "active") {
    return <Navigate to="/login" replace />;
  }

  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Login page (not protected) */}
        <Route path="/login" element={<Login />} />

        {/* Dashboard */}
        <Route
          path="/"
          element={
            <ProtectedWrapper>
              <Layout>
                <Dashboard />
              </Layout>
            </ProtectedWrapper>
          }
        />

        {/* Devices */}
        <Route
          path="/devices"
          element={
            <ProtectedWrapper>
              <Layout>
                <Devices />
              </Layout>
            </ProtectedWrapper>
          }
        />

        {/* Alerts */}
        <Route
          path="/alerts"
          element={
            <ProtectedWrapper>
              <Layout>
                <Alerts />
              </Layout>
            </ProtectedWrapper>
          }
        />

        {/* Caregivers */}
        <Route
          path="/caregivers"
          element={
            <ProtectedWrapper>
              <Layout>
                <Caregivers />
              </Layout>
            </ProtectedWrapper>
          }
        />

        {/* System */}
        <Route
          path="/system"
          element={
            <ProtectedWrapper>
              <Layout>
                <System />
              </Layout>
            </ProtectedWrapper>
          }
        />

        {/* Unknown routes → redirect */}
        <Route path="*" element={<Navigate to="/login" replace />} />

      </Routes>
    </BrowserRouter>
  );
}
