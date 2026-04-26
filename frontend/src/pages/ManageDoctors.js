import React, { useEffect, useState } from "react";
import axios from "axios";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5001";

const ManageDoctors = () => {
  const [doctors, setDoctors] = useState([]);
  const [formData, setFormData] = useState({ name: "", specialization: "" });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const fetchDoctors = async () => {
    try {
      const response = await axios.get(`${API_URL}/doctors`);
      setDoctors(response.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctors();
  }, []);

  const addDoctor = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await axios.post(`${API_URL}/doctors/add`, formData);
      setFormData({ name: "", specialization: "" });
      fetchDoctors();
    } finally {
      setSubmitting(false);
    }
  };

  const toggleAvailability = async (doctor) => {
    await axios.put(`${API_URL}/doctors/${doctor.id}/availability`, {
      isAvailable: !doctor.is_available,
    });
    fetchDoctors();
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-white p-6 shadow-md transition hover:shadow-lg">
        <h2 className="text-xl font-bold text-slate-800">Manage Doctors</h2>
        <form onSubmit={addDoctor} className="mt-5 grid gap-4 md:grid-cols-3">
          <input
            required
            value={formData.name}
            onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
            className="rounded-xl border border-slate-200 px-4 py-3 focus:border-blue-500 focus:outline-none"
            placeholder="Doctor Name"
          />
          <input
            required
            value={formData.specialization}
            onChange={(e) => setFormData((prev) => ({ ...prev, specialization: e.target.value }))}
            className="rounded-xl border border-slate-200 px-4 py-3 focus:border-blue-500 focus:outline-none"
            placeholder="Specialization"
          />
          <button
            disabled={submitting}
            className="rounded-xl bg-blue-600 px-4 py-3 font-semibold text-white transition hover:bg-blue-700"
          >
            {submitting ? "Adding..." : "Add Doctor"}
          </button>
        </form>
      </div>

      <div className="rounded-2xl bg-white p-6 shadow-md">
        <h3 className="text-lg font-semibold text-slate-800">All Doctors</h3>
        {loading ? (
          <p className="mt-4 text-sm text-slate-500">Loading doctors...</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead>
                <tr className="text-left text-slate-500">
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Department</th>
                  <th className="px-4 py-3">Availability</th>
                  <th className="px-4 py-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {doctors.map((doctor) => (
                  <tr key={doctor.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-semibold text-slate-700">{doctor.name}</td>
                    <td className="px-4 py-3">{doctor.specialization}</td>
                    <td className="px-4 py-3">{doctor.is_available ? "Available" : "Unavailable"}</td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => toggleAvailability(doctor)}
                        className="rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-blue-700"
                      >
                        Toggle Availability
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default ManageDoctors;
