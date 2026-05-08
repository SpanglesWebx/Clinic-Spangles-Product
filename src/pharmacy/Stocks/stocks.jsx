import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { TbSquareRoundedPlus } from "react-icons/tb";
import { FaEllipsisV } from "react-icons/fa";
import { FiEye, FiEdit } from "react-icons/fi";
import { FaRegTrashAlt } from "react-icons/fa";

import { TbSortDescending2 } from "react-icons/tb";
import { IoChevronDownOutline } from "react-icons/io5";

// import { FaRegTrashAlt } from "react-icons/fa";


const API = import.meta.env.VITE_API_URL;




export default function Stocks() {
  const [rows, setRows] = useState([]);
  const [search, setSearch] = useState("");
  const [openRow, setOpenRow] = useState(null);
  
  const [sort, setSort] = useState("newest");
  const [openSort, setOpenSort] = useState(false);
  const sortRef = useRef(null);

useEffect(() => {
  const fetchStocks = async () => {
    try {
      const res = await fetch(`${API}/api/stocks`);
      const data = await res.json();

      // Transform DB data → table rows
      const formatted = data.map((item) => {
        const totalQty = item.batches?.reduce(
          (sum, b) => sum + Number(b.quantity || 0),
          0
        );

        return {
          _id: item._id,
          productCode: item.productCode,
          productName: item.productName,
          genericName: item.genericName,
          hsnCode: item.hsnCode,
          category: item.category,
          strength: item.strengthMg,
          unit: item.unit,
          lowStock: item.lowStock,
          gst: item.gstPercent,
          inStock: totalQty,
          status: item.status || "Active",
        };
      });

      setRows(formatted);
    } catch (err) {
      console.error("Failed to load stocks", err);
    }
  };

  fetchStocks();
}, []);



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

  const productName = (r.productName || "").toLowerCase();
  const productCode = (r.productCode || "").toLowerCase();

  return (
    productName.includes(q) ||
    productCode.includes(q)
  );
});


