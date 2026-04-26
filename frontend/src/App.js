import React from "react";
import { BrowserRouter as Router, Navigate, Outlet, Route, Routes } from "react-router-dom";
import Login from "./pages/Login";
import AdminPanel from "./pages/AdminPanel";
import ManageDoctors from "./pages/ManageDoctors";
import QueueDashboard from "./pages/QueueDashboard";
import DoctorPanel from "./pages/DoctorPanel";
import DoctorCallNext from "./pages/DoctorCallNext";
import PatientRegister from "./pages/PatientRegister";
import PatientTrack from "./pages/PatientTrack";
import RoleSidebar from "./components/RoleSidebar";
import { getStoredRole } from "./utils/auth";

const ProtectedRoute = ({ allowedRole }) => {
  const role = getStoredRole();
  if (!role) return <Navigate to="/" replace />;
  if (allowedRole && role !== allowedRole) return <Navigate to={roleHomePath[role] || "/"} replace />;
  return <Outlet />;
};

const roleHomePath = {
  admin: "/admin/dashboard",
  doctor: "/doctor/queue",
  patient: "/patient/register",
};

const RoleLayout = ({ role }) => (
  <div className="flex min-h-screen bg-slate-50 text-slate-800 transition-all duration-300">
    <RoleSidebar role={role} />
    <main className="flex-1 p-4 sm:p-6 lg:p-8">
      <Outlet />
    </main>
  </div>
);

const App = () => {
  const role = getStoredRole();
  const homePath = role ? roleHomePath[role] : null;

  return (
    <Router>
      <Routes>
        <Route path="/" element={homePath ? <Navigate to={homePath} replace /> : <Login />} />

        <Route element={<ProtectedRoute allowedRole="admin" />}>
          <Route element={<RoleLayout role="admin" />}>
            <Route path="/admin/dashboard" element={<AdminPanel />} />
            <Route path="/admin/doctors" element={<ManageDoctors />} />
            <Route path="/admin/queues" element={<QueueDashboard />} />
          </Route>
        </Route>

        <Route element={<ProtectedRoute allowedRole="doctor" />}>
          <Route element={<RoleLayout role="doctor" />}>
            <Route path="/doctor/queue" element={<DoctorPanel />} />
            <Route path="/doctor/call-next" element={<DoctorCallNext />} />
          </Route>
        </Route>

        <Route element={<ProtectedRoute allowedRole="patient" />}>
          <Route element={<RoleLayout role="patient" />}>
            <Route path="/patient/register" element={<PatientRegister />} />
            <Route path="/patient/track" element={<PatientTrack />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
};

export default App;
