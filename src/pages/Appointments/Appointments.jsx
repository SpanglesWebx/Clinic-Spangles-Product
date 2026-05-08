// D:\WebX-Clinic-Management\frontend\src\pages\Appointments\Appointments.jsx
import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

// Icons
import { TbSquareRoundedPlus, TbSortDescending2 } from "react-icons/tb";
import { IoChevronDownOutline } from "react-icons/io5";
import { FaEllipsisV, FaRegTrashAlt, FaSearch,FaChevronLeft, FaChevronRight, FaRegCalendarAlt } from "react-icons/fa";
import { FiEye, FiEdit } from "react-icons/fi";

const API = import.meta.env.VITE_API_URL;

export default function Appointments() {
  /* -------------------------------------------------------
     STATE
  ------------------------------------------------------- */
  const [rows, setRows] = useState([]);
  const [sort, setSort] = useState("oldest");
  const [openSort, setOpenSort] = useState(false);
  const [openRow, setOpenRow] = useState(null);
  const [search, setSearch] = useState("");

  const sortRef = useRef();

  // Date navigator: default to today's date in Asia/Kolkata formatted as YYYY-MM-DD
  const todayIST = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
  const [selectedDate, setSelectedDate] = useState(todayIST);

  /* -------------------------------------------------------
     FILTER - Search Patient ID / Name / Doctor Name
  ------------------------------------------------------- */
  const filteredRows = rows.filter((r) => {
    const q = search.toLowerCase();
    return (
      (r.patient?.patientId || "").toLowerCase().includes(q) ||
      (r.patient?.patientName || "").toLowerCase().includes(q) ||
      (r.doctor?.doctorName || "").toLowerCase().includes(q)
    );
  });

  {/* Helper for DD-MM-YYYY */}
  const formatDMY = (dateStr) => {
    if (!dateStr) return "";
    const [y, m, d] = dateStr.split("-");
    return `${d}-${m}-${y}`;
  };

  /* -------------------------------------------------------
     CLOSE SORT DROPDOWN ON OUTSIDE CLICK
  ------------------------------------------------------- */
  useEffect(() => {
    const handleClick = (e) => {
      if (sortRef.current && !sortRef.current.contains(e.target)) {
        setOpenSort(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  /* -------------------------------------------------------
     LOAD APPOINTMENTS FROM API (for selectedDate)
  ------------------------------------------------------- */
  const load = async () => {
    try {
      // If we have a selectedDate, request appointments for that date
      const url =
        `${API}/api/appointments?sort=${sort}` + (selectedDate ? `&date=${selectedDate}` : "");
      const list = await fetch(url).then((r) => r.json());
      setRows(list);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    load();
    // we intentionally depend on sort and selectedDate
  }, [sort, selectedDate]);

  /* -------------------------------------------------------
     DELETE APPOINTMENT
  ------------------------------------------------------- */
  const handleDelete = async (id) => {
    if (!confirm("Delete this appointment?")) return;
    await fetch(`${API}/api/appointments/${id}`, { method: "DELETE" });
    load();
  };

  /* -------------------------------------------------------
     DATE NAVIGATION
  ------------------------------------------------------- */
  const changeDateBy = (days) => {
    const d = new Date(selectedDate + "T00:00:00"); // interpret as local midnight
    d.setDate(d.getDate() + days);
    // convert to IST-based YYYY-MM-DD by using toLocaleDateString with Asia/Kolkata
    const newDate = d.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
    setSelectedDate(newDate);
  };

  return (
    <div className="bg-[#f7f8fa] min-h-screen px-8 py-6">

      {/* PAGE HEADER */}
      <div className="flex items-center justify-between mb-1">
        <h1 className="text-2xl font-semibold text-gray-800">Appointments</h1>

        <Link
          to="/appointments/new"
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm px-4 py-2 rounded-md"
        >
          <TbSquareRoundedPlus className="text-lg" />
          New Appointment
        </Link>
      </div>

      {/* BREADCRUMB */}
      <div className="text-sm text-gray-500 mb-6">
        <Link to="/" className="hover:text-blue-600">Home</Link> »{" "}
        <span className="text-gray-700 font-medium">Appointments</span>
      </div>

      {/* CARD WRAPPER */}
      <div className="bg-white shadow-sm border border-[#d6e4ff] p-5">

        {/* HEADER (COUNT + SEARCH + DATE NAV + SORT) */}
        <div className="flex flex-wrap items-center justify-between border-b border-[#d6e4ff] pb-3 mb-4">

          {/* LEFT: APPOINTMENT COUNT + SEARCH + DATE NAV */}
          <div className="flex items-center gap-4">

            {/* Total Count */}
            <h2 className="text-lg font-semibold text-gray-800">
              Total Appointments{" "}
              <span className="ml-2 bg-red-600 text-white text-xs px-2 py-0.5 rounded-full">
                {filteredRows.length}
              </span>
            </h2>

            {/* Search Box */}
            <div className="relative w-72">
              <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 w-4 h-4" />

              <input
                type="text"
                placeholder="Search Token / Patient ID / Name / Doctor..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="border rounded-md pl-10 pr-3 py-2 text-sm w-full 
                  placeholder-gray-400
                  transition-all
                  border-gray-300 text-gray-700
                  focus:border-blue-100 focus:ring-1 focus:ring-blue-100 outline-none"
              />
            </div>

            <div className="flex items-center gap-2">
              {/* Date Navigator Box */}
              <div className="flex items-center gap-2 border border-gray-300 bg-white text-gray-800 text-sm px-2 py-2 rounded-md shadow-sm">

                {/* Left Arrow */}
                <button
                  onClick={() => changeDateBy(-1)}
                  className="flex items-center justify-center w-3 h-3 "
                >
                  <FaChevronLeft className="text-gray-700 text-sm" />
                </button>

                {/* Date + Calendar */}
                <div className="flex items-center gap-2">
                  <span className="font-medium">{formatDMY(selectedDate)}</span>

                  <div className="relative">
                    <FaRegCalendarAlt className="text-gray-700 text-base cursor-pointer" />
                    
                    {/* Invisible Date Input */}
                    <input
                      type="date"
                      value={selectedDate}
                      onChange={(e) => onDateSelect(e.target.value)}
                      className="absolute inset-0 opacity-0 cursor-pointer"
                    />
                  </div>
                </div>

                {/* Right Arrow */}
                <button
                  onClick={() => changeDateBy(1)}
                  className="flex items-center justify-center w-3 h-3"
                >
                  <FaChevronRight className="text-gray-700 text-sm" />
                </button>

              </div>
            </div>
          </div>

          {/* RIGHT: SORT DROPDOWN */}
          <div className="relative" ref={sortRef}>
            <button
              onClick={() => setOpenSort(!openSort)}
              className="flex items-center gap-2 border border-gray-300 bg-white text-gray-800 text-sm px-3 py-2 rounded-md hover:border-blue-400"
            >
              <TbSortDescending2 className="text-black text-lg" />
              <span className="font-medium">Sort By : {sort === "newest" ? "Newest" : "Oldest"}</span>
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
                    className={`block w-full text-left px-4 py-2 hover:bg-[#f0f6ff] ${sort === s ? "font-semibold text-gray-900" : ""}`}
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
                <th className="px-6 py-3 text-center font-semibold">Token No</th>
                <th className="px-6 py-3 text-center font-semibold">Patient ID</th>
                <th className="px-6 py-3 text-center font-semibold">Patient Name</th>
                <th className="px-6 py-3 text-center font-semibold">Consultant</th>
                <th className="px-6 py-3 text-center font-semibold">Status</th>
                <th className="px-3 py-3 text-center">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#d6e4ff]">
              {filteredRows.map((r) => (
                <tr key={r._id} className="hover:bg-[#f9fbff]">
                  <td className="px-6 py-3 text-center">{r.tokenNo}</td>
                  <td className="px-6 py-3 text-center">#{r.patient?.patientId}</td>
                  <td className="px-6 py-3 text-center">{r.patient?.patientName}</td>
                  <td className="px-6 py-3 text-center"><b>{r.doctor?.doctorName}</b></td>
                  <td className="px-6 py-3 text-center">
<span
  className={`text-xs px-3 py-1 rounded-full font-medium
    ${r.status === "Register"
      ? "bg-red-100 text-red-700"
      : r.status === "Yet to Consult"
      ? "bg-yellow-100 text-yellow-700"
      : "bg-green-100 text-green-700"
    }`}
>
  {r.status}
</span>
                  </td>

                  {/* Row Menu (View / Edit / Delete) */}
                  <td className="px-3 py-3 text-center ">
                    <button
                      onClick={() =>
                        setOpenRow(openRow === r._id ? null : r._id)
                      }
                      className="p-2 rounded hover:bg-gray-100"
                    >
                      <FaEllipsisV />
                    </button>

                    {openRow === r._id && (
                      <div className="absolute right-0 mt-2 w-44 bg-white border rounded-md shadow-md z-50">
                        <Link
                          to={`/appointments/${r._id}`}
                          className="flex items-center gap-3 px-4 py-2 hover:bg-[#f0f6ff]"
                        >
                          <FiEye /> View
                        </Link>

                        {/* <Link
                          to={`/appointments/${r._id}/edit`}
                          className="flex items-center gap-3 px-4 py-2 hover:bg-[#f0f6ff]"
                        >
                          <FiEdit /> Edit
                        </Link> */}
                      </div>
                    )}
                  </td>
                </tr>
              ))}

              {/* Empty State */}
              {!rows.length && (
                <tr>
                  <td colSpan="6" className="px-6 py-8 text-center text-gray-500">
                    No appointments found for {selectedDate}.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

      </div>
    </div>
  );
}
