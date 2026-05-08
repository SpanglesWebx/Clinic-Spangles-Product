import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { FaEllipsisV } from "react-icons/fa";
import { IoChevronDownOutline } from "react-icons/io5";
import { TbSquareRoundedPlus, TbSortDescending2 } from "react-icons/tb";
import { FiEye, FiEdit } from "react-icons/fi";
import { FaRegTrashAlt } from "react-icons/fa";

const API = import.meta.env.VITE_API_URL;

export default function Nurses() {
  const [sort, setSort] = useState("newest");
  const [rows, setRows] = useState([]);
  const [count, setCount] = useState(0);
  const [openRow, setOpenRow] = useState(null);
  const [openSort, setOpenSort] = useState(false);
  const sortRef = useRef();
    const [search, setSearch] = useState("");
  
    const filteredRows = rows.filter((r) => {
    const q = search.toLowerCase();
  
    return (
      r.nurseId.toLowerCase().includes(q) ||
      r.nurseName.toLowerCase().includes(q)
    );
  });

  // Handle outside click to close sort dropdown
  useEffect(() => {
    const handleOutside = (e) => {
      if (sortRef.current && !sortRef.current.contains(e.target))
        setOpenSort(false);
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  // Load data
  const load = async () => {
    try {
      const [list, c] = await Promise.all([
        fetch(`${API}/api/nurses?sort=${sort}`).then((r) => r.json()),
        fetch(`${API}/api/nurses/count`).then((r) => r.json()),
      ]);
      setRows(list);
      setCount(c.count || list.length);
    } catch (err) {
      console.error("Error loading nurses:", err);
    }
  };
  useEffect(() => {
    load();
  }, [sort]);

  // Delete handler
  const handleDelete = async (id) => {
    if (!confirm("Delete this nurse?")) return;
    await fetch(`${API}/api/nurses/${id}`, { method: "DELETE" });
    load();
  };

  return (
    <div className="bg-[#f7f8fa] min-h-screen px-8 py-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-1">
        <h1 className="text-2xl font-semibold text-gray-800">Nurses</h1>
        <Link
          to="/nurses/new"
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm px-4 py-2 rounded-md"
        >
          <TbSquareRoundedPlus className="text-lg" /> New Nurse
        </Link>
      </div>

      {/* Breadcrumb */}
      <div className="text-sm text-gray-500 mb-6">
        <Link to="/" className="hover:text-blue-600">
          Home
        </Link>{" "}
        » <span className="text-gray-700 font-medium">Nurses</span>
      </div>

      {/* Table Wrapper */}
      <div className="bg-white shadow-sm border border-[#d6e4ff] p-5">
        {/* Top bar */}
        <div className="flex items-center justify-between border-b border-[#d6e4ff] pb-3 mb-4">
<div className="flex items-center gap-4">
  <h2 className="text-lg font-semibold text-gray-800">
    Total Nurses{" "}
    <span className="ml-2 bg-red-600 text-white text-xs px-2 py-0.5 rounded-full">
      {filteredRows.length}
    </span>
  </h2>

  {/* SEARCH BOX */}
  <input
    type="text"
    placeholder="Search Doctor ID / Name..."
    value={search}
    onChange={(e) => setSearch(e.target.value)}
    className="border border-gray-300 rounded-md px-3 py-2 text-sm w-64 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
  />
</div>


          {/* Sort Dropdown */}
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

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm text-gray-700 border border-[#d6e4ff] border-collapse">
            <thead className="bg-[#f0f6ff]">
              <tr>
                <th className="px-6 py-3 text-left font-semibold">Nurse ID</th>
                <th className="px-6 py-3 text-left font-semibold">Nurse Name</th>
                <th className="px-6 py-3 text-left font-semibold">Gender</th>
                <th className="px-6 py-3 text-left font-semibold">Designation</th>
                <th className="px-6 py-3 text-left font-semibold">Qualification</th>
                <th className="px-6 py-3 text-left font-semibold">Total Experience</th>
                <th className="px-6 py-3 text-left font-semibold">Joining Date</th>
                <th className="px-6 py-3 text-left font-semibold">Status</th>
                <th className="px-3 py-3 text-right"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#d6e4ff]">
              {filteredRows.map(r => (
                <tr key={r._id} className="hover:bg-[#f9fbff]">
                  <td className="px-6 py-3 font-mono">#{r.nurseId}</td>

                  {/* Nurse Name + Image */}
                  <td className="px-6 py-3 flex items-center gap-3">
                    {/* <img
                      src={
                        r.profileImage
                          ? `${API}/${r.profileImage}`
                          : "/no-image.png"
                      }
                      onError={(e) => (e.currentTarget.style.display = "none")}
                      alt={r.nurseName}
                      className="w-9 h-9 rounded-full object-cover"
                    /> */}
                    <span className="font-semibold">{r.nurseName}</span>
                  </td>

                  <td className="px-6 py-3">{r.gender}</td>
                  <td className="px-6 py-3">{r.designation || "-"}</td>
                  <td className="px-6 py-3">
                    {r.education && r.education.length > 0
                      ? r.education[0].qualification
                      : "-"}
                  </td>
                  <td className="px-6 py-3">{r.totalExperience || "-"}</td>
                  <td className="px-6 py-3">
                    {r.joiningDate
                      ? new Date(r.joiningDate).toLocaleDateString("en-GB", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })
                      : "-"}
                  </td>

                  <td className="px-6 py-3">
                    <span
                      className={`text-xs px-3 py-1 rounded-full font-medium ${
                        r.status === "Active"
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {r.status}
                    </span>
                  </td>

                  {/* Actions */}
                  <td className="px-3 py-3 text-right ">
                    <button
                      onClick={() =>
                        setOpenRow(openRow === r._id ? null : r._id)
                      }
                      className="p-2 rounded hover:bg-gray-100"
                    >
                      <FaEllipsisV />
                    </button>

                    {openRow === r._id && (
                      <div className="absolute right-3 mt-2 w-44 rounded-md border border-gray-200 bg-white shadow-md z-10">
                        <Link
                          to={`/nurses/${r._id}`}
                          className="flex items-center gap-3 px-4 py-2 hover:bg-[#f0f6ff] text-gray-700"
                        >
                          <FiEye className="text-gray-600 text-[15px]" />
                          <span>View Details</span>
                        </Link>

{/* Edit → ONLY SHOW IF ACTIVE */}
{r.status === "Active" && (
  <Link
    to={`/nurses/${r._id}/edit`}
    className="flex items-center gap-3 px-4 py-2 hover:bg-[#f0f6ff] text-gray-700"
  >
    <FiEdit className="text-gray-600 text-[15px]" />
    <span>Edit</span>
  </Link>
)}


                        {/* <button
                          onClick={() => handleDelete(r._id)}
                          className="flex items-center gap-3 w-full px-4 py-2 hover:bg-[#f0f6ff] text-gray-700"
                        >
                          <FaRegTrashAlt className="text-gray-600 text-[15px]" />
                          <span>Delete</span>
                        </button> */}
                      </div>
                    )}
                  </td>
                </tr>
              ))}
              {!rows.length && (
                <tr>
                  <td
                    colSpan={9}
                    className="px-6 py-8 text-center text-gray-500"
                  >
                    No nurses found.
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
