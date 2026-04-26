import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { setPatientToken } from "../utils/auth";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5001";

const PatientRegister = () => {
  const [formData, setFormData] = useState({ name: "", age: "", department: "", doctorId: "" });
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDoctors = async () => {
      const response = await axios.get(`${API_URL}/doctors`);
      setDoctors((response.data || []).filter((doctor) => doctor.is_available));
    };
    fetchDoctors();
  }, []);

  const departments = useMemo(
    () => [...new Set(doctors.map((doctor) => doctor.specialization))],
    [doctors]
  );

  const filteredDoctors = useMemo(
    () => doctors.filter((doctor) => !formData.department || doctor.specialization === formData.department),
    [doctors, formData.department]
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const registerRes = await axios.post(`${API_URL}/patients/register`, {
        name: formData.name,
        age: Number(formData.age),
        doctorId: Number(formData.doctorId),
      });

      const queueRes = await axios.get(`${API_URL}/queue/status`);
      const queue = queueRes.data.queue || [];
      const patient = queue.find((item) => item.token === registerRes.data.patient.token);
      const waitingForDoctor = queue.filter(
        (item) => item.doctor_id === patient?.doctor_id && item.status === "waiting"
      );
      const position = waitingForDoctor.findIndex((item) => item.id === patient?.id) + 1;
      const waitTime = Math.max(position, 1) * 10;

      setPatientToken(registerRes.data.patient.token);
      setSuccess({
        token: registerRes.data.patient.token,
        doctor: patient?.doctor_name || "Assigned Doctor",
        position,
        waitTime,
      });
      setFormData({ name: "", age: "", department: "", doctorId: "" });
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="mx-auto max-w-3xl rounded-3xl bg-white p-8 shadow-xl text-center">
        <p className="text-sm font-semibold uppercase text-emerald-600">Registration Successful</p>
        <h1 className="mt-2 text-3xl font-bold text-slate-800">Token #{success.token.replace("T", "")}</h1>
        <div className="mt-6 space-y-2 text-slate-600">
          <p><span className="font-semibold">Doctor:</span> {success.doctor}</p>
          <p><span className="font-semibold">Current Queue Position:</span> {success.position || 1}</p>
          <p><span className="font-semibold">Estimated Wait Time:</span> {success.waitTime} mins</p>
        </div>
        <button
          onClick={() => navigate("/patient/track")}
          className="mt-6 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700"
        >
          Track My Queue
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl rounded-3xl bg-white p-8 shadow-xl">
      <h1 className="text-2xl font-bold text-slate-800">Patient Registration</h1>
      <p className="mt-1 text-sm text-slate-500">Enter details and get your live queue token</p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-5">
        <input
          required
          placeholder="Full Name"
          value={formData.name}
          onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
          className="w-full rounded-xl border border-slate-200 px-4 py-3 focus:border-blue-500 focus:outline-none"
        />

        <input
          required
          type="number"
          min="1"
          placeholder="Age"
          value={formData.age}
          onChange={(e) => setFormData((prev) => ({ ...prev, age: e.target.value }))}
          className="w-full rounded-xl border border-slate-200 px-4 py-3 focus:border-blue-500 focus:outline-none"
        />

        <select
          required
          value={formData.department}
          onChange={(e) => setFormData((prev) => ({ ...prev, department: e.target.value, doctorId: "" }))}
          className="w-full rounded-xl border border-slate-200 px-4 py-3 focus:border-blue-500 focus:outline-none"
        >
          <option value="">Select Department</option>
          {departments.map((department) => (
            <option key={department} value={department}>{department}</option>
          ))}
        </select>

        <select
          required
          value={formData.doctorId}
          onChange={(e) => setFormData((prev) => ({ ...prev, doctorId: e.target.value }))}
          className="w-full rounded-xl border border-slate-200 px-4 py-3 focus:border-blue-500 focus:outline-none"
        >
          <option value="">Select Doctor</option>
          {filteredDoctors.map((doctor) => (
            <option key={doctor.id} value={doctor.id}>{doctor.name} - {doctor.specialization}</option>
          ))}
        </select>

        <button
          disabled={loading}
          className="w-full rounded-xl bg-blue-600 px-4 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
        >
          {loading ? "Registering..." : "Generate Token"}
        </button>
      </form>
    </div>
  );
};

export default PatientRegister;
