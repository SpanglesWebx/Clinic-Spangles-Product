import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { HiArrowLeft } from "react-icons/hi";

const API = import.meta.env.VITE_API_URL;


const getTotalQuantity = (batches = []) =>
  batches.reduce((sum, b) => sum + (Number(b.quantity) || 0), 0);

export default function ViewStock() {
  const { id } = useParams();
  const [stock, setStock] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API}/api/stocks/${id}`)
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
        <h1 className="text-2xl font-semibold text-gray-800">Stock</h1>
        <Link
          to="/pharmacy/stocks"
          className="flex items-center text-sm text-blue-600 hover:underline"
        >
          <HiArrowLeft className="mr-1" />
          Back to Stocks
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
  value={getTotalQuantity(stock.batches)}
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
                <th className="px-4 py-3 text">Source</th>
                <th className="px-4 py-3 text">Batch No.</th>
                <th className="px-4 py-3 text">Expiry Date</th>
                <th className="px-4 py-3 text">Expiry Alert</th>
                <th className="px-4 py-3 text">Qty</th>
                <th className="px-4 py-3 text">GST</th>
                <th className="px-4 py-3 text">Purchase Rate (₹)</th>
                <th className="px-4 py-3 text">Sales Price (₹)</th>
              </tr>
            </thead>

<tbody className="divide-y divide-[#d6e4ff]">
  {stock.batches.map((b, idx) => (
    <tr key={idx} className="hover:bg-[#f9fbff]">
      <td className="px-4 py-3 text-center">Stock</td>
      <td className="px-4 py-3 text-center">{b.batchNumber}</td>
      <td className="px-4 py-3 text-center">{fmt(b.expiryDate)}</td>
      <td className="px-4 py-3 text-center">
        {stock.expiryAlertValue
          ? `${stock.expiryAlertValue} ${stock.expiryAlertUnit}`
          : ""}
      </td>
      <td className="px-4 py-3 text-center font-medium">{b.quantity}</td>
      <td className="px-4 py-3 text-center">{b.gstPercent}%</td>
      <td className="px-4 py-3 text-center">{b.purchasePrice}</td>
      <td className="px-4 py-3 text-center">{b.salesPrice}</td>
    </tr>
  ))}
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

