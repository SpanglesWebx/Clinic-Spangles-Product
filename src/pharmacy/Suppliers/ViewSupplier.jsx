import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { HiArrowLeft } from "react-icons/hi";

const API = import.meta.env.VITE_API_URL;

export default function ViewSupplier() {
  const { id } = useParams();
  const [supplier, setSupplier] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API}/api/suppliers/${id}`)
      .then((res) => res.json())
      .then((data) => {
        setSupplier(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="p-8">Loading...</div>;
  if (!supplier)
    return <div className="p-8 text-red-500">Supplier not found</div>;

  return (
    <div className="bg-[#f7f8fa] min-h-screen px-8 py-6">
      {/* HEADER */}
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-semibold text-gray-800">
          Supplier Details
        </h1>

        <Link
          to="/pharmacy/suppliers"
          className="flex items-center text-sm text-blue-600 hover:underline"
        >
          <HiArrowLeft className="mr-1" />
          Back to Suppliers
        </Link>
      </div>

      {/* CARD */}
      <div className="bg-white border border-[#d6e4ff] shadow-sm rounded-md p-6 w-full">

        {/* INFO GRID */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-y-3 text-sm text-gray-700">

          <Info label="Supplier ID" value={supplier.supplierCode} />
          <Info label="Supplier / Company Name" value={supplier.supplierName} />

          <Info label="GST Number" value={supplier.gstNumber} />
          <Info label="PAN Number" value={supplier.panNumber} />

          <Info label="DL Number" value={supplier.dlNumber} />
          <Info label="TIN Number" value={supplier.tinNumber} />

          <Info label="Phone Number" value={supplier.phone} />
          <Info label="Email" value={supplier.email} />

          <Info label="Address" value={supplier.address} />
          <Info label="Created On" value={fmtDate(supplier.createdAt)} />

        </div>
      </div>
    </div>
  );
}

/* 🔹 INFO ROW (SAME AS ViewStock) */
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

/* 🔹 DATE FORMAT */
function fmtDate(d) {
  return d
    ? new Date(d).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "-";
}
