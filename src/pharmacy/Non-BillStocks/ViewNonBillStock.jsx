import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { HiArrowLeft } from "react-icons/hi";

const API = import.meta.env.VITE_API_URL;

export default function ViewStock() {
  const { id } = useParams();
  const [stock, setStock] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API}/api/non-bill-stocks/${id}`)
      .then((res) => res.json())
      .then((data) => {
        setStock(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [id]);

  const fmt = (d) =>
    d
      ? new Date(d).toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })
      : "-";

  if (loading) return <div className="p-8">Loading...</div>;
  if (!stock) return <div className="p-8 text-red-500">Stock not found</div>;

  return (
    <div className="bg-[#f7f8fa] min-h-screen px-8 py-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
<h1 className="text-2xl font-semibold text-gray-800">
  Non-Bill Stock
</h1>

<Link
  to="/pharmacy/non-bill-stocks"
  className="flex items-center text-sm text-blue-600 hover:underline"
>
  <HiArrowLeft className="mr-1" />
  Back to Non-Bill Stocks
</Link>
      </div>

      {/* FULL WIDTH CARD */}
      <div className="bg-white border border-[#d6e4ff] shadow-sm rounded-md p-6 w-full">

        {/* INFO GRID */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-y-3 text-sm text-gray-700">
          <Info label="Product Code" value={stock.productCode} />
          <Info label="Medicine Name" value={stock.productName} />

          <Info label="Generic Name" value={stock.genericName} />
          <Info label="Category" value={stock.category} />

          <Info label="HSN Code" value={stock.hsnCode} />
          <Info label="Unit" value={stock.unit} />

          <Info label="Low Stock" value={stock.lowStock} />
          <Info
            label="Total Quantity"
            value={`${stock.quantity || "-"}`}
          />
        </div>

        {/* BATCH TABLE */}
        <h3 className="mt-8 mb-3 text-lg font-semibold ">
          {stock.productName} Stock Details
        </h3>

        <div className="overflow-x-auto">
          <table className="min-w-full text-sm text-gray-700 border border-[#d6e4ff]">
            <thead className="bg-[#f0f6ff] border-b border-[#d6e4ff]">
              <tr>
                <th className="px-4 py-3 text-left">Source</th>
                <th className="px-4 py-3 text-left">Batch No.</th>
                <th className="px-4 py-3 text-left">Expiry Date</th>
                <th className="px-4 py-3 text-left">Expiry Alert</th>
                <th className="px-4 py-3 text-left">Qty</th>
                <th className="px-4 py-3 text-left">GST</th>
                <th className="px-4 py-3 text-left">Purchase Rate (₹)</th>
                <th className="px-4 py-3 text-left">Sales Price (₹)</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#d6e4ff]">
              <tr className="hover:bg-[#f9fbff]">
                <td className="px-4 py-3">
                  <span className="px-3 py-1 rounded-full bg-blue-100 text-blue-700 text-xs font-medium">
                    {/* Non billable  */}
                    Stock
                  </span>
                </td>

                <td className="px-4 py-3">
                  {stock.batchNumber || ""}
                </td>

                <td className="px-4 py-3">
                  {fmt(stock.expiryDate)}
                </td>

                <td className="px-4 py-3">
                  {stock.expiryAlertValue
                    ? `${stock.expiryAlertValue} ${stock.expiryAlertUnit}`
                    : ""}
                </td>

                <td className="px-4 py-3 font-medium">
                  {stock.quantity || ""}
                </td>

                <td className="px-4 py-3">
                  {stock.gstPercent != null ? `${stock.gstPercent}%` : ""}
                </td>

                <td className="px-4 py-3">
                  {stock.purchasePrice || ""}
                </td>

                <td className="px-4 py-3">
                  {stock.salesPrice || ""}
                </td>

              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function Info({ label, value }) {
  return (
    <div className="flex">
      <span className="w-44 font-medium text-gray-600">
        {label}
      </span>
      <span className="text-gray-800 font-medium">
        {value || "-"}
      </span>
    </div>
  );
}

