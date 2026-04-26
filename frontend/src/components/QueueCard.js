import React from "react";

const statusColorMap = {
  waiting: "bg-amber-100 text-amber-700",
  "in-progress": "bg-blue-100 text-blue-700",
  completed: "bg-emerald-100 text-emerald-700",
};

const QueueCard = ({ patient }) => {
  return (
    <div className="rounded-2xl bg-white p-5 shadow-md transition hover:-translate-y-0.5 hover:shadow-xl">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Token</p>
          <h3 className="mt-1 text-xl font-semibold text-slate-800">{patient.token}</h3>
        </div>
        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
            statusColorMap[patient.status] || "bg-slate-100 text-slate-700"
          }`}
        >
          {patient.status}
        </span>
      </div>
      <div className="mt-5 space-y-1 text-sm text-slate-600">
        <p>
          <span className="font-semibold text-slate-700">Patient:</span> {patient.name}
        </p>
        <p>
          <span className="font-semibold text-slate-700">Doctor:</span> {patient.doctor_name || "Not assigned"}
        </p>
        <p>
          <span className="font-semibold text-slate-700">Specialization:</span>{" "}
          {patient.specialization || "N/A"}
        </p>
      </div>
    </div>
  );
};

export default QueueCard;
