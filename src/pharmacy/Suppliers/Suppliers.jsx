import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { TbSquareRoundedPlus } from "react-icons/tb";
import { FaEllipsisV } from "react-icons/fa";
import { FiEye, FiEdit } from "react-icons/fi";
import { TbSortDescending2 } from "react-icons/tb";
import { IoChevronDownOutline } from "react-icons/io5";

const API = import.meta.env.VITE_API_URL;

export default function Suppliers() {
  const [rows, setRows] = useState([]);
  const [search, setSearch] = useState("");
  const [openRow, setOpenRow] = useState(null);

  const [sort, setSort] = useState("newest");
  const [openSort, setOpenSort] = useState(false);
  const sortRef = useRef(null);

  // 🔹 FETCH SUPPLIERS (API LATER)
  useEffect(() => {
    const fetchSuppliers = async () => {
      try {
        const res = await fetch(`${API}/api/suppliers`);
        const data = await res.json();

        setRows(data);
      } catch (err) {
        console.error("Failed to load suppliers", err);
      }
    };

    fetchSuppliers();
  }, []);

  // 🔹 CLOSE SORT DROPDOWN
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (sortRef.current && !sortRef.current.contains(e.target)) {
        setOpenSort(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () =>
      document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredRows = rows.filter((r) => {
    const q = search.toLowerCase();
    return (
      r.supplierName?.toLowerCase().includes(q) ||
      r.supplierCode?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="bg-[#f7f8fa] min-h-screen px-8 py-6">
      {/* HEADER */}
      <div className="flex items-center justify-between mb-1">
        <h1 className="text-2xl font-semibold text-gray-800">
          Suppliers
        </h1>

        <Link
          to="/pharmacy/suppliers/add"
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700
                     text-white text-sm px-4 py-2 rounded-md shadow-sm"
        >
          <TbSquareRoundedPlus className="text-lg" />
          Add Supplier
        </Link>
      </div>

      {/* BREADCRUMB */}
      <div className="text-sm text-gray-500 mb-6">
        <Link to="/" className="hover:text-blue-600">
          Home
        </Link>{" "}
        »{" "}
        <span className="text-gray-700 font-medium">
          Suppliers
        </span>
      </div>

      {/* CARD */}
      <div className="bg-white shadow-sm border border-[#d6e4ff] p-5 min-h-[70vh]">

        {/* CARD HEADER */}
        <div className="-mx-5 px-5 flex items-center justify-between
                        border-b border-[#d6e4ff] pb-3 mb-4">

          {/* LEFT */}
          <div className="flex items-center gap-4">
            <h2 className="text-lg font-semibold text-gray-800">
              Total Suppliers{" "}
              <span className="ml-2 bg-blue-600 text-white text-xs
                               px-2 py-0.5 rounded-full">
                {filteredRows.length}
              </span>
            </h2>

            <input
              type="text"
              placeholder="Search Supplier ID / Name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="border border-gray-300 rounded-md px-3 py-2
                         text-sm w-64 focus:border-blue-500
                         focus:ring-1 focus:ring-blue-500"
            />
          </div>

          {/* SORT */}
          <div className="relative" ref={sortRef}>
            <button
              onClick={() => setOpenSort(!openSort)}
              className="flex items-center gap-2 border border-gray-300
                         bg-white text-gray-800 text-sm px-3 py-2
                         rounded-md hover:border-blue-400"
            >
              <TbSortDescending2 className="text-lg" />
              <span className="font-medium">
                Sort By : {sort === "newest" ? "Newest" : "Oldest"}
              </span>
              <IoChevronDownOutline className="text-gray-500 text-sm" />
            </button>

            {openSort && (
              <div className="absolute right-0 mt-1 w-40 bg-white
                              border border-gray-200 rounded-md
                              shadow-lg z-10">
                <button
                  onClick={() => {
                    setSort("newest");
                    setOpenSort(false);
                  }}
                  className="block w-full text-left px-4 py-2
                             hover:bg-[#f0f6ff]
                             font-semibold text-blue-600"
                >
                  Newest
                </button>

                <button
                  onClick={() => {
                    setSort("oldest");
                    setOpenSort(false);
                  }}
                  className="block w-full text-left px-4 py-2
                             hover:bg-[#f0f6ff]"
                >
                  Oldest
                </button>
              </div>
            )}
          </div>
        </div>

        {/* TABLE */}
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm text-gray-700
                            border border-[#d6e4ff]">
            <thead className="bg-[#f0f6ff] border-b border-[#d6e4ff]">
              <tr>
                <th className="px-4 py-3 text-center">Supplier ID</th>
                <th className="px-4 py-3 text-center">Supplier Name</th>
                <th className="px-4 py-3 text-center">GST No.</th>
                <th className="px-4 py-3 text-center">Phone No.</th>
                <th className="px-3 py-3"></th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#d6e4ff]">
              {filteredRows.map((r) => (
                <tr key={r._id} className="hover:bg-[#f9fbff]">
                  <td className="px-4 py-3 text-center font-medium">
                    {r.supplierCode}
                  </td>
                  <td className="px-4 py-3 text-center">
                    {r.supplierName}
                  </td>
                  <td className="px-4 py-3 text-center">
                    {r.gstNumber || "-"}
                  </td>
                  <td className="px-4 py-3 text-center">
                    {r.phone || "-"}
                  </td>

                  {/* ACTION */}
                  <td className="px-3 py-3 text-center relative">
                    <button
                      onClick={() =>
                        setOpenRow(openRow === r._id ? null : r._id)
                      }
                      className="p-2 rounded hover:bg-gray-100"
                    >
                      <FaEllipsisV />
                    </button>

                    {openRow === r._id && (
                      <div className="absolute right-6 mt-2 w-36
                                      rounded-md border border-gray-200
                                      bg-white shadow-md z-10">
<Link
  to={`/pharmacy/suppliers/${r._id}`}
  className="flex items-center gap-3 px-4 py-2 hover:bg-[#f0f6ff]"
>
  <FiEye /> View
</Link>
<Link
  to={`/pharmacy/suppliers/edit/${r._id}`}
  className="flex items-center gap-3 px-4 py-2 hover:bg-[#f0f6ff]"
>
  <FiEdit /> Edit
</Link>

                      </div>
                    )}
                  </td>
                </tr>
              ))}

              {filteredRows.length === 0 && (
                <tr>
                  <td
                    colSpan="5"
                    className="px-6 py-8 text-center text-gray-500"
                  >
                    No suppliers found.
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
