import React, { useEffect, useState } from "react";
import axios from "axios";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5001";

const AdminPanel = () => {
  const [stats, setStats] = useState({ totalDoctors: 0, totalPatients: 0, activeQueues: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const [doctorRes, queueRes] = await Promise.all([
        axios.get(`${API_URL}/doctors`),
        axios.get(`${API_URL}/queue/status`),
      ]);

      const queue = queueRes.data.queue || [];
      setStats({
        totalDoctors: (doctorRes.data || []).length,
        totalPatients: queueRes.data.stats?.total_patients || 0,
        activeQueues: queue.filter((item) => item.status === "waiting" || item.status === "in-progress").length,
      });
      setLoading(false);
    };

    load();
  }, []);

  const cards = [
    { title: "Total Doctors", value: stats.totalDoctors, color: "bg-blue-50 text-blue-700" },
    { title: "Total Patients Today", value: stats.totalPatients, color: "bg-cyan-50 text-cyan-700" },
    { title: "Active Queues", value: stats.activeQueues, color: "bg-amber-50 text-amber-700" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Admin Dashboard</h1>
        <p className="mt-1 text-sm text-slate-500">Central control for hospital queue operations</p>
      </div>

      {loading ? (
        <p className="rounded-xl bg-white p-6 text-sm text-slate-500 shadow-md">Loading dashboard...</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-3">
          {cards.map((card) => (
            <div key={card.title} className="rounded-2xl bg-white p-6 shadow-md transition hover:shadow-lg">
              <p className="text-sm text-slate-500">{card.title}</p>
              <p className={`mt-3 inline-block rounded-lg px-3 py-1 text-2xl font-bold ${card.color}`}>{card.value}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminPanel;