const markInactive = async (id) => {
  try {
    const res = await fetch(`${API}/api/stocks/${id}/inactive`, {
      method: "PATCH",
    });

    if (!res.ok) throw new Error("Failed to update status");

    const updated = await res.json();

    setRows((prev) =>
      prev.map((r) =>
        r._id === id ? { ...r, status: updated.status } : r
      )
    );

    setOpenRow(null);
  } catch (err) {
    alert("Failed to mark inactive");
    console.error(err);
  }
};



  return (
    <div className="bg-[#f7f8fa] min-h-screen px-8 py-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-1">
        <h1 className="text-2xl font-semibold text-gray-800">Stocks</h1>

<Link
  to="/pharmacy/stocks/add"
  className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm px-4 py-2 rounded-md shadow-sm"
>
  <TbSquareRoundedPlus className="text-lg" />
  Add Stock
</Link>
      </div>

      {/* Breadcrumb */}
      <div className="text-sm text-gray-500 mb-6">
        <Link to="/" className="hover:text-blue-600">
          Home
        </Link>{" "}
        » <span className="text-gray-700 font-medium">Stocks</span>
      </div>

      {/* Card */}
      <div className="bg-white shadow-sm border border-[#d6e4ff] p-5 min-h-[70vh]">
        {/* Card Header */}
<div className="-mx-5 px-5 flex items-center justify-between border-b border-[#d6e4ff] pb-3 mb-4">

  {/* LEFT: Title + Count + Search */}
  <div className="flex items-center gap-4">

    <h2 className="text-lg font-semibold text-gray-800">
      Total Products{" "}
      <span className="ml-2 bg-blue-600 text-white text-xs px-2 py-0.5 rounded-full">
        {filteredRows.length}
      </span>
    </h2>

    {/* SEARCH */}
    <input
      type="text"
      placeholder="Search Product Code / Name..."
      value={search}
      onChange={(e) => {
        setSearch(e.target.value);
        localStorage.setItem("stockSearch", e.target.value);
      }}
      className="border border-gray-300 rounded-md px-3 py-2 text-sm w-64
                 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
    />
  </div>

  {/* RIGHT: Sort Dropdown */}
  <div className="relative" ref={sortRef}>
    <button
      onClick={() => setOpenSort(!openSort)}
      className="flex items-center gap-2 border border-gray-300 bg-white
                 text-gray-800 text-sm px-3 py-2 rounded-md
                 hover:border-blue-400 transition-colors"
    >
      <TbSortDescending2 className="text-lg" />
      <span className="font-medium">
        Sort By : {sort === "newest" ? "Newest" : "Oldest"}
      </span>
      <IoChevronDownOutline className="text-gray-500 text-sm" />
    </button>

    {openSort && (
      <div className="absolute right-0 mt-1 w-40 bg-white
                      border border-gray-200 rounded-md shadow-lg z-10">
        <button
          onClick={() => {
            setSort("newest");
            setOpenSort(false);
          }}
          className={`block w-full text-left px-4 py-2
                      hover:bg-[#f0f6ff]
                      ${sort === "newest"
                        ? "font-semibold text-blue-600"
                        : "text-gray-700"
                      }`}
        >
          Newest
        </button>

        <button
          onClick={() => {
            setSort("oldest");
            setOpenSort(false);
          }}
          className={`block w-full text-left px-4 py-2
                      hover:bg-[#f0f6ff]
                      ${sort === "oldest"
                        ? "font-semibold text-blue-600"
                        : "text-gray-700"
                      }`}
        >
          Oldest
        </button>
      </div>
    )}
  </div>
</div>


        {/* Table */}
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm text-gray-700 border border-[#d6e4ff]">
            <thead className="bg-[#f0f6ff] border-b border-[#d6e4ff]">
              <tr>
                <th className="px-4 py-3 text-center">Product Code</th>
                <th className="px-4 py-3 text-center">Product Name</th>
                <th className="px-4 py-3 text-center">Generic Name</th>
                <th className="px-4 py-3 text-center">HSN Code</th>
                <th className="px-4 py-3 text-center">Category</th>
                <th className="px-4 py-3 text-center">Strength (mg)</th>
                <th className="px-4 py-3 text-center">Unit</th>
                <th className="px-4 py-3 text-center">Low Stock</th>
                <th className="px-4 py-3 text-center">GST (%)</th>
                <th className="px-4 py-3 text-center">In Stock</th>
                <th className="px-3 py-3 text-center"></th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#d6e4ff]">
              {filteredRows.map((r) => (
                <tr key={r._id} className="hover:bg-[#f9fbff]">
                  <td className="px-4 py-3 text-center">{r.productCode}</td>
                  <td className="px-4 py-3 text-center font-medium">
                    {r.productName}
                  </td>
                  <td className="px-4 py-3 text-center">{r.genericName}</td>
                  <td className="px-4 py-3 text-center">{r.hsnCode}</td>
                  <td className="px-4 py-3 text-center">{r.category}</td>
                  <td className="px-4 py-3 text-center">{r.strength}</td>
                  <td className="px-4 py-3 text-center">{r.unit}</td>
                  <td className="px-4 py-3 text-center text-red-600 font-semibold">
                    {r.lowStock}
                  </td>
                  <td className="px-4 py-3 text-center">{r.gst}%</td>
                  <td className="px-4 py-3 text-center font-semibold">
                    {r.inStock}
                  </td>

                  {/* Action */}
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
  <div className="absolute right-6 mt-2 w-40 rounded-md border border-gray-200 bg-white shadow-md z-10">

    {/* VIEW → always visible */}
    <Link
      to={`/pharmacy/stocks/${r._id}`}
      className="flex items-center gap-3 px-4 py-2 hover:bg-[#f0f6ff] w-full text-left"
    >
      <FiEye /> View
    </Link>

    {/* ONLY if Active */}
    {r.status === "Active" && (
      <>
        <Link
          to={`/pharmacy/stocks/edit/${r._id}`}
          className="flex items-center gap-3 px-4 py-2 hover:bg-[#f0f6ff] w-full text-left"
        >
          <FiEdit /> Edit
        </Link>

        <button
          onClick={() => markInactive(r._id)}
          className="flex items-center gap-3 px-4 py-2 text-red-600 hover:bg-red-50 w-full text-left"
        >
          <FaRegTrashAlt /> Inactive
        </button>
      </>
    )}
  </div>
)}

                  </td>
                </tr>
              ))}

              {filteredRows.length === 0 && (
                <tr>
                  <td
                    colSpan="11"
                    className="px-6 py-8 text-center text-gray-500"
                  >
                    No stock items found.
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
