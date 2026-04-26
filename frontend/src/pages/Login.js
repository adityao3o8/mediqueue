import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { setStoredRole } from "../utils/auth";

const cards = [
  {
    role: "admin",
    title: "Admin",
    description: "Manage doctors and monitor all hospital queues.",
    icon: "🛠️",
    path: "/admin/dashboard",
    color: "from-blue-600 to-blue-800",
  },
  {
    role: "doctor",
    title: "Doctor",
    description: "Handle your assigned queue and call next patients.",
    icon: "👨‍⚕️",
    path: "/doctor/queue",
    color: "from-cyan-500 to-blue-700",
  },
  {
    role: "patient",
    title: "Patient",
    description: "Register quickly and track your queue position live.",
    icon: "🧾",
    path: "/patient/register",
    color: "from-sky-500 to-indigo-700",
  },
];

const roleCredentials = {
  admin: { userId: "admin001", password: "Admin@123" },
  doctor: { userId: "doctor001", password: "Doctor@123" },
  patient: { userId: "patient001", password: "Patient@123" },
};

const Login = () => {
  const navigate = useNavigate();
  const [showVerification, setShowVerification] = useState(false);
  const [userId, setUserId] = useState("");
  const [password, setPassword] = useState("");
  const [verificationError, setVerificationError] = useState("");
  const [pendingLogin, setPendingLogin] = useState(null);

  const loginAs = (role, path) => {
    setPendingLogin({ role, path });
    setShowVerification(true);
    setUserId("");
    setPassword("");
    setVerificationError("");
  };

  const verifyAndContinue = () => {
    if (!pendingLogin) return;
    const expectedCredentials = roleCredentials[pendingLogin.role];
    const hasValidId = userId.trim() === expectedCredentials.userId;
    const hasValidPassword = password === expectedCredentials.password;
    if (!hasValidId || !hasValidPassword) {
      setVerificationError("Invalid ID or password. Please try again.");
      return;
    }
    setStoredRole(pendingLogin.role);
    navigate(pendingLogin.path, { replace: true });
  };

  const cancelVerification = () => {
    setShowVerification(false);
    setPendingLogin(null);
    setUserId("");
    setPassword("");
    setVerificationError("");
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-50 p-6">
      <div className="pointer-events-none absolute -left-24 top-12 h-64 w-64 rounded-full bg-blue-200/40 blur-3xl" />
      <div className="pointer-events-none absolute -right-20 bottom-10 h-72 w-72 rounded-full bg-cyan-200/40 blur-3xl" />

      <div className="relative w-full max-w-6xl rounded-[2rem] border border-white/70 bg-white/75 p-8 shadow-xl backdrop-blur-xl lg:p-10">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-900 text-2xl text-white shadow-md">
                🏥
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Welcome</p>
                <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">MediQueue Command Login</h1>
              </div>
            </div>
            <p className="mt-3 max-w-xl text-sm font-medium text-slate-500">
              Access your hospital workflow with a clean, fast, and professional interface.
            </p>
          </div>

          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-2">
            <div className="flex items-center gap-2">
              <span className="relative flex h-3 w-3">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-3 w-3 rounded-full bg-emerald-500" />
              </span>
              <span className="text-xs font-semibold text-emerald-700">System Online</span>
            </div>
          </div>
        </div>

        {showVerification ? (
          <div className="mt-8 rounded-2xl border border-slate-200 bg-white/80 p-6 shadow-sm backdrop-blur-lg">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Security Check</p>
            <h2 className="mt-2 text-2xl font-extrabold text-slate-900">Additional Authentication Required</h2>
            <p className="mt-2 text-sm font-medium text-slate-500">
              Enter role credentials to continue as{" "}
              <span className="font-bold capitalize text-slate-700">{pendingLogin?.role}</span>.
            </p>
            <p className="mt-2 text-xs font-semibold text-slate-400">
              Demo credentials:{" "}
              <span className="text-slate-600">
                admin001/Admin@123, doctor001/Doctor@123, patient001/Patient@123
              </span>
            </p>
            <input
              value={userId}
              onChange={(event) => setUserId(event.target.value)}
              placeholder="Enter user ID"
              className="mt-4 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 focus:border-blue-500 focus:outline-none"
            />
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter password"
              className="mt-4 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 focus:border-blue-500 focus:outline-none"
            />
            {verificationError ? <p className="mt-2 text-sm font-semibold text-red-600">{verificationError}</p> : null}
            <div className="mt-4 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={verifyAndContinue}
                className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-slate-700"
              >
                Verify & Continue
              </button>
              <button
                type="button"
                onClick={cancelVerification}
                className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
              >
                Back
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {cards.map((card, index) => (
              <button
                key={card.role}
                onClick={() => loginAs(card.role, card.path)}
                className="group rounded-2xl border border-slate-200 bg-white/80 p-6 text-left shadow-sm backdrop-blur-lg transition duration-300 ease-out hover:-translate-y-1 hover:shadow-xl"
                style={{ animation: `fadeSlideIn 420ms ease-out ${Math.min(index * 90, 270)}ms both` }}
              >
                <div
                  className={`inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br text-xl text-white shadow-sm ${card.color}`}
                >
                  {card.icon}
                </div>
                <h2 className="mt-4 text-xl font-extrabold text-slate-900">{card.title}</h2>
                <p className="mt-2 text-sm font-medium text-slate-500">{card.description}</p>
                <p className="mt-5 text-sm font-bold text-blue-700 transition group-hover:translate-x-1">
                  Continue as {card.title} ->
                </p>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Login;
