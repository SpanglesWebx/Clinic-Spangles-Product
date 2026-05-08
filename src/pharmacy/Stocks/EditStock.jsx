import React, { useState, useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { HiArrowLeft } from "react-icons/hi";

const API = import.meta.env.VITE_API_URL;

export default function EditStock() {
  const { id } = useParams();
  const nav = useNavigate();
  const [saving, setSaving] = useState(false);

  // MASTER DATA
  const [categories, setCategories] = useState([]);
  const [strengths, setStrengths] = useState([]);
  const [units, setUnits] = useState([]);
  const [gstList, setGstList] = useState([]);

  const [form, setForm] = useState({
    productCode: "",
    productName: "",
    genericName: "",
    hsnCode: "",
    category: "",
    strengthMg: "",
    unit: "",
    lowStock: "",
    batchNumber: "",
    expiryDate: "",
    stockedDate: "",
    purchasePrice: "",
    salesPrice: "",
    mrp: "",
    quantity: "",
    gstPercent: "",
    expiryAlertValue: "",
    expiryAlertUnit: "months",
  });

  const set = (key) => (e) =>
    setForm({ ...form, [key]: e.target.value });

  // 🔹 Load stock by ID
  useEffect(() => {
    fetch(`${API}/api/stocks/${id}`)
      .then((r) => r.json())
      .then((d) => {
        setForm({
          ...d,
          expiryDate: d.expiryDate?.split("T")[0] || "",
          stockedDate: d.stockedDate?.split("T")[0] || "",
        });
      });
  }, [id]);

  // 🔹 Load masters
  useEffect(() => {
    fetch(`${API}/api/stock-master/categories`).then(r => r.json()).then(setCategories);
    fetch(`${API}/api/stock-master/strengths`).then(r => r.json()).then(setStrengths);
    fetch(`${API}/api/stock-master/units`).then(r => r.json()).then(setUnits);
    fetch(`${API}/api/stock-master/gst`).then(r => r.json()).then(setGstList);
  }, []);

  // 🔹 UPDATE
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      const payload = {
        ...form,
        lowStock: Number(form.lowStock || 0),
        gstPercent: Number(form.gstPercent || 0),
        purchasePrice: Number(form.purchasePrice || 0),
        salesPrice: Number(form.salesPrice || 0),
        mrp: Number(form.mrp || 0),
        quantity: Number(form.quantity || 0),
        expiryDate: form.expiryDate ? new Date(form.expiryDate) : null,
        stockedDate: form.stockedDate ? new Date(form.stockedDate) : null,
      };

      const res = await fetch(`${API}/api/stocks/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error("Update failed");

      nav("/pharmacy/stocks");
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-[#f7f8fa] min-h-screen px-8 py-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-2">
        <h1 className="text-2xl font-semibold text-gray-800">Edit Stock</h1>
        <Link to="/pharmacy/stocks" className="flex items-center text-sm text-blue-600">
          <HiArrowLeft className="mr-1" /> Back to Stocks
        </Link>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">

        {/* PRODUCT INFO */}
        <div className="border border-[#d6e4ff] bg-white">
          <div className="bg-[#f0f6ff] border-b px-6 py-3">
            <h2 className="font-semibold">Product Information</h2>
          </div>

          <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-5">

            <input readOnly value={form.productCode}
              className="border px-3 py-2 bg-gray-100" />

            <input value={form.productName} onChange={set("productName")}
              className="border px-3 py-2" />

            <input value={form.genericName} onChange={set("genericName")}
              className="border px-3 py-2" />

            <input value={form.hsnCode} onChange={set("hsnCode")}
              className="border px-3 py-2" />

            <select value={form.category} onChange={set("category")} className="border px-3 py-2">
              <option value="">Select</option>
              {categories.map(c => <option key={c._id}>{c.name}</option>)}
            </select>

            <select value={form.strengthMg} onChange={set("strengthMg")} className="border px-3 py-2">
              <option value="">Select</option>
              {strengths.map(s => <option key={s._id}>{s.value}</option>)}
            </select>

            <select value={form.unit} onChange={set("unit")} className="border px-3 py-2">
              <option value="">Select</option>
              {units.map(u => <option key={u._id}>{u.name}</option>)}
            </select>

            <input value={form.lowStock} onChange={set("lowStock")}
              className="border px-3 py-2" />

          </div>
        </div>

        {/* BATCH */}
        <div className="border bg-white">
          <div className="bg-[#f0f6ff] border-b px-6 py-3">
            <h2 className="font-semibold">Batch & Pricing</h2>
          </div>

          <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-5">
            <input value={form.batchNumber} onChange={set("batchNumber")} className="border px-3 py-2" />
            <input type="date" value={form.expiryDate} onChange={set("expiryDate")} className="border px-3 py-2" />
            <input type="date" value={form.stockedDate} onChange={set("stockedDate")} className="border px-3 py-2" />
            <input value={form.purchasePrice} onChange={set("purchasePrice")} className="border px-3 py-2" />
            <input value={form.salesPrice} onChange={set("salesPrice")} className="border px-3 py-2" />
            <input value={form.quantity} onChange={set("quantity")} className="border px-3 py-2" />
          </div>
        </div>

        {/* ACTIONS */}
        <div className="flex justify-end gap-3">
          <Link to="/pharmacy/stocks" className="border px-4 py-2">
            Cancel
          </Link>
          <button className="bg-blue-600 text-white px-6 py-2">
            {saving ? "Updating..." : "Update Stock"}
          </button>
        </div>

      </form>
    </div>
  );
}
