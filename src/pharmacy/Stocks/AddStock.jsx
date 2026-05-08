import React, { useState,useEffect  } from "react";
import { Link, useNavigate } from "react-router-dom";
import { HiArrowLeft } from "react-icons/hi";

const API = import.meta.env.VITE_API_URL;

export default function AddStock() {
  const nav = useNavigate();
  const [saving, setSaving] = useState(false);


  const [nextProductCode, setNextProductCode] = useState("");

  // CATEGORY STATES
const [categories, setCategories] = useState([]);
const [categoryModal, setCategoryModal] = useState(false);
const [newCategory, setNewCategory] = useState("");

const [strengths, setStrengths] = useState([]);
const [strengthModal, setStrengthModal] = useState(false);
const [newStrength, setNewStrength] = useState("");

const [units, setUnits] = useState([]);
const [unitModal, setUnitModal] = useState(false);
const [newUnit, setNewUnit] = useState("");

const [gstList, setGstList] = useState([]);
const [gstModal, setGstModal] = useState(false);
const [newGst, setNewGst] = useState("");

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    if (!form.productName) {
  alert("Product Code and Product Name are required");
  setSaving(false);
  return;
}

try {

  const formattedProductName =
  form.strengthMg
    ? `${form.productName} - ${form.strengthMg}mg`
    : form.productName;

const payload = {
  ...form,

  // ✅ overwrite productName before saving
  productName: formattedProductName,

  lowStock: Number(form.lowStock || 0),
  purchasePrice: Number(form.purchasePrice || 0),
  salesPrice: Number(form.salesPrice || 0),
  mrp: Number(form.mrp || 0),
  quantity: Number(form.quantity || 0),
  expiryDate: form.expiryDate ? new Date(form.expiryDate) : null,
  stockedDate: form.stockedDate ? new Date(form.stockedDate) : null,
};

const res = await fetch(`${API}/api/stocks`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(payload),
});


  if (!res.ok) {
    const data = await res.json();
    throw new Error(data.message || "Failed to save stock");
  }

  nav("/pharmacy/stocks");
  return; // ⬅️ STOP execution after navigation
} catch (err) {
  console.error("Add Stock Error:", err);
  alert(err.message || "Failed to add stock");
} finally {
  setSaving(false);
}

  };

useEffect(() => {
  fetch(`${API}/api/stock-master/categories`)
    .then(res => res.json())
    .then(data => setCategories(data));

  fetch(`${API}/api/stock-master/strengths`)
    .then(res => res.json())
    .then(data => setStrengths(data));

  fetch(`${API}/api/stock-master/units`)
    .then(res => res.json())
    .then(data => setUnits(data));
}, []);

useEffect(() => {
  fetch(`${API}/api/stocks/next-code`)
    .then(r => r.json())
    .then(d => {
      setNextProductCode(d.nextCode || "PRD0000");
      setForm(f => ({ ...f, productCode: d.nextCode }));
    })
    .catch(() => {});
}, []);



const saveCategory = async () => {
  if (!newCategory.trim()) return;

  await fetch(`${API}/api/stock-master/categories`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: newCategory })
  });

  setNewCategory("");
  setCategoryModal(false);

  const res = await fetch(`${API}/api/stock-master/categories`);
  setCategories(await res.json());
};

const deleteCategory = async (id) => {
  if (!confirm("Delete category?")) return;

  await fetch(`${API}/api/stock-master/categories/${id}`, {
    method: "DELETE"
  });

  const res = await fetch(`${API}/api/stock-master/categories`);
  setCategories(await res.json());
};




const addStrength = async () => {
  if (!newStrength.trim()) return;

  await fetch(`${API}/api/stock-master/strengths`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ value: newStrength })
  });

  setNewStrength("");
  setStrengthModal(false);

  const res = await fetch(`${API}/api/stock-master/strengths`);
  setStrengths(await res.json());
};

const deleteStrength = async (id) => {
  if (!confirm("Delete strength?")) return;

  await fetch(`${API}/api/stock-master/strengths/${id}`, {
    method: "DELETE"
  });

  const res = await fetch(`${API}/api/stock-master/strengths`);
  setStrengths(await res.json());
};



const addUnit = async () => {
  if (!newUnit.trim()) return;

  await fetch(`${API}/api/stock-master/units`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: newUnit })
  });

  setNewUnit("");
  setUnitModal(false);

  const res = await fetch(`${API}/api/stock-master/units`);
  setUnits(await res.json());
};

