import React, { useEffect, useState } from "react";
import { FaTimes, FaLock, FaLockOpen } from "react-icons/fa";

const API = import.meta.env.VITE_API_URL;

export default function DoctorDepartmentModal({ open, onClose }) {
  const [deptName, setDeptName] = useState("");
  const [saving, setSaving] = useState(false);
  const [rows, setRows] = useState([]);
  const [confirmId, setConfirmId] = useState(null);

  // LOAD LIST
  const load = async () => {
    try {
      const r = await fetch(`${API}/api/doctor-departments`);
      setRows(await r.json());
    } catch {
      setRows([]);
    }
  };

  useEffect(() => {
    if (open) load();
  }, [open]);

  // ADD NEW
  const handleAdd = async () => {
    if (!deptName.trim()) return;

    setSaving(true);
    await fetch(`${API}/api/doctor-departments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: deptName }),
    });

    setDeptName("");
    setSaving(false);
    load();
  };

  // TOGGLE STATUS
  const toggleStatus = async (id) => {
    await fetch(`${API}/api/doctor-departments/${id}/toggle`, {
      method: "PUT",
    });
    load();
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white w-full max-w-2xl rounded-lg shadow-lg border border-gray-200">
        
        {/* HEADER */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-800">Doctor Department</h2>
          <button onClick={onClose}>
            <FaTimes className="text-gray-600 hover:text-red-500" size={20} />
          </button>
        </div>

        {/* BODY */}
        <div className="p-6 space-y-6">

          {/* ADD NEW */}
          <div className="flex gap-3">
            <input
              type="text"
              placeholder="Enter Department"
              value={deptName}
              onChange={(e) => setDeptName(e.target.value)}
              className="border border-gray-300 rounded-md px-3 py-2 w-full"
            />

            <button
              onClick={handleAdd}
              disabled={saving}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 rounded-md"
            >
              +Department
            </button>
          </div>

{/* TABLE */}
<div className="overflow-x-auto">
  <table className="min-w-full text-sm text-gray-700 border border-[#d6e4ff] border-collapse">
    <thead className="bg-[#f0f6ff]">
      <tr>
        <th className="px-6 py-3 text-center font-semibold border-[#d6e4ff]">
          S.No
        </th>
        <th className="px-6 py-3 text-left font-semibold border-[#d6e4ff]">
          Department Name
        </th>
        <th className="px-6 py-3 text-center font-semibold border-[#d6e4ff]">
          Status
        </th>
        <th className="px-6 py-3 text-center font-semibold border-[#d6e4ff]">
          Action
        </th>
      </tr>
    </thead>

    <tbody className="divide-y divide-[#d6e4ff]">
      {rows.map((d, i) => (
        <tr key={d._id} className="hover:bg-[#f9fbff]">
          <td className="px-6 py-3 text-center">{i + 1}</td>

          <td className="px-6 py-3 text-left">{d.name}</td>

          <td className="px-6 py-3 text-center">
            <span
              className={`text-xs px-3 py-1 rounded-full font-medium
                ${
                  d.status === "Active"
                    ? "bg-green-100 text-green-700"
                    : "bg-red-100 text-red-600"
                }`}
            >
              {d.status}
            </span>
          </td>

          <td className="px-6 py-3 text-center">
            <button
onClick={() => d.status === "Active" && setConfirmId(d._id)}
disabled={d.status !== "Active"}
className={`p-2 rounded-md ${
  d.status === "Active" ? "hover:bg-gray-100 cursor-pointer" : "opacity-40 cursor-not-allowed"
}`}
            >
              {d.status === "Active" ? (
                <FaLockOpen className="text-green-600" />
              ) : (
                <FaLock className="text-red-600" />
              )}
            </button>
          </td>
        </tr>
      ))}

      {!rows.length && (
        <tr>
          <td
            colSpan={4}
            className="px-6 py-8 text-center text-gray-500"
          >
            No Departments Added Yet.
          </td>
        </tr>
      )}
    </tbody>
  </table>
</div>

{confirmId && (
  <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
    <div className="bg-white rounded-lg shadow-xl p-6 w-[400px] text-center">

      <div className="text-5xl mb-4 text-red-500">🔒</div>

      <h2 className="text-lg font-semibold mb-6">
        Are you sure you want to <span className="text-red-600">LOCK</span> this department?
      </h2>

      <div className="flex justify-center gap-4">
        <button
          className="px-4 py-2 rounded-md bg-gray-300 hover:bg-gray-400"
          onClick={() => setConfirmId(null)}
        >
          No, Cancel
        </button>

        <button
          className="px-4 py-2 rounded-md bg-red-600 text-white hover:bg-red-700"
          onClick={async () => {
            await toggleStatus(confirmId);
            setConfirmId(null);
          }}
        >
          Yes, LOCK
        </button>
      </div>

    </div>
  </div>
)}

        </div>
      </div>
    </div>
  );
}
