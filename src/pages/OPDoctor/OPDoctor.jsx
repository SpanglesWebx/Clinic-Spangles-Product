// D:\WebX-Clinic-Management\frontend\src\pages\OPDoctor\OPDoctor.jsx
import React, { useEffect, useState, useRef } from "react";
import { Link } from "react-router-dom";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";
import { TbSortDescending2 } from "react-icons/tb";
import { IoChevronDownOutline } from "react-icons/io5";
import { FiEye } from "react-icons/fi";

const API = import.meta.env.VITE_API_URL;

export default function OPDoctor() {
  const [doctors, setDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("newest");
  const [openSort, setOpenSort] = useState(false);

  const sortRef = useRef(null);

  // Today in IST (YYYY-MM-DD)
  const todayIST = new Date().toLocaleDateString("en-CA", {
    timeZone: "Asia/Kolkata",
  });

  const [selectedDate, setSelectedDate] = useState(todayIST);

  /* -------------------------------------------------------
      Close sort dropdown on outside click
  ------------------------------------------------------- */
  useEffect(() => {
    const handler = (e) => {
      if (sortRef.current && !sortRef.current.contains(e.target)) {
        setOpenSort(false);
      }
    };

    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  /* -------------------------------------------------------
      Load doctor names
  ------------------------------------------------------- */
  useEffect(() => {
    fetch(`${API}/api/doctors/names`)
      .then((r) => r.json())
      .then(setDoctors)
      .catch(() => {});
  }, []);

  /* -------------------------------------------------------
      Navigation date helpers
  ------------------------------------------------------- */
  const changeDateBy = (days) => {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() + days);

    const newDate = d.toLocaleDateString("en-CA", {
      timeZone: "Asia/Kolkata",
    });

    setSelectedDate(newDate);
    if (selectedDoctor) loadPatients(selectedDoctor.doctorId, newDate);
  };

  const onDateSelect = (date) => {
    setSelectedDate(date);
    if (selectedDoctor) loadPatients(selectedDoctor.doctorId, date);
  };

  const formatDMY = (dateStr) => {
    if (!dateStr) return "";
    const [y, m, d] = dateStr.split("-");
    return `${d}-${m}-${y}`;
  };

  /* -------------------------------------------------------
      Load appointments for doctor
  ------------------------------------------------------- */
  const loadPatients = async (doctorId, date = selectedDate) => {
    if (!doctorId) return;

    setLoading(true);

    try {
      const res = await fetch(
        `${API}/api/opdoctor/${doctorId}?date=${date}`
      );
      const list = await res.json();
      setPatients(list);
    } catch (err) {
      console.error("LoadPatients Error:", err);
    } finally {
      setLoading(false);
    }
  };

  /* -------------------------------------------------------
      Select doctor
  ------------------------------------------------------- */
  const selectDoctor = (doc) => {
    setSelectedDoctor(doc);
    loadPatients(doc.doctorId);
  };

  /* -------------------------------------------------------
      Search + Sort
  ------------------------------------------------------- */
  const filteredPatients = patients
    .filter((p) => {
      const text =
        (p.tokenNo || "") +
        (p.patient?.patientId || "") +
        (p.patient?.patientName || "");
      return text.toLowerCase().includes(search.toLowerCase());
    })
    .sort((a, b) => {
      return sort === "newest"
        ? new Date(b.createdAt) - new Date(a.createdAt)
        : new Date(a.createdAt) - new Date(b.createdAt);
    });

  /* -------------------------------------------------------
      UI START
  ------------------------------------------------------- */
  return (
    <div className="bg-[#f7f8fa] min-h-screen px-8 py-6">
      {/* HEADER */}
      <div className="flex items-center justify-between mb-3">
        <h1 className="text-2xl font-semibold text-gray-800">OP Doctor</h1>
      </div>

      {/* BREADCRUMB */}
      <div className="text-sm text-gray-500 mb-6">
        Home » <span className="text-gray-700 font-medium">OP Doctor</span>
      </div>

      {/* SELECT DOCTOR */}
      <div className="bg-white border border-[#d6e4ff] p-5 mb-6 rounded-md">
        <h2 className="font-semibold text-gray-800 mb-3">Select Doctor</h2>

        <div className="flex gap-4 overflow-x-auto pb-2">
          {doctors.map((d) => (
            <button
              key={d._id}
              onClick={() => selectDoctor(d)}
              className={`px-4 py-2 rounded-md border text-sm whitespace-nowrap ${
                selectedDoctor?._id === d._id
                  ? "bg-blue-600 text-white border-blue-700"
                  : "bg-[#f0f6ff] text-gray-800 border-[#d6e4ff] hover:bg-blue-100"
              }`}
            >
              {d.doctorName}
            </button>
          ))}
        </div>
      </div>

      {/* PATIENT LIST */}
      {selectedDoctor && (
        <div className="bg-white border border-[#d6e4ff] p-5 rounded-md">
          {/* HEADER ROW */}
          <div className="flex flex-wrap items-center justify-between border-b border-[#d6e4ff] pb-3 mb-4">
            {/* LEFT */}
            <div className="flex items-center gap-4">
              <h2 className="text-lg font-semibold text-gray-800">
                {selectedDoctor.doctorName}'s Patients
                <span className="ml-2 bg-red-600 text-white text-xs px-2 py-0.5 rounded-full">
                  {filteredPatients.length}
                </span>
              </h2>

              {/* SEARCH */}
              <div className="relative w-72">
                <input
                  type="text"
                  placeholder="Search Token / Patient ID / Name..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="border rounded-md pl-3 pr-3 py-2 text-sm w-full border-gray-300 text-gray-700 focus:border-blue-100 focus:ring-1 focus:ring-blue-100 outline-none"
                />
              </div>

              {/* DATE PICKER */}
              <div className="relative flex items-center gap-2 border border-gray-300 bg-white text-gray-800 text-sm px-2 py-2 rounded-md shadow-sm">
                <button type="button" onClick={() => changeDateBy(-1)}>
                  <FaChevronLeft className="text-gray-700 text-sm" />
                </button>

                <div className="relative flex items-center gap-2">
                  <span className="font-medium">{formatDMY(selectedDate)}</span>
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => onDateSelect(e.target.value)}
                    className="absolute left-0 top-0 w-full h-full opacity-0 cursor-pointer"
                  />
                </div>

                <button type="button" onClick={() => changeDateBy(1)}>
                  <FaChevronRight className="text-gray-700 text-sm" />
                </button>
              </div>
            </div>

            {/* RIGHT SIDE SORT */}
            <div className="relative" ref={sortRef}>
              <button
                onClick={() => setOpenSort(!openSort)}
                className="flex items-center gap-2 border border-gray-300 bg-white text-gray-800 text-sm px-3 py-2 rounded-md hover:border-blue-400"
              >
                <TbSortDescending2 className="text-black text-lg" />
                <span className="font-medium">
                  Sort By : {sort === "newest" ? "Newest" : "Oldest"}
                </span>
                <IoChevronDownOutline className="text-gray-500 text-sm" />
              </button>

              {openSort && (
                <div className="absolute right-0 mt-1 w-40 bg-white border border-gray-200 rounded-md shadow-lg z-10">
                  {["newest", "oldest"].map((s) => (
                    <button
                      key={s}
                      onClick={() => {
                        setSort(s);
                        setOpenSort(false);
                      }}
                      className={`block w-full text-left px-4 py-2 hover:bg-[#f0f6ff] ${
                        sort === s ? "font-semibold text-gray-900" : ""
                      }`}
                    >
                      {s === "newest" ? "Newest" : "Oldest"}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* TABLE */}
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm text-gray-700 border border-[#d6e4ff] border-collapse">
              <thead className="bg-[#f0f6ff]">
                <tr>
                  <th className="px-4 py-3 text-center font-semibold">
                    Token No
                  </th>
                  <th className="px-4 py-3 text-center font-semibold">
                    Patient ID
                  </th>
                  <th className="px-4 py-3 text-center font-semibold">
                    Patient Name
                  </th>
                  <th className="px-4 py-3 text-center font-semibold">
                    Status
                  </th>
                  <th className="px-4 py-3 text-center font-semibold">
                    Action
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#d6e4ff]">
                {loading ? (
                  <tr>
                    <td colSpan="5" className="text-center py-6 text-gray-500">
                      Loading...
                    </td>
                  </tr>
                ) : filteredPatients.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="text-center py-6 text-gray-500">
                      No patients found.
                    </td>
                  </tr>
                ) : (
                  filteredPatients.map((p) => (
                    <tr key={p._id} className="hover:bg-[#f9fbff]">
                      <td className="px-4 py-3 text-center">{p.tokenNo}</td>
                      <td className="px-4 py-3 text-center">
                        #{p.patient.patientId}
                      </td>
                      <td className="px-4 py-3 text-center">
                        {p.patient.patientName}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span
                          className={`text-xs px-3 py-1 rounded-full font-medium ${
                            p.status === "Register"
                              ? "bg-red-100 text-red-700"
                              : p.status === "Yet to Consult"
                              ? "bg-yellow-100 text-yellow-700"
                              : "bg-green-100 text-green-700"
                          }`}
                        >
                          {p.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
<Link to={`/opdoctor/${p.patient.patientId}`}>
  <FiEye className="inline-block text-gray-600 text-lg cursor-pointer" />
</Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