const deleteUnit = async (id) => {
  if (!confirm("Delete unit?")) return;

  await fetch(`${API}/api/stock-master/units/${id}`, {
    method: "DELETE"
  });

  const res = await fetch(`${API}/api/stock-master/units`);
  setUnits(await res.json());
};









  return (
    <div className="bg-[#f7f8fa] min-h-screen px-8 py-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-2">
        <h1 className="text-2xl font-semibold text-gray-800">Add Stock</h1>
        <Link
          to="/pharmacy/stocks"
          className="flex items-center text-sm text-blue-600 hover:underline"
        >
          <HiArrowLeft className="mr-1" />
          Back to Stocks
        </Link>
      </div>

      <div className="text-sm text-gray-500 mb-6">
        Home » Stocks » Add Stock
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">

        {/* PRODUCT INFO */}
        <div className="border border-[#d6e4ff] bg-white">
          <div className="bg-[#f0f6ff] border-b border-[#d6e4ff] px-6 py-3">
            <h2 className="font-semibold">Product Information</h2>
          </div>

<div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-5">

  <div>
    <label className="block text-sm mb-1 font-medium text-gray-700">
      Product Code <span className="text-red-500">*</span>
    </label>
<input
  type="text"
  value={form.productCode}
  readOnly
  className="w-full border border-[#d6e4ff] rounded-sm px-3 py-2 bg-gray-100 text-gray-700"
/>
  </div>

  <div>
    <label className="block text-sm mb-1 font-medium text-gray-700">
      Product Name <span className="text-red-500">*</span>
    </label>
    <input
      value={form.productName}
      onChange={set("productName")}
      className="w-full border border-[#d6e4ff] rounded-sm px-3 py-2 focus:ring-1 focus:ring-blue-400 outline-none"
    />
  </div>

  <div>
    <label className="block text-sm mb-1 font-medium text-gray-700">
      Generic Name
    </label>
    <input
      value={form.genericName}
      onChange={set("genericName")}
      className="w-full border border-[#d6e4ff] rounded-sm px-3 py-2 focus:ring-1 focus:ring-blue-400 outline-none"
    />
  </div>

  <div>
    <label className="block text-sm mb-1 font-medium text-gray-700">
      HSN Code
    </label>
    <input
      value={form.hsnCode}
      onChange={set("hsnCode")}
      className="w-full border border-[#d6e4ff] rounded-sm px-3 py-2 focus:ring-1 focus:ring-blue-400 outline-none"
    />
  </div>
<div>
<div className="flex items-center justify-between">
  <label className="text-sm font-medium text-gray-700">
    Category
  </label>

  <button
    type="button"
    onClick={() => setCategoryModal(true)}
    className="text-blue-600 text-sm"
  >
    + Category
  </button>
</div>

<select
  value={form.category}
  onChange={set("category")}
  className="w-full border border-[#d6e4ff] rounded-sm px-3 py-2"
>
  <option value="">Select</option>
{categories.map((c) => (
  <option key={c._id} value={c.name}>
    {c.name}
  </option>
))}
</select>
</div>

<div>
  <div className="flex items-center justify-between">
    <label className="text-sm font-medium text-gray-700">
      Strength (mg)
    </label>

    <button
      type="button"
      onClick={() => setStrengthModal(true)}
      className="text-blue-600 text-sm"
    >
      + Strength
    </button>
  </div>

  <select
    value={form.strengthMg}
    onChange={set("strengthMg")}
    className="w-full border border-[#d6e4ff] rounded-sm px-3 py-2"
  >
    <option value="">Select</option>
{strengths.map((s) => (
  <option key={s._id} value={s.value}>
    {s.value}
  </option>
))}
  </select>
</div>


<div>
  <div className="flex items-center justify-between">
    <label className="text-sm font-medium text-gray-700">
      Unit
    </label>

    <button
      type="button"
      onClick={() => setUnitModal(true)}
      className="text-blue-600 text-sm"
    >
      + Unit
    </button>
  </div>

  <select
    value={form.unit}
    onChange={set("unit")}
    className="w-full border border-[#d6e4ff] rounded-sm px-3 py-2"
  >
    <option value="">Select</option>
{units.map((u) => (
  <option key={u._id} value={u.name}>
    {u.name}
  </option>
))}

  </select>
</div>


  <div>
    <label className="block text-sm mb-1 font-medium text-gray-700">
      Low Stock Alert
    </label>
    <input
      value={form.lowStock}
      onChange={set("lowStock")}
      className="w-full border border-[#d6e4ff] rounded-sm px-3 py-2 focus:ring-1 focus:ring-blue-400 outline-none"
    />
  </div>

    {/* Expiry Alert */}
  <div>
    <label className="block text-sm mb-1 font-medium text-gray-700">
      Expiry Alert
    </label>
    <div className="flex">
      <input
        value={form.expiryAlertValue}
        onChange={set("expiryAlertValue")}
        className="w-1/2 border border-[#d6e4ff] rounded-l-sm px-3 py-2
                   focus:ring-1 focus:ring-blue-400 outline-none"
      />
      <select
        value={form.expiryAlertUnit}
        onChange={set("expiryAlertUnit")}
        className="w-1/2 border border-l-0 border-[#d6e4ff] rounded-r-sm px-3 py-2
                   bg-white focus:ring-1 focus:ring-blue-400 outline-none"
      >
        <option value="months">Months</option>
        <option value="weeks">Weeks</option>
        <option value="days">Days</option>
      </select>
    </div>
  </div>

</div>

        </div>
{categoryModal && (
  <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50">
    <div className="bg-white w-[420px] rounded-xl p-4">

      {/* Header */}
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-semibold text-lg">Add Category</h3>
        <button onClick={() => setCategoryModal(false)}>❌</button>
      </div>

      {/* Existing categories */}
      <div className="flex flex-wrap gap-2 mb-4">
{categories.map((c) => (
  <span
    key={c._id}
    className="flex items-center gap-2 bg-gray-100 px-3 py-1 rounded-full text-sm"
  >
    {c.name}
    <button
      onClick={() => deleteCategory(c._id)}
      className="text-red-500"
    >
      ✕
    </button>
  </span>
))}


      </div>

      {/* Add new */}
      <input
        value={newCategory}
        onChange={(e) => setNewCategory(e.target.value)}
        placeholder="Enter new category"
        className="w-full border px-3 py-2 rounded mb-4"
      />

      {/* Footer */}
      <div className="flex justify-between">
<button
  type="button"
  onClick={() => setCategoryModal(false)}
>
  Discard
</button>

<button
  type="button"
  onClick={saveCategory}
  className="bg-blue-600 text-white px-6 py-2 rounded"
>
  Save
</button>

      </div>
    </div>
  </div>
)}



{strengthModal && (
  <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50">
    <div className="bg-white w-[420px] rounded-xl p-4">

      {/* Header */}
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-semibold text-lg">Add Strength</h3>
        <button onClick={() => setStrengthModal(false)}>❌</button>
      </div>

      {/* Existing strengths */}
      <div className="flex flex-wrap gap-2 mb-4">
{strengths.map((s) => (
  <span
    key={s._id}
    className="flex items-center gap-2 bg-gray-100 px-3 py-1 rounded-full text-sm"
  >
    {s.value}
    <button
      onClick={() => deleteStrength(s._id)}
      className="text-red-500"
    >
      ✕
    </button>
  </span>
))}

      </div>

      {/* Add new */}
      <input
        value={newStrength}
        onChange={(e) => setNewStrength(e.target.value)}
        placeholder="Enter strength (e.g. 250 mg)"
        className="w-full border px-3 py-2 rounded mb-4"
      />

      {/* Footer */}
      <div className="flex justify-between">
        <button
          onClick={() => setStrengthModal(false)}
          className="text-red-500"
        >
          Discard
        </button>

<button
  type="button"
  onClick={addStrength}
>
  Save
</button>

      </div>

    </div>
  </div>
)}




{unitModal && (
  <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50">
    <div className="bg-white w-[420px] rounded-xl p-4">

      {/* Header */}
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-semibold text-lg">Add Unit</h3>
        <button onClick={() => setUnitModal(false)}>❌</button>
      </div>

      {/* Existing units */}
      <div className="flex flex-wrap gap-2 mb-4">
{units.map((u) => (
  <span key={u._id} className="flex items-center gap-2 bg-gray-100 px-3 py-1 rounded-full text-sm">
    {u.name}
    <button
      onClick={() => deleteUnit(u._id)}
      className="text-red-500"
    >
      ✕
    </button>
  </span>
))}

      </div>

      {/* Add new */}
      <input
        value={newUnit}
        onChange={(e) => setNewUnit(e.target.value)}
        placeholder="Enter unit (e.g. MG, ML, TAB)"
        className="w-full border px-3 py-2 rounded mb-4"
      />

      {/* Footer */}
      <div className="flex justify-between">
        <button
          onClick={() => setUnitModal(false)}
          className="text-red-500"
        >
          Discard
        </button>

<button
  type="button"
  onClick={addUnit}
>
  Save
</button>

      </div>

    </div>
  </div>
)}



{gstModal && (
  <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50">
    <div className="bg-white w-[420px] rounded-xl p-4">

      {/* Header */}
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-semibold text-lg">Add GST</h3>
        <button onClick={() => setGstModal(false)}>❌</button>
      </div>

      {/* Existing GST */}
      <div className="flex flex-wrap gap-2 mb-4">
{gstList.map((g) => (
  <span key={g._id} className="flex items-center gap-2 bg-gray-100 px-3 py-1 rounded-full text-sm">
    {g.percent}%
    <button
      onClick={() => deleteGst(g._id)}
      className="text-red-500"
    >
      ✕
    </button>
  </span>
))}

      </div>

      {/* Add new GST */}
      <input
        value={newGst}
        onChange={(e) => setNewGst(e.target.value)}
        placeholder="Enter GST % (e.g. 5)"
        className="w-full border px-3 py-2 rounded mb-4"
      />

      {/* Footer */}
      <div className="flex justify-between">
        <button
          onClick={() => setGstModal(false)}
          className="text-red-500"
        >
          Discard
        </button>

<button
  type="button"
  onClick={addGst}
>
  Save
</button>

      </div>

    </div>
  </div>
)}


        {/* BUTTONS */}
        <div className="flex justify-end gap-3">
          <Link to="/pharmacy/stocks" className="px-4 py-2 border rounded-sm">
            Cancel
          </Link>
          <button type="submit" className="px-6 py-2 bg-blue-600 text-white rounded-sm">
            {saving ? "Saving..." : "Add Stock"}
          </button>
        </div>
      </form>
    </div>
  );
}












