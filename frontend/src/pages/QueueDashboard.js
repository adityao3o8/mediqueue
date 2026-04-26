import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5001";

const priorityLevels = ["Emergency", "Urgent", "Routine"];

const priorityStyles = {
  Emergency: {
    label: "bg-red-100 text-red-700 border-red-200",
    card: "border-red-200/90 bg-red-50/40",
  },
  Urgent: {
    label: "bg-amber-100 text-amber-700 border-amber-200",
    card: "border-amber-200/90 bg-amber-50/40",
  },
  Routine: {
    label: "bg-emerald-100 text-emerald-700 border-emerald-200",
    card: "border-emerald-200/90 bg-emerald-50/40",
  },
};

const stageLabelMap = {
  waiting: "Live Queue",
  vitals: "Vitals",
  consultation: "Consultation",
  completed: "Completed",
};

const commandCenterNav = [
  { id: "live-queue", icon: "🩺", label: "Live Queue" },
  { id: "doctor-schedule", icon: "🗓️", label: "Doctor Schedule" },
  { id: "patient-records", icon: "📁", label: "Patient Records" },
  { id: "analytics", icon: "📈", label: "Analytics" },
];

const getPriorityForPatient = (patient, index) => {
  if (patient.status === "in-progress") return "Urgent";
  if (patient.status === "completed") return "Routine";
  return priorityLevels[index % priorityLevels.length];
};

