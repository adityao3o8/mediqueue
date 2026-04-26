import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { getSelectedDoctor, setSelectedDoctor } from "../utils/auth";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5001";

const DoctorCallNext = () => {
  const [doctors, setDoctors] = useState([]);
  const [doctorId, setDoctorId] = useState(getSelectedDoctor());
  const [queue, setQueue] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const fetchData = async () => {
    const [docRes, queueRes] = await Promise.all([
      axios.get(`${API_URL}/doctors`),
      axios.get(`${API_URL}/queue/status`),
    ]);
    setDoctors((docRes.data || []).filter((doc) => doc.is_available));
    setQueue(queueRes.data.queue || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const doctorQueue = useMemo(() => queue.filter((item) => String(item.doctor_id) === String(doctorId)), [queue, doctorId]);
  const current = doctorQueue.find((item) => item.status === "in-progress");
  const waitingCount = useMemo(() => doctorQueue.filter((item) => item.status === "waiting").length, [doctorQueue]);
  const avgWaitTime = useMemo(() => `${Math.max(5, waitingCount * 3 + 4)} mins`, [waitingCount]);
  const selectedDoctor = useMemo(
    () => doctors.find((doctor) => String(doctor.id) === String(doctorId)),
    [doctors, doctorId]
  );

  const onDoctorSelect = (value) => {
    setDoctorId(value);
    if (value) setSelectedDoctor(value);
  };

  const callNext = async () => {
    if (!doctorId) return;
    setBusy(true);
    try {
      await axios.put(`${API_URL}/queue/next`, { doctorId: Number(doctorId) });
      await fetchData();
    } finally {
      setBusy(false);
    }
  };

  const markComplete = async () => {
    if (!current) return;
    setBusy(true);
    try {
      await axios.put(`${API_URL}/queue/complete`, { patientId: current.id });
      await fetchData();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-slate-200 bg-white/80 p-6 shadow-sm backdrop-blur-lg">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">Consultation Control Center</h2>
            <p className="mt-1 text-sm font-medium text-slate-500">Select your profile and manage active consultations</p>
          </div>
          <div className="flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5">
            <span className="relative flex h-3 w-3">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-3 w-3 rounded-full bg-emerald-500" />
            </span>
            <span className="text-xs font-semibold text-emerald-700">Live Connection Active</span>
          </div>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl bg-slate-900 px-4 py-3 text-white shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-300">Total Patients</p>
            <p className="mt-1 text-2xl font-extrabold">{doctorQueue.length}</p>
          </div>
          <div className="rounded-2xl bg-white px-4 py-3 text-slate-900 shadow-sm ring-1 ring-slate-200">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Avg Wait Time</p>
            <p className="mt-1 text-2xl font-extrabold">{avgWaitTime}</p>
          </div>
          <div className="rounded-2xl bg-white px-4 py-3 text-slate-900 shadow-sm ring-1 ring-slate-200">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Doctors Active</p>
            <p className="mt-1 text-2xl font-extrabold">{doctors.length}</p>
          </div>
        </div>

        <select
          value={doctorId}
          onChange={(e) => onDoctorSelect(e.target.value)}
          className="mt-5 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 font-medium focus:border-blue-500 focus:outline-none"
        >
          <option value="">Select Doctor</option>
          {doctors.map((doctor) => (
            <option key={doctor.id} value={doctor.id}>
              {doctor.name} - {doctor.specialization}
            </option>
          ))}
        </select>

        <button
          onClick={callNext}
          disabled={!doctorId || busy || loading}
          className="mt-5 w-full rounded-2xl bg-blue-600 px-5 py-4 text-lg font-bold text-white transition duration-300 hover:-translate-y-0.5 hover:bg-blue-700 disabled:opacity-60"
        >
          {busy ? "Please wait..." : "Call Next Patient"}
        </button>
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white/70 p-6 shadow-sm backdrop-blur-lg">
        <h3 className="text-lg font-bold text-slate-900">Current In-Progress Patient</h3>
        {!current ? (
          <p className="mt-3 text-sm font-medium text-slate-500">No active consultation right now.</p>
        ) : (
          <div className="mt-4 rounded-2xl border border-blue-100 bg-white/80 p-5 shadow-sm backdrop-blur-lg">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Now Consulting</p>
            <p className="mt-1 text-xl font-extrabold text-slate-900">
              {current.token} - {current.name}
            </p>
            <p className="mt-1 text-sm font-medium text-slate-500">
              Doctor: {selectedDoctor?.name || "Selected doctor"}
            </p>
            <button
              onClick={markComplete}
              disabled={busy}
              className="mt-4 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white transition duration-300 hover:-translate-y-0.5 hover:bg-emerald-700"
            >
              Mark Complete
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default DoctorCallNext;
