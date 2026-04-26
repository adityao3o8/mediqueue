import React from "react";
import { Link, useLocation } from "react-router-dom";

const navItems = [
  { to: "/", label: "Login", icon: "🔐" },
  { to: "/queue", label: "Queue Dashboard", icon: "📊" },
  { to: "/patient/register", label: "Patient Registration", icon: "📝" },
  { to: "/doctor", label: "Doctor Panel", icon: "👩‍⚕️" },
  { to: "/admin", label: "Admin Panel", icon: "🛠️" },
];

const Navbar = () => {
  const location = useLocation();

  return (
    <aside className="hidden w-72 bg-gradient-to-b from-blue-900 to-blue-700 text-white shadow-2xl lg:block">
      <div className="border-b border-blue-600 px-6 py-7">
        <h1 className="text-2xl font-bold tracking-tight">MediQueue</h1>
        <p className="mt-2 text-sm text-blue-100">Hospital Queue Management</p>
      </div>

      <nav className="space-y-2 px-4 py-6">
        {navItems.map((item) => {
          const isActive = location.pathname === item.to;
          return (
            <Link
              key={item.to}
              to={item.to}
              className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200 ${
                isActive
                  ? "bg-white/20 shadow-lg"
                  : "hover:bg-white/10 hover:translate-x-1"
              }`}
            >
              <span className="text-lg" aria-hidden="true">
                {item.icon}
              </span>
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
};

export default Navbar;