const formatRelativeCheckIn = (timestamp) => {
  if (!timestamp) return "Updated just now";
  const diffMs = Date.now() - new Date(timestamp).getTime();
  if (Number.isNaN(diffMs) || diffMs < 0) return "Updated just now";
  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 1) return "Updated just now";
  if (minutes < 60) return `Updated ${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  return `Updated ${hours}h ago`;
};

const QueueDashboard = () => {
  const [queueData, setQueueData] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [assignDoctorOpenFor, setAssignDoctorOpenFor] = useState(null);

  useEffect(() => {
    const fetchQueue = async () => {
      try {
        const [queueResponse, doctorResponse] = await Promise.all([
          axios.get(`${API_URL}/queue/status`),
          axios.get(`${API_URL}/doctors`),
        ]);
        const queue = queueResponse.data.queue || [];
        setQueueData(
          queue.map((item, index) => ({
            ...item,
            priority: item.priority || getPriorityForPatient(item, index),
            stage: item.stage || (item.status === "completed" ? "completed" : "waiting"),
            assignedDoctorId: item.doctor_id || "",
          }))
        );
        setDoctors((doctorResponse.data || []).filter((doctor) => doctor.is_available));
        setError("");
      } catch (apiError) {
        setError("Unable to load the live queue right now.");
      } finally {
        setLoading(false);
      }
    };

    fetchQueue();
    const timer = setInterval(fetchQueue, 5000);
    return () => clearInterval(timer);
  }, []);

  const updatePatient = (id, updater) => {
    setQueueData((prev) => prev.map((patient) => (patient.id === id ? updater(patient) : patient)));
  };

  const moveToVitals = (id) => {
    updatePatient(id, (patient) => ({ ...patient, stage: "vitals", status: "in-progress" }));
  };

  const markHighPriority = (id) => {
    updatePatient(id, (patient) => ({ ...patient, priority: "Emergency" }));
  };

  const assignDoctor = (id, doctorId) => {
    const selectedDoctor = doctors.find((doctor) => String(doctor.id) === doctorId);
    updatePatient(id, (patient) => ({
      ...patient,
      assignedDoctorId: doctorId,
      doctor_name: selectedDoctor ? selectedDoctor.name : patient.doctor_name,
    }));
  };

  const activePatients = useMemo(
    () => queueData.filter((patient) => patient.status !== "completed").length,
    [queueData]
  );
  const emergencyCount = useMemo(
    () => queueData.filter((patient) => patient.priority === "Emergency").length,
    [queueData]
  );
  const avgWaitTime = useMemo(() => `${Math.max(8, queueData.length * 2 + 6)} mins`, [queueData.length]);
  const doctorsActive = useMemo(() => doctors.length, [doctors]);

  return (
    <div className="min-h-full bg-slate-50">
      <div className="grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
        <aside className="rounded-3xl border border-slate-200 bg-white/80 p-5 shadow-sm backdrop-blur-lg">
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">MediQueue</h1>
          <p className="mt-1 text-sm font-medium text-slate-500">Hospital Command Center</p>
          <nav className="mt-6 space-y-2">
            {commandCenterNav.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold transition ${
                  item.id === "live-queue"
                    ? "bg-sky-600 text-white shadow-md"
                    : "bg-slate-100/70 text-slate-700 hover:bg-slate-200/80"
                }`}
              >
                <span aria-hidden="true">{item.icon}</span>
                <span>{item.label}</span>
              </button>
            ))}
          </nav>
        </aside>

        <section className="space-y-5">
          <header className="rounded-3xl border border-slate-200 bg-white/80 p-5 shadow-sm backdrop-blur-lg">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">Live Queue Operations</h2>
              <div className="flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5">
                <span className="relative flex h-3 w-3">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-3 w-3 rounded-full bg-emerald-500" />
                </span>
                <span className="text-xs font-semibold text-emerald-700">Connection Active</span>
              </div>
            </div>
            <p className="mt-2 text-sm font-medium text-slate-500">
              Real-time triage and patient movement across the care pipeline
            </p>
            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl bg-slate-900 px-4 py-3 text-white shadow-sm transition duration-300 ease-out hover:-translate-y-0.5">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-300">Total Patients</p>
                <p className="mt-1 text-2xl font-extrabold">{activePatients}</p>
              </div>
              <div className="rounded-2xl bg-white px-4 py-3 text-slate-900 shadow-sm ring-1 ring-slate-200 transition duration-300 ease-out hover:-translate-y-0.5">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Avg. Wait Time</p>
                <p className="mt-1 text-2xl font-extrabold">{avgWaitTime}</p>
              </div>
              <div className="rounded-2xl bg-white px-4 py-3 text-slate-900 shadow-sm ring-1 ring-slate-200 transition duration-300 ease-out hover:-translate-y-0.5">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Doctors Active</p>
                <p className="mt-1 text-2xl font-extrabold">{doctorsActive}</p>
              </div>
            </div>
            <div className="mt-3 rounded-2xl bg-red-600 px-4 py-3 text-white shadow-sm sm:max-w-xs">
              <p className="text-xs font-semibold uppercase tracking-wide text-red-100">Critical Alerts</p>
              <p className="mt-1 text-xl font-extrabold">{emergencyCount}</p>
            </div>
          </header>

          {loading ? (
            <div className="rounded-2xl border border-slate-200 bg-white/80 p-6 text-sm font-medium text-slate-500 backdrop-blur">
              Loading command center...
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm font-semibold text-red-700">
              {error}
            </div>
          ) : queueData.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white/70 p-10 text-center">
              <p className="text-4xl">🩺</p>
              <p className="mt-2 text-base font-semibold text-slate-700">No patients in queue right now</p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
              {queueData.map((patient, index) => (
                <article
                  key={patient.id}
                  className={`translate-y-0 rounded-2xl border bg-white/70 p-5 shadow-sm backdrop-blur-lg transition duration-500 ease-out hover:-translate-y-1 hover:shadow-xl ${
                    priorityStyles[patient.priority]?.card || "border-slate-200 bg-white/80"
                  }`}
                  style={{ animation: `fadeSlideIn 420ms ease-out ${Math.min(420, index * 35)}ms both` }}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Token</p>
                      <h3 className="mt-1 text-xl font-extrabold text-slate-900">{patient.token}</h3>
                    </div>
                    <span
                      className={`rounded-full border px-3 py-1 text-xs font-bold ${
                        priorityStyles[patient.priority]?.label || "border-slate-200 bg-slate-100 text-slate-700"
                      }`}
                    >
                      {patient.priority}
                    </span>
                  </div>

                  <div className="mt-4 space-y-2 text-sm font-medium text-slate-700">
                    <p>
                      Patient: <span className="text-base font-extrabold text-slate-900">{patient.name}</span>
                    </p>
                    <p>
                      Stage: <span className="font-bold text-slate-900">{stageLabelMap[patient.stage] || "Live Queue"}</span>
                    </p>
                    <p>
                      Doctor: <span className="font-bold text-slate-900">{patient.doctor_name || "Not assigned"}</span>
                    </p>
                    <p className="text-xs font-medium text-slate-400">
                      {formatRelativeCheckIn(patient.updated_at || patient.created_at)}
                    </p>
                  </div>

                  <div className="mt-4 grid gap-2 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() =>
                        setAssignDoctorOpenFor((current) => (current === patient.id ? null : patient.id))
                      }
                      className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-bold text-slate-700 transition hover:bg-slate-100"
                    >
                      Assign Doctor
                    </button>
                    <button
                      type="button"
                      onClick={() => moveToVitals(patient.id)}
                      className="rounded-xl bg-sky-600 px-3 py-2 text-sm font-bold text-white transition hover:bg-sky-700"
                    >
                      Move to Vitals
                    </button>
                    <button
                      type="button"
                      onClick={() => markHighPriority(patient.id)}
                      className="rounded-xl bg-red-600 px-3 py-2 text-sm font-bold text-white transition hover:bg-red-700"
                    >
                      Mark as High Priority
                    </button>
                  </div>

                  {assignDoctorOpenFor === patient.id ? (
                    <div className="mt-3 grid gap-2">
                      <label
                        className="text-xs font-semibold uppercase tracking-wide text-slate-500"
                        htmlFor={`doctor-${patient.id}`}
                      >
                        Available Doctors
                      </label>
                      <select
                        id={`doctor-${patient.id}`}
                        value={patient.assignedDoctorId}
                        onChange={(event) => assignDoctor(patient.id, event.target.value)}
                        className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 focus:border-sky-500 focus:outline-none"
                      >
                        <option value="">Select available doctor</option>
                        {doctors.map((doctor) => (
                          <option key={doctor.id} value={doctor.id}>
                            {doctor.name} ({doctor.specialization})
                          </option>
                        ))}
                      </select>
                    </div>
                  ) : null}
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default QueueDashboard;
