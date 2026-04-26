import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { logout } from "../utils/auth";

const menusByRole = {
  admin: [
    { to: "/admin/queues", label: "Live Queue", icon: "🩺" },
    { to: "/admin/doctors", label: "Doctor Schedule", icon: "🗓️" },
    { to: "/admin/dashboard", label: "Analytics", icon: "📈" },
    { to: "/admin/queues", label: "Patient Records", icon: "📁" },
  ],
  doctor: [
    { to: "/doctor/queue", label: "My Queue", icon: "📋" },
    { to: "/doctor/call-next", label: "Call Next", icon: "🔔" },
  ],
  patient: [
    { to: "/patient/register", label: "Patient Registration", icon: "📝" },
    { to: "/patient/track", label: "Track My Queue", icon: "📍" },
  ],
};

const roleLabel = {
  admin: "Admin",
  doctor: "Doctor",
  patient: "Patient",
};

const RoleSidebar = ({ role }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const menu = menusByRole[role] || [];

  const handleLogout = () => {
    logout();
    navigate("/", { replace: true });
  };

  return (
    <aside className="hidden w-72 border-r border-slate-200 bg-white/80 text-slate-800 shadow-sm backdrop-blur-lg lg:block">
      <div className="border-b border-slate-200 px-6 py-7">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">MediQueue</h1>
        <p className="mt-2 text-sm font-medium text-slate-500">{roleLabel[role]} Portal</p>
      </div>

      <nav className="space-y-2 px-4 py-6">
        {menu.map((item) => {
          const isActive = location.pathname === item.to;
          return (
            <Link
              key={`${item.to}-${item.label}`}
              to={item.to}
              className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200 ${
                isActive
                  ? "bg-slate-900 text-white shadow-md"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="px-4 pb-6">
        <button
          onClick={handleLogout}
          className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
        >
          Logout
        </button>
      </div>
    </aside>
  );
};

export default RoleSidebar;
