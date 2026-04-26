import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { getPatientToken } from "../utils/auth";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5001";

const PatientTrack = () => {
  const [token, setToken] = useState(getPatientToken());
  const [queue, setQueue] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchQueue = async () => {
    const response = await axios.get(`${API_URL}/queue/status`);
    setQueue(response.data.queue || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchQueue();
    const timer = setInterval(fetchQueue, 5000);
    return () => clearInterval(timer);
  }, []);

  const patient = useMemo(() => queue.find((item) => item.token === token), [queue, token]);
  const waitingForDoctor = useMemo(
    () => queue.filter((item) => item.doctor_id === patient?.doctor_id && item.status === "waiting"),
    [queue, patient]
  );

  const position = patient ? waitingForDoctor.findIndex((item) => item.id === patient.id) + 1 : 0;

  return (
    <div className="rounded-2xl bg-white p-6 shadow-md">
      <h2 className="text-xl font-bold text-slate-800">Track My Queue</h2>
      <p className="mt-1 text-sm text-slate-500">Enter your token to see your live status</p>

      <input
        value={token}
        onChange={(e) => setToken(e.target.value.toUpperCase())}
        placeholder="Enter token (e.g. T0007)"
        className="mt-4 w-full rounded-xl border border-slate-200 px-4 py-3 focus:border-blue-500 focus:outline-none"
      />

      {loading ? (
        <p className="mt-4 text-sm text-slate-500">Loading queue...</p>
      ) : !patient ? (
        <div className="mt-4 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
          <p className="text-4xl">🔎</p>
          <p className="mt-2 text-sm text-slate-600">Token not found in active queue.</p>
        </div>
      ) : (
        <div className="mt-4 rounded-xl border border-blue-100 bg-blue-50 p-5">
          <p><span className="font-semibold">Token:</span> {patient.token}</p>
          <p><span className="font-semibold">Doctor:</span> {patient.doctor_name}</p>
          <p><span className="font-semibold">Status:</span> {patient.status}</p>
          <p><span className="font-semibold">Queue Position:</span> {patient.status === "waiting" ? position : "-"}</p>
        </div>
      )}
    </div>
  );
};

export default PatientTrack;
