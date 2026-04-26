import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { getSelectedDoctor, setSelectedDoctor } from "../utils/auth";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5001";

const DoctorPanel = () => {
  const [doctors, setDoctors] = useState([]);
  const [doctorId, setDoctorId] = useState(getSelectedDoctor());
  const [queue, setQueue] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    const [doctorsRes, queueRes] = await Promise.all([
      axios.get(`${API_URL}/doctors`),
      axios.get(`${API_URL}/queue/status`),
    ]);
    setDoctors((doctorsRes.data || []).filter((doctor) => doctor.is_available));
    setQueue(queueRes.data.queue || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
    const timer = setInterval(fetchData, 5000);
    return () => clearInterval(timer);
  }, []);

  const myQueue = useMemo(
    () => queue.filter((item) => String(item.doctor_id) === String(doctorId) && item.status === "waiting"),
    [queue, doctorId]
  );
  const currentDoctor = useMemo(
    () => doctors.find((doctor) => String(doctor.id) === String(doctorId)),
    [doctors, doctorId]
  );
  const avgWaitTime = useMemo(() => `${Math.max(6, myQueue.length * 3 + 5)} mins`, [myQueue.length]);

  const selectDoctor = (value) => {
    setDoctorId(value);
    if (value) setSelectedDoctor(value);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-slate-200 bg-white/80 p-6 shadow-sm backdrop-blur-lg">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">Doctor Queue Console</h1>
            <p className="mt-1 text-sm font-medium text-slate-500">View and manage waiting patients assigned to you</p>
          </div>
          <div className="flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5">
            <span className="relative flex h-3 w-3">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-3 w-3 rounded-full bg-emerald-500" />
            </span>
            <span className="text-xs font-semibold text-emerald-700">Live Queue Connected</span>
          </div>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl bg-slate-900 px-4 py-3 text-white shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-300">Patients Waiting</p>
            <p className="mt-1 text-2xl font-extrabold">{myQueue.length}</p>
          </div>
          <div className="rounded-2xl bg-white px-4 py-3 text-slate-900 shadow-sm ring-1 ring-slate-200">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Avg Wait Time</p>
            <p className="mt-1 text-2xl font-extrabold">{avgWaitTime}</p>
          </div>
          <div className="rounded-2xl bg-white px-4 py-3 text-slate-900 shadow-sm ring-1 ring-slate-200">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Current Doctor</p>
            <p className="mt-1 truncate text-lg font-extrabold">{currentDoctor?.name || "Not selected"}</p>
          </div>
        </div>

        <select
          value={doctorId}
          onChange={(e) => selectDoctor(e.target.value)}
          className="mt-5 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 font-medium focus:border-blue-500 focus:outline-none"
        >
          <option value="">Select Doctor</option>
          {doctors.map((doctor) => (
            <option key={doctor.id} value={doctor.id}>
              {doctor.name} - {doctor.specialization}
            </option>
          ))}
        </select>
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white/70 p-6 shadow-sm backdrop-blur-lg">
        {loading ? (
          <p className="text-sm font-medium text-slate-500">Loading your queue...</p>
        ) : !doctorId ? (
          <p className="text-sm font-medium text-slate-500">Select your doctor profile to continue.</p>
        ) : myQueue.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
            <p className="text-4xl">📭</p>
            <p className="mt-2 text-sm font-medium text-slate-600">No waiting patients right now.</p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {myQueue.map((patient, index) => (
              <article
                key={patient.id}
                className="rounded-2xl border border-slate-200 bg-white/80 p-4 shadow-sm backdrop-blur-lg transition duration-300 hover:-translate-y-0.5 hover:shadow-lg"
                style={{ animation: `fadeSlideIn 420ms ease-out ${Math.min(index * 40, 360)}ms both` }}
              >
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Token</p>
                <h3 className="mt-1 text-xl font-extrabold text-slate-900">{patient.token}</h3>
                <p className="mt-3 text-xs font-medium uppercase tracking-wide text-slate-400">Patient</p>
                <p className="text-base font-bold text-slate-900">{patient.name}</p>
                <p className="mt-2 text-xs font-medium text-slate-400">Age {patient.age || "N/A"}</p>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default DoctorPanel;
