// D:\WebX-Clinic-Management\frontend\src\pages\OPNurse\OPNurse.jsx
import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import OPNurseModal from "./OPNurseModal.jsx";

// Icons
import { TbSquareRoundedPlus, TbSortDescending2 } from "react-icons/tb";
import { IoChevronDownOutline } from "react-icons/io5";
import { FaEllipsisV, FaRegTrashAlt, FaSearch, FaChevronLeft, FaChevronRight, FaRegCalendarAlt,FaClipboardList } from "react-icons/fa";
import { FiEye, FiEdit } from "react-icons/fi";

const API = import.meta.env.VITE_API_URL;

export default function OPNurse() {
  const [rows, setRows] = useState([]);
  const [sort, setSort] = useState("oldest");
  const [openSort, setOpenSort] = useState(false);
  const [openRow, setOpenRow] = useState(null);
  const [search, setSearch] = useState("");
  const sortRef = useRef();


    const [openVitals, setOpenVitals] = useState(false);
    const [activeRow, setActiveRow] = useState(null);


  const todayIST = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
  const [selectedDate, setSelectedDate] = useState(todayIST);

  const filteredRows = rows.filter((r) => {
    const q = search.toLowerCase();
    return (
      (r.patient?.patientId || "").toLowerCase().includes(q) ||
      (r.patient?.patientName || "").toLowerCase().includes(q) ||
      (r.doctor?.doctorName || "").toLowerCase().includes(q)
    );
  });

  const formatDMY = (dateStr) => {
    if (!dateStr) return "";
    const [y, m, d] = dateStr.split("-");
    return `${d}-${m}-${y}`;
  };

  useEffect(() => {
    const handleClick = (e) => {
      if (sortRef.current && !sortRef.current.contains(e.target)) {
        setOpenSort(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const load = async () => {
    try {
      const url = `${API}/api/opnurses?sort=${sort}` + (selectedDate ? `&date=${selectedDate}` : "");
      const list = await fetch(url).then((r) => r.json());
      setRows(list);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    load();
  }, [sort, selectedDate]);

  const handleDelete = async (id) => {
    if (!confirm("Delete this OPNurse entry?")) return;
    await fetch(`${API}/api/opnurses/${id}`, { method: "DELETE" });
    load();
  };

  const changeDateBy = (days) => {
    const d = new Date(selectedDate + "T00:00:00");
    d.setDate(d.getDate() + days);
    const newDate = d.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
    setSelectedDate(newDate);
  };

  // invisible date input handler
  const onDateSelect = (val) => setSelectedDate(val);

  return (
    <div className="bg-[#f7f8fa] min-h-screen px-8 py-6">
      <div className="flex items-center justify-between mb-1">
        <h1 className="text-2xl font-semibold text-gray-800">OP Nurse</h1>

        {/* <Link
          to="/opnurse/new"
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm px-4 py-2 rounded-md"
        >
          <TbSquareRoundedPlus className="text-lg" />
          New Appointment
        </Link> */}
      </div>

      <div className="text-sm text-gray-500 mb-6">
        <Link to="/" className="hover:text-blue-600">Home</Link> »{" "}
        <span className="text-gray-700 font-medium">OP Nurse</span>
      </div>

      <div className="bg-white shadow-sm border border-[#d6e4ff] p-5">
        <div className="flex flex-wrap items-center justify-between border-b border-[#d6e4ff] pb-3 mb-4">
          <div className="flex items-center gap-4">
            <h2 className="text-lg font-semibold text-gray-800">
              Total Entries{" "}
              <span className="ml-2 bg-red-600 text-white text-xs px-2 py-0.5 rounded-full">
                {filteredRows.length}
              </span>
            </h2>

            <div className="relative w-72">
              <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 w-4 h-4" />
              <input
                type="text"
                placeholder="Search Token / Patient ID / Name / Doctor..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="border rounded-md pl-10 pr-3 py-2 text-sm w-full placeholder-gray-400 transition-all border-gray-300 text-gray-700 focus:border-blue-100 focus:ring-1 focus:ring-blue-100 outline-none"
              />
            </div>

            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2 border border-gray-300 bg-white text-gray-800 text-sm px-2 py-2 rounded-md shadow-sm">
                <button onClick={() => changeDateBy(-1)} className="flex items-center justify-center w-3 h-3 ">
                  <FaChevronLeft className="text-gray-700 text-sm" />
                </button>

                <div className="flex items-center gap-2">
                  <span className="font-medium">{formatDMY(selectedDate)}</span>
                  <div className="relative">
                    <FaRegCalendarAlt className="text-gray-700 text-base cursor-pointer" />
                    <input type="date" value={selectedDate} onChange={(e) => onDateSelect(e.target.value)} className="absolute inset-0 opacity-0 cursor-pointer" />
                  </div>
                </div>

                <button onClick={() => changeDateBy(1)} className="flex items-center justify-center w-3 h-3">
                  <FaChevronRight className="text-gray-700 text-sm" />
                </button>
              </div>
            </div>
          </div>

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

                  <td className="px-3 py-3 text-center relative">
                    <button
                      onClick={() => {
                        setActiveRow(r);
                        setOpenVitals(true);
                      }}
                      className="p-2 rounded hover:bg-gray-100"
                    >
                      <FaClipboardList />
                    </button>
                  </td>
                </tr>
              ))}

              {!rows.length && (
                <tr>
                  <td colSpan="6" className="px-6 py-8 text-center text-gray-500">
                    No OPNurse entries found for {selectedDate}.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <OPNurseModal
          open={openVitals}
          entry={activeRow}
          onClose={() => setOpenVitals(false)}
          onSaved={() => {
            // reload list and clear selection
            setOpenVitals(false);
            setActiveRow(null);
            load(); // reload function already defined in this file
          }}
        />

      </div>
    </div>
  );
}
