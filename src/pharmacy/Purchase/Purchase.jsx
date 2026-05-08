import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { TbSquareRoundedPlus, TbSortDescending2 } from "react-icons/tb";
import { FaEllipsisV } from "react-icons/fa";
import { FiEye, FiEdit } from "react-icons/fi";
import { IoChevronDownOutline } from "react-icons/io5";

const API = import.meta.env.VITE_API_URL;

export default function Purchase() {
  const [rows, setRows] = useState([]);
  const [search, setSearch] = useState("");
  const [openRow, setOpenRow] = useState(null);

  const [sort, setSort] = useState("newest");
  const [openSort, setOpenSort] = useState(false);
  const sortRef = useRef(null);

    const [paymentFilter, setPaymentFilter] = useState("All");
    const [fromDate, setFromDate] = useState("");
    const [toDate, setToDate] = useState("");




  /* 🔹 CLOSE SORT DROPDOWN */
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

  useEffect(() => {
  fetch(`${API}/api/purchases`)
    .then((res) => res.json())
    .then((data) => {
      setRows(data);
    })
    .catch((err) => {
      console.error("Failed to load purchases:", err);
    });
}, []);


const filteredRows = rows.filter((r) => {
  const q = search.toLowerCase();

  /* 🔹 SEARCH */
  const matchesSearch =
    (r.purchaseOrderNo || "").toLowerCase().includes(q) ||
    (r.invoiceNumber || "").toLowerCase().includes(q) ||
    (r.supplierName || "").toLowerCase().includes(q);

  /* 🔹 PAYMENT STATUS */
  const matchesPayment =
    paymentFilter === "All" ||
    (paymentFilter === "Paid" && r.paymentStatus === "Paid") ||
    (paymentFilter === "Unpaid" && r.paymentStatus !== "Paid");

  /* 🔹 DATE RANGE */
  const invoiceDate = r.invoiceDate ? new Date(r.invoiceDate) : null;
  const fromOk = !fromDate || (invoiceDate && invoiceDate >= new Date(fromDate));
  const toOk =
    !toDate ||
    (invoiceDate &&
      invoiceDate <= new Date(new Date(toDate).setHours(23, 59, 59, 999)));

  return matchesSearch && matchesPayment && fromOk && toOk;
});



  return (
    <div className="bg-[#f7f8fa] min-h-screen px-8 py-6">
      {/* HEADER */}
      <div className="flex items-center justify-between mb-1">
        <h1 className="text-2xl font-semibold text-gray-800">
          Purchase
        </h1>

        <Link
          to="/pharmacy/purchase/add"
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700
                     text-white text-sm px-4 py-2 rounded-md shadow-sm"
        >
          <TbSquareRoundedPlus className="text-lg" />
          Add Purchase
        </Link>
      </div>

      {/* BREADCRUMB */}
      <div className="text-sm text-gray-500 mb-6">
        <Link to="/" className="hover:text-blue-600">
          Home
        </Link>{" "}
        » <span className="text-gray-700 font-medium">Purchase</span>
      </div>

      {/* CARD */}
      <div className="bg-white shadow-sm border border-[#d6e4ff] p-5 min-h-[70vh]">

        {/* CARD HEADER */}
        <div className="-mx-5 px-5 flex items-center justify-between
                        border-b border-[#d6e4ff] pb-3 mb-4">

          {/* LEFT */}
<div className="flex items-center gap-4 flex-wrap">
  {/* SEARCH */}


            <h2 className="text-lg font-semibold text-gray-800">
              Total Purchases{" "}
              <span className="ml-2 bg-blue-600 text-white text-xs
                               px-2 py-0.5 rounded-full">
                {filteredRows.length}
              </span>
            </h2>
  <input
    type="text"
    placeholder="Search Order / Invoice / Supplier..."
    value={search}
    onChange={(e) => setSearch(e.target.value)}
    className="border border-gray-300 rounded-md px-3 py-2 text-sm w-64
               focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
  />

</div>


          {/* SORT */}
          <div className="relative" ref={sortRef}>
            <button
              onClick={() => setOpenSort(!openSort)}
              className="flex items-center gap-2 border border-gray-300 bg-white
                         text-gray-800 text-sm px-3 py-2 rounded-md"
            >
              <TbSortDescending2 className="text-lg" />
              <span className="font-medium">
                Sort By : {sort === "newest" ? "Newest" : "Oldest"}
              </span>
              <IoChevronDownOutline />
            </button>

            {openSort && (
              <div className="absolute right-0 mt-1 w-40 bg-white
                              border border-gray-200 rounded-md shadow-lg z-10">
                <button
                  onClick={() => {
                    setSort("newest");
                    setOpenSort(false);
                  }}
                  className="block w-full text-left px-4 py-2
                             hover:bg-[#f0f6ff] font-semibold text-blue-600"
                >
                  Newest
                </button>
                <button
                  onClick={() => {
                    setSort("oldest");
                    setOpenSort(false);
                  }}
                  className="block w-full text-left px-4 py-2 hover:bg-[#f0f6ff]"
                >
                  Oldest
                </button>
              </div>
            )}
          </div>
        </div>

        {/* TABLE */}
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm text-gray-700 border border-[#d6e4ff]">
            <thead className="bg-[#f0f6ff] border-b border-[#d6e4ff]">
              <tr>
                <th className="px-4 py-3 text-center">Order No.</th>
                <th className="px-4 py-3 text-center">Invoice No.</th>
                <th className="px-4 py-3 text-center">Invoice Date</th>
                <th className="px-4 py-3 text-center">Supplier Name</th>
                <th className="px-4 py-3 text-center">Items</th>
                <th className="px-4 py-3 text-center">Bill Amount</th>
                {/* <th className="px-4 py-3 text-center">Payment Status</th>
                <th className="px-4 py-3 text-center">Paid Status</th> */}
                <th className="px-3 py-3"></th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#d6e4ff]">
              {filteredRows.map((r) => (
                <tr key={r._id} className="hover:bg-[#f9fbff]">
<td className="px-4 py-3 text-center">
  {r.purchaseOrderNo}
</td>

<td className="px-4 py-3 text-center">
  {r.invoiceNumber || "-"}
</td>

<td className="px-4 py-3 text-center">
  {r.invoiceDate
    ? new Date(r.invoiceDate).toLocaleDateString("en-IN")
    : "-"}
</td>

<td className="px-4 py-3 text-center font-medium">
  {r.supplierName}
</td>

<td className="px-4 py-3 text-center">
  {r.items?.length || 0}
</td>

<td className="px-4 py-3 text-center font-semibold">
  ₹ {r.billAmount || 0}
</td>

{/* <td className="px-4 py-3 text-center">
  <span
    className={`px-3 py-1 rounded-full text-xs font-medium
      ${
        r.paymentStatus === "Paid"
          ? "bg-green-100 text-green-700"
          : r.paymentStatus === "Partial"
          ? "bg-yellow-100 text-yellow-700"
          : "bg-red-100 text-red-700"
      }`}
  >
    {r.paymentStatus}
  </span>
</td>

<td className="px-4 py-3 text-center">
  <span
    className={`px-3 py-1 rounded-full text-xs font-medium
      ${
        r.paymentStatus === "Paid"
          ? "bg-blue-100 text-blue-700"
          : "bg-gray-100 text-gray-700"
      }`}
  >
    {r.paymentStatus === "Paid" ? "Paid" : "Unpaid"}
  </span>
</td> */}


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
                          to={`/pharmacy/purchase/${r._id}`}
                          className="flex items-center gap-3 px-4 py-2 hover:bg-[#f0f6ff]"
                        >
                          <FiEye /> View
                        </Link>
                        <Link
                          to={`/pharmacy/purchase/edit/${r._id}`}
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
                  <td colSpan="9"
                      className="px-6 py-8 text-center text-gray-500">
                    No purchase records found.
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
