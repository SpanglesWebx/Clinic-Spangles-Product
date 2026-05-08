import React, { useEffect, useState, useRef } from "react";
import { Link } from "react-router-dom";
import { FaEllipsisV } from "react-icons/fa";
import { TbSquareRoundedPlus, TbSortDescending2  } from "react-icons/tb";
import { IoChevronDownOutline } from "react-icons/io5";
import { FiEye, FiEdit } from "react-icons/fi";
import { FaRegTrashAlt } from "react-icons/fa";

const API = import.meta.env.VITE_API_URL;

export default function Patients() {
  const [sort, setSort] = useState("newest");
  const [rows, setRows] = useState([]);
  const [count, setCount] = useState(0);
  const [openSort, setOpenSort] = useState(false);
  const [openRow, setOpenRow] = useState(null);
  const sortRef = useRef();

  const [search, setSearch] = useState("");

  const filteredRows = rows.filter((r) => {
  const q = search.toLowerCase();

  return (
    r.patientId.toLowerCase().includes(q) ||
    r.patientName.toLowerCase().includes(q)
  );
});

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (sortRef.current && !sortRef.current.contains(e.target)) {
        setOpenSort(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const load = async () => {
    const [listRes, countRes] = await Promise.all([
      fetch(`${API}/api/patients?sort=${sort}`).then((r) => r.json()),
      fetch(`${API}/api/patients/count`).then((r) => r.json()),
    ]);
    setRows(listRes);
    setCount(countRes.count || listRes.length);
  };

  useEffect(() => {
    load();
  }, [sort]);

   {/* SEARCH BOX */}
  useEffect(() => {
  const saved = localStorage.getItem("patientSearch");
  if (saved) setSearch(saved);
}, []);

  const handleDelete = async (id) => {
    if (!confirm("Delete this patient?")) return;
    await fetch(`${API}/api/patients/${id}`, { method: "DELETE" });
    load();
  };

  const fmt = (d) => (d ? new Date(d).toLocaleDateString("en-GB") : "-");

  return (
    <div className="bg-[#f7f8fa] min-h-screen px-8 py-6">
      {/* Header Section */}
      <div className="flex items-center justify-between mb-1">
        <h1 className="text-2xl font-semibold text-gray-800">Patients</h1>
        <Link
          to="/patients/new"
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm px-4 py-2 rounded-md shadow-sm"
        >
          <TbSquareRoundedPlus className="text-lg" />
          Add New Patient
        </Link>
      </div>

      {/* Breadcrumb */}
      <div className="text-sm text-gray-500 mb-6">
        <Link to="/" className="hover:text-blue-600">
          Home
        </Link>{" "}
        » <span className="text-gray-700 font-medium">Patients</span>
      </div>

      {/* Table Card */}
      <div className="bg-white shadow-sm border border-[#d6e4ff] p-5 min-h-[70vh]">

        {/* Card Header */}
        <div className="-mx-5 px-5 flex items-center justify-between border-b border-[#d6e4ff] pb-3 mb-4">
<div className="flex items-center gap-4">
  <h2 className="text-lg font-semibold text-gray-800">
    Total Patients{" "}
    <span className="ml-2 bg-red-600 text-white text-xs px-2 py-0.5 rounded-full">
      {filteredRows.length}
    </span>
  </h2>

  {/* SEARCH BOX */}
<input
  type="text"
  placeholder="Search Patient ID / Name..."
  value={search}
  onChange={(e) => {
    setSearch(e.target.value);
    localStorage.setItem("patientSearch", e.target.value);
  }}
  className="border border-gray-300 rounded-md px-3 py-2 text-sm w-64
  focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
/>

</div>


          {/* Sort Dropdown */}
          <div className="relative" ref={sortRef}>
            <button
              onClick={() => setOpenSort(!openSort)}
              className="flex items-center gap-2 border border-gray-300 bg-white text-gray-800 text-sm px-3 py-2 rounded-md hover:border-blue-400 transition-colors"
            >
              <TbSortDescending2  className=" text-lg" />
              <span className="font-medium">
                Sort By : {sort === "newest" ? "Newest" : "Oldest"}
              </span>
              <IoChevronDownOutline className="text-gray-500 text-sm" />
            </button>

            {openSort && (
              <div className="absolute right-0 mt-1 w-40 bg-white border border-gray-200 rounded-md shadow-lg z-10">
                <button
                  onClick={() => {
                    setSort("newest");
                    setOpenSort(false);
                  }}
                  className={`block w-full text-left px-4 py-2 text-gray-700 hover:bg-[#f0f6ff] ${
                    sort === "newest" ? "font-semibold text-blue-600" : ""
                  }`}
                >
                  Newest
                </button>
                <button
                  onClick={() => {
                    setSort("oldest");
                    setOpenSort(false);
                  }}
                  className={`block w-full text-left px-4 py-2 text-gray-700 hover:bg-[#f0f6ff] ${
                    sort === "oldest" ? "font-semibold text-blue-600" : ""
                  }`}
                >
                  Oldest
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Table ////////////////////////////////////////////////////// */}
        <div className="overflow-x-auto lg:overflow-x-visible">
          <table className="min-w-full text-sm text-gray-700 border border-[#d6e4ff] border-collapse">
            <thead className="bg-[#f0f6ff] text-gray-700 border-b border-[#d6e4ff]">
              <tr>
                <th className="px-6 py-3 text-center font-semibold border-[#d6e4ff]">
                  Patient ID
                </th>
                <th className="px-6 py-3 text-center font-semibold">Patient Name</th>
                <th className="px-6 py-3 text-center font-semibold">Gender</th>
                <th className="px-6 py-3 text-center font-semibold">Mobile Num</th>
                {/* <th className="px-6 py-3 text-center font-semibold">Department</th>
                <th className="px-6 py-3 text-center font-semibold">Doctor Name</th>
                <th className="px-6 py-3 text-center font-semibold">Last Visit</th> */}
                <th className="px-6 py-3 text-center font-semibold">Status</th>
                <th className="px-3 py-3 text-center"></th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#d6e4ff]">
              {filteredRows.map((r) => (
                <tr key={r._id} className="hover:bg-[#f9fbff] transition-all">
                  <td className="px-6 py-3 text-center text-gray-800">
                    #{r.patientId}
                  </td>
                  <td className="px-6 py-3 text-center"><b>{r.patientName}</b></td>
                  <td className="px-6 py-3 text-center">{r.gender}</td>
                  <td className="px-6 py-3 text-center">{r.mobile}</td>

                  {/* <td className="px-6 py-3">{r.department}</td>
                  <td className="px-6 py-3"><span><b>{r.doctorName}</b></span></td>
                  <td className="px-6 py-3">{fmt(r.lastVisit)}</td> */}

<td className="px-6 py-3 text-center">
  <span
    className={`text-xs px-3 py-1 rounded-full font-medium ${
      r.patientType === "In Patient"
        ? "bg-purple-100 text-purple-700"
        : "bg-orange-100 text-orange-700"
    }`}
  >
    {r.patientType}
  </span>
</td>

                  <td className="px-3 py-3 text-center">
                    <button
                      onClick={() =>
                        setOpenRow(openRow === r._id ? null : r._id)
                      }
                      className="p-2 rounded hover:bg-gray-100 text-gray-600"
                    >
                      <FaEllipsisV />
                    </button>

{openRow === r._id && (
  <div className="absolute right-13 mt-2 w-35 rounded-md border border-gray-200 bg-white shadow-md z-10">

    {/* View — ALWAYS visible */}
    <Link
      to={`/patients/${r._id}`}
      className="flex items-center gap-3 px-4 py-2 hover:bg-[#f0f6ff] text-gray-700"
    >
      <FiEye className="text-gray-600 text-[15px]" />
      <span>View Details</span>
    </Link>

    {/* Edit — ONLY when status is Active */}
    {r.status === "Active" && (
      <Link
        to={`/patients/${r._id}/edit`}
        className="flex items-center gap-3 px-4 py-2 hover:bg-[#f0f6ff] text-gray-700"
      >
        <FiEdit className="text-gray-600 text-[15px]" />
        <span>Edit</span>
      </Link>
    )}
  </div>
)}

                  </td>
                </tr>
              ))}

              {!rows.length && (
                <tr>
                  <td
                    className="px-6 py-8 text-center text-gray-500"
                    colSpan={8}
                  >
                    No patients found.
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









