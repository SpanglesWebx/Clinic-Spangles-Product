import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { HiArrowLeft } from "react-icons/hi";

const API = import.meta.env.VITE_API_URL;


export default function AddSupplier() {
  const nav = useNavigate();
  const [saving, setSaving] = useState(false);

  const [supplierId, setSupplierId] = useState("");

  const [form, setForm] = useState({
    supplierName: "",
    dlNumber: "",
    tinNumber: "",
    gstNumber: "",
    panNumber: "",
    phone: "",
    email: "",
    address: "",

  });

  const set = (key) => (e) =>
    setForm({ ...form, [key]: e.target.value });

  /* 🔹 AUTO SUPPLIER CODE */
  useEffect(() => {
    fetch(`${API}/api/suppliers/next-code`)
      .then((r) => r.json())
      .then((d) => setSupplierId(d.nextCode || "SUP-0001"))
      .catch(() => setSupplierId("SUP-0001"));
  }, []);



  /* 🔹 SUBMIT */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    if (!form.supplierName || !form.phone) {
      alert("Supplier Name & Phone Number are required");
      setSaving(false);
      return;
    }

    try {
      const payload = {
        supplierCode: supplierId,
        ...form,
      };

      const res = await fetch(`${API}/api/suppliers`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || "Failed to save supplier");
      }

      nav("/pharmacy/suppliers");
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-[#f7f8fa] min-h-screen px-8 py-6">
      {/* HEADER */}
      <div className="flex items-center justify-between mb-2">
        <h1 className="text-2xl font-semibold text-gray-800">
          Add Supplier
        </h1>

        <Link
          to="/pharmacy/suppliers"
          className="flex items-center text-sm text-blue-600 hover:underline"
        >
          <HiArrowLeft className="mr-1" />
          Back to Suppliers
        </Link>
      </div>

      <div className="text-sm text-gray-500 mb-6">
        Home » Pharmacy » Add Supplier
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">

        {/* SUPPLIER INFO */}
        <div className="border border-[#d6e4ff] bg-white">
          <div className="bg-[#f0f6ff] border-b border-[#d6e4ff] px-6 py-3">
            <h2 className="font-semibold">Supplier Information</h2>
          </div>

          <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-5">

            {/* Supplier ID */}
            <div>
              <label className="block text-sm mb-1 font-medium text-gray-700">
                Supplier ID
              </label>
              <input
                value={supplierId}
                readOnly
                className="w-full border border-[#d6e4ff] rounded-sm px-3 py-2
                           bg-gray-100 text-gray-700"
              />
            </div>

            <div>
              <label className="block text-sm mb-1 font-medium text-gray-700">
                Supplier / Company Name <span className="text-red-500">*</span>
              </label>
              <input
                value={form.supplierName}
                onChange={set("supplierName")}
                className="w-full border border-[#d6e4ff] rounded-sm px-3 py-2"
              />
            </div>

            <div>
              <label className="block text-sm mb-1 font-medium text-gray-700">
                DL Number
              </label>
              <input
                value={form.dlNumber}
                onChange={set("dlNumber")}
                className="w-full border border-[#d6e4ff] rounded-sm px-3 py-2"
              />
            </div>

            <div>
              <label className="block text-sm mb-1 font-medium text-gray-700">
                TIN Number
              </label>
              <input
                value={form.tinNumber}
                onChange={set("tinNumber")}
                className="w-full border border-[#d6e4ff] rounded-sm px-3 py-2"
              />
            </div>

            <div>
              <label className="block text-sm mb-1 font-medium text-gray-700">
                GST Number
              </label>
              <input
                value={form.gstNumber}
                onChange={set("gstNumber")}
                className="w-full border border-[#d6e4ff] rounded-sm px-3 py-2"
              />
            </div>

            <div>
              <label className="block text-sm mb-1 font-medium text-gray-700">
                PAN Number
              </label>
              <input
                value={form.panNumber}
                onChange={set("panNumber")}
                className="w-full border border-[#d6e4ff] rounded-sm px-3 py-2"
              />
            </div>

            <div>
              <label className="block text-sm mb-1 font-medium text-gray-700">
                Phone Number <span className="text-red-500">*</span>
              </label>
              <input
                value={form.phone}
                onChange={set("phone")}
                className="w-full border border-[#d6e4ff] rounded-sm px-3 py-2"
              />
            </div>

            <div>
              <label className="block text-sm mb-1 font-medium text-gray-700">
                Email
              </label>
              <input
                value={form.email}
                onChange={set("email")}
                className="w-full border border-[#d6e4ff] rounded-sm px-3 py-2"
              />
            </div>

            <div className="md:col-span-3">
              <label className="block text-sm mb-1 font-medium text-gray-700">
                Address
              </label>
              <textarea
                value={form.address}
                onChange={set("address")}
                rows={3}
                className="w-full border border-[#d6e4ff] rounded-sm px-3 py-2"
              />
            </div>


          </div>
        </div>

        {/* BUTTONS */}
        <div className="flex justify-end gap-3">
          <Link
            to="/pharmacy/suppliers"
            className="px-4 py-2 border rounded-sm"
          >
            Discard
          </Link>
          <button
            type="submit"
            className="px-6 py-2 bg-blue-600 text-white rounded-sm"
          >
            {saving ? "Saving..." : "Save Supplier"}
          </button>
        </div>

      </form>
    </div>
  );
}
