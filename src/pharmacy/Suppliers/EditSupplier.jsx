import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { HiArrowLeft } from "react-icons/hi";

const API = import.meta.env.VITE_API_URL;

export default function EditSupplier() {
  const { id } = useParams();
  const nav = useNavigate();
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({
    supplierCode: "",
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

  /* 🔹 FETCH SUPPLIER */
  useEffect(() => {
    fetch(`${API}/api/suppliers/${id}`)
      .then((res) => res.json())
      .then((data) => {
        setForm(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [id]);

  /* 🔹 UPDATE SUPPLIER */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    if (!form.supplierName) {
      alert("Supplier Name is required");
      setSaving(false);
      return;
    }

    try {
      const res = await fetch(`${API}/api/suppliers/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || "Failed to update supplier");
      }

      nav("/pharmacy/suppliers");
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="p-8">Loading...</div>;

  return (
    <div className="bg-[#f7f8fa] min-h-screen px-8 py-6">
      {/* HEADER */}
      <div className="flex items-center justify-between mb-2">
        <h1 className="text-2xl font-semibold text-gray-800">
          Edit Supplier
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
        Home » Pharmacy » Edit Supplier
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">

        {/* SUPPLIER INFO */}
        <div className="border border-[#d6e4ff] bg-white">
          <div className="bg-[#f0f6ff] border-b border-[#d6e4ff] px-6 py-3">
            <h2 className="font-semibold">Supplier Information</h2>
          </div>

          <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-5">

            {/* Supplier Code */}
            <div>
              <label className="block text-sm mb-1 font-medium text-gray-700">
                Supplier ID
              </label>
              <input
                value={form.supplierCode}
                readOnly
                className="w-full border border-[#d6e4ff] rounded-sm px-3 py-2 bg-gray-100"
              />
            </div>

            {/* Supplier Name */}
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
                Phone Number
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

          </div>
        </div>

        {/* ADDRESS */}
        <div className="border border-[#d6e4ff] bg-white">
          <div className="bg-[#f0f6ff] border-b border-[#d6e4ff] px-6 py-3">
            <h2 className="font-semibold">Address Information</h2>
          </div>

          <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-5">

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
            Cancel
          </Link>
          <button
            type="submit"
            className="px-6 py-2 bg-blue-600 text-white rounded-sm"
          >
            {saving ? "Saving..." : "Update Supplier"}
          </button>
        </div>

      </form>
    </div>
  );
}
