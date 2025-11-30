import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./components/Login.jsx";
import Dashboard from "./screens/Dashboard.jsx";
import Devices from "./screens/Devices.jsx";
import Alerts from "./screens/Alerts.jsx";
import Caregivers from "./screens/Caregivers.jsx";
import System from "./screens/System.jsx";
import Sidebar from "./components/Sidebar.jsx";

function ProtectedRoute({ children }) {
  const stored = localStorage.getItem("admin_passcode");
  if (stored !== "1234") {
    return <Navigate to="/login" replace />;
  }
  return children;
}

function Layout({ children }) {
  return (
    <div className="w-screen min-h-screen flex bg-[#0A0F1B]">
      <Sidebar />
      <main className="flex-1 p-6">{children}</main>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Route ONLY login */}
        <Route path="/login" element={<Login />} />

        {/* Dashboard Route */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Layout>
                <Dashboard />
              </Layout>
            </ProtectedRoute>
          }
        />

        {/* Devices */}
        <Route
          path="/devices"
          element={
            <ProtectedRoute>
              <Layout>
                <Devices />
              </Layout>
            </ProtectedRoute>
          }
        />

        {/* Alerts */}
        <Route
          path="/alerts"
          element={
            <ProtectedRoute>
              <Layout>
                <Alerts />
              </Layout>
            </ProtectedRoute>
          }
        />

        {/* Caregivers */}
        <Route
          path="/caregivers"
          element={
            <ProtectedRoute>
              <Layout>
                <Caregivers />
              </Layout>
            </ProtectedRoute>
          }
        />

        {/* System */}
        <Route
          path="/system"
          element={
            <ProtectedRoute>
              <Layout>
                <System />
              </Layout>
            </ProtectedRoute>
          }
        />

        {/* Catch all */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
