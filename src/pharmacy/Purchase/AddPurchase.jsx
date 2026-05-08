import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { HiArrowLeft } from "react-icons/hi";

const API = import.meta.env.VITE_API_URL;

export default function AddPurchase() {
  const nav = useNavigate();

  const [saving, setSaving] = useState(false);
  const [openSelect, setOpenSelect] = useState(null);

  const [nextSupplierCode, setNextSupplierCode] = useState("SUP-0000");
  const [suppliers, setSuppliers] = useState([]);

  const [purchaseOrderNo, setPurchaseOrderNo] = useState("PO-0000");

  const [stocks, setStocks] = useState([]);

  const [openItemSelect, setOpenItemSelect] = useState(null);
// example value: { row: 0, field: "productCode" }

const [openBatchSelect, setOpenBatchSelect] = useState(null);
// { row: 0 }





  const [form, setForm] = useState({
    supplierMongoId: "",
    supplierCode: "",
    supplierName: "",
    supplierPhone: "",

    invoiceNumber: "",
    invoiceDate: "",
    deliveryDate: "",
  });

  const emptyRow = {
  productCode: "",
  medicineName: "",
  hsn: "",
  category: "",
  batchNo: "",
  expDate: "",
  qty: "",
  free: "",
  unit: "",
  totalQty: "",
  saleRate: "",
  mrp: "",
  discount: "",
  gst: "",
  amount: "",
};

const [items, setItems] = useState([ { ...emptyRow } ]);


useEffect(() => {
  fetch(`${API}/api/stocks`)
    .then((r) => r.json())
    .then((data) => {
      // only ACTIVE stocks
      setStocks(data.filter((s) => s.status !== "Inactive"));
    })
    .catch(() => {});
}, []);


useEffect(() => {
  const handleClickOutside = (e) => {
    if (!e.target.closest(".relative")) {
      setOpenSelect(null);
      setOpenItemSelect(null); // 👈 ADD THIS
      setOpenBatchSelect(null);

    }
  };
  document.addEventListener("mousedown", handleClickOutside);
  return () =>
    document.removeEventListener("mousedown", handleClickOutside);
}, []);



  /* 🔹 FETCH NEXT SUPPLIER CODE */
  useEffect(() => {
    fetch(`${API}/api/suppliers/next-code`)
      .then((r) => r.json())
      .then((d) => {
        setNextSupplierCode(d.nextCode);
        setForm((f) => ({ ...f, supplierCode: d.nextCode }));
      });
  }, []);

  /* 🔹 FETCH SUPPLIERS */
  useEffect(() => {
    fetch(`${API}/api/suppliers`)
      .then((r) => r.json())
      .then(setSuppliers);
  }, []);

  useEffect(() => {
  fetch(`${API}/api/purchases/next-code`)
    .then((r) => r.json())
    .then((d) => setPurchaseOrderNo(d.nextCode))
    .catch(() => {});
}, []);


  /* 🔹 HANDLE INPUT */
  const set = (key) => (e) =>
    setForm({ ...form, [key]: e.target.value });

  /* 🔹 SAVE PURCHASE */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      let supplierId = form.supplierMongoId;

      /* 🟢 CREATE SUPPLIER IF NEW */
      if (!supplierId) {
        const res = await fetch(`${API}/api/suppliers`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            supplierName: form.supplierName,
            phone: form.supplierPhone,
          }),
        });

        if (!res.ok)
          throw new Error("Failed to create supplier");

        const newSupplier = await res.json();
        supplierId = newSupplier._id;
      }

      /* 🟢 CREATE PURCHASE (BACKEND LATER) */
/* 🟢 CREATE PURCHASE */
const res = await fetch(`${API}/api/purchases`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    supplier: supplierId,

    supplierCode: form.supplierCode,
    supplierName: form.supplierName,
    supplierPhone: form.supplierPhone,

    invoiceNumber: form.invoiceNumber,
    invoiceDate: form.invoiceDate,
    deliveryDate: form.deliveryDate,

    items: purchaseItems,
  }),
});


if (!res.ok) {
  const err = await res.json();
  throw new Error(err.message || "Failed to save purchase");
}

await res.json();
nav("/pharmacy/purchase");


      nav("/pharmacy/purchase");
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

const validItems = [...items];

// if entry row (index 0) has data, include it
if (items[0].productCode && items[0].medicineName) {
  validItems.push(items[0]);
}

const purchaseItems = validItems
  .slice(1)
  .map((row) => ({
    productCode: row.productCode,
    productName: row.medicineName,
    hsn: row.hsn,
    category: row.category,

    batchNumber: row.batchNo,
    expiryDate: row.expDate,

    qty: Number(row.qty),
    free: Number(row.free || 0),
    unit: row.unit,
    totalQty: Number(row.totalQty),

    purchasePrice: Number(row.saleRate),
    mrp: Number(row.mrp),
    discount: Number(row.discount),
    gstPercent: Number(row.gst),

    totalAmount: Number(row.amount),
  }));




  

const updateItem = (index, key, value) => {
  const updated = [...items];
  updated[index][key] = value;

  const qty = Number(updated[index].qty || 0);
  const free = Number(updated[index].free || 0);
  const saleRate = Number(updated[index].saleRate || 0);
  const discount = Number(updated[index].discount || 0);
  const gst = Number(updated[index].gst || 0);

  // 🔹 1. TOTAL QTY
  const totalQty = qty + free;

  // 🔹 2. GROSS AMOUNT
  const grossAmount = qty * saleRate;

  // 🔹 3. DISCOUNT AMOUNT
  const discountAmount = grossAmount * (discount / 100);

  // 🔹 4. TAXABLE VALUE
  const taxableValue = grossAmount - discountAmount;

  // 🔹 5. GST AMOUNT
  const gstAmount = taxableValue * (gst / 100);

  // 🔹 6. FINAL AMOUNT
  const finalAmount = taxableValue + gstAmount;

  updated[index].totalQty = totalQty;
  updated[index].amount = finalAmount.toFixed(2); // ₹ precision

  setItems(updated);
};


const addRow = () => {
  const entryRow = { ...items[0] };

  // fields that MUST be filled (FREE excluded)
const requiredFields = [
  "productCode",
  "medicineName",
  "hsn",
  "category",
  "batchNo",
  "expDate",
  "qty",
  "unit",
  "saleRate",
  "mrp",
  "discount",
  "gst",
];


  const missing = requiredFields.find(
    (key) => !entryRow[key] || entryRow[key].toString().trim() === ""
  );

  if (missing) {
    alert("Please fill all fields before adding item (FREE is optional)");
    return;
  }

  setItems([
    { ...emptyRow },          // reset entry row
    entryRow,                 // push validated row
    ...items.slice(1),        // keep previous rows
  ]);
};



const removeRow = (index) => {
  if (index === 0) return; // never delete entry row
  setItems(items.filter((_, i) => i !== index));
};



  return (
    <div className="bg-[#f7f8fa] min-h-screen px-8 py-6">
      {/* HEADER */}
      <div className="flex items-center justify-between mb-2">
        <h1 className="text-2xl font-semibold text-gray-800">
          Add Purchase
        </h1>

        <Link
          to="/pharmacy/purchase"
          className="flex items-center text-sm text-blue-600 hover:underline"
        >
          <HiArrowLeft className="mr-1" />
          Back to Purchase
        </Link>
      </div>

      <div className="text-sm text-gray-500 mb-6">
        Home » Pharmacy » Add Purchase
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">

        {/* SUPPLIER INFO */}
        <div className="border border-[#d6e4ff] bg-white">
<div
  className="bg-[#f0f6ff] border-b border-[#d6e4ff] px-6 py-3
             flex items-center justify-between"
>
  {/* LEFT: TITLE */}
  <h2 className="font-semibold text-gray-800">
    Supplier Information
  </h2>

  {/* RIGHT: ORDER NUMBER */}
  <div className="text-sm font-semibold text-gray-700">
    Order Number :
    <span className="ml-2 text-blue-600">
      {purchaseOrderNo}
    </span>
  </div>
</div>


          <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-5">

            {/* SUPPLIER ID */}
            <div>
              <label className="block text-sm font-medium mb-1">
                Supplier ID
              </label>
              <input
                value={form.supplierCode}
                readOnly
                className="w-full border border-[#d6e4ff] rounded-sm px-3 py-2 bg-gray-100"
              />
            </div>
            
            {/* SUPPLIER NAME (AUTOCOMPLETE) */}
{/* ========== Supplier Name ========== */}
<div className="relative">
  <label className="block text-sm mb-1 font-medium text-gray-700">
    Supplier Name <span className="text-red-500">*</span>
  </label>

  <input
    type="text"
    value={form.supplierName}
    onChange={(e) => {
      const text = e.target.value;

      setForm({
        ...form,
        supplierName: text,
        supplierMongoId: "",
        supplierPhone: "",
        supplierCode: nextSupplierCode,
      });

      if (text.trim()) setOpenSelect("supplier");
      else setOpenSelect(null);
    }}
    className="w-full border border-[#d6e4ff] rounded-sm px-3 py-2"
    placeholder="Type supplier name..."
  />

  {/* Dropdown */}
  {openSelect === "supplier" && (
    <div className="absolute w-full mt-1 bg-white border border-[#d6e4ff]
                    rounded-sm shadow-md z-10 max-h-52 overflow-y-auto">

      {suppliers
        .filter((s) =>
          s.supplierName
            .toLowerCase()
            .includes(form.supplierName.toLowerCase())
        )
        .map((s) => (
          <div
            key={s._id}
            className="px-3 py-2 hover:bg-[#f0f6ff] cursor-pointer"
            onClick={() => {
              setForm({
                ...form,
                supplierMongoId: s._id,
                supplierCode: s.supplierCode,
                supplierName: s.supplierName,
                supplierPhone: s.phone,
              });
              setOpenSelect(null);
            }}
          >
            <div className="font-medium">{s.supplierName}</div>
            <div className="text-xs text-gray-500">
              {s.phone || "No phone"}
            </div>
          </div>
        ))}

      {/* No suppliers */}
      {suppliers.filter((s) =>
        s.supplierName
          .toLowerCase()
          .includes(form.supplierName.toLowerCase())
      ).length === 0 && (
        <div className="px-3 py-2 text-gray-500 text-sm">
          New supplier will be created
        </div>
      )}
    </div>
  )}
</div>


            {/* PHONE */}
            <div>
              <label className="block text-sm font-medium mb-1">
                Supplier Phone
              </label>
              <input
                value={form.supplierPhone}
                onChange={set("supplierPhone")}
                className="w-full border border-[#d6e4ff] rounded-sm px-3 py-2"
              />
            </div>
          </div>
        </div>

        {/* INVOICE INFO */}
        <div className="border border-[#d6e4ff] bg-white">
          <div className="bg-[#f0f6ff] border-b border-[#d6e4ff] px-6 py-3">
            <h2 className="font-semibold">Invoice Details</h2>
          </div>

          <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-5">
            <div>
              <label className="block text-sm font-medium mb-1">
                Invoice Number
              </label>
              <input
                value={form.invoiceNumber}
                onChange={set("invoiceNumber")}
                className="w-full border border-[#d6e4ff] rounded-sm px-3 py-2"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                Invoice Date
              </label>
              <input
                type="date"
                value={form.invoiceDate}
                onChange={set("invoiceDate")}
                className="w-full border border-[#d6e4ff] rounded-sm px-3 py-2"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                Delivery Date
              </label>
              <input
                type="date"
                value={form.deliveryDate}
                onChange={set("deliveryDate")}
                className="w-full border border-[#d6e4ff] rounded-sm px-3 py-2"
              />
            </div>
          </div>
        </div>
        
{/* ================= PURCHASE ITEMS TABLE ================= */}
{/* ================= PURCHASE ITEMS TABLE ================= */}
<div className="overflow-x-auto border border-[#d6e4ff] rounded-md bg-white">
  <table className="min-w-full text-sm text-gray-700 border-collapse">
    <thead className="bg-[#f0f6ff] border-b border-[#d6e4ff]">
      <tr>
        {[
          "PRO CODE","MED NAME","HSN","CATEGORY","BATCH NO.","EXP DATE",
          "QTY","FREE","UNIT","T.QTY","S.RATE","MRP","DIS%","GST%","AMOUNT",""
        ].map((h) => (
          <th
            key={h}
            className="px-3 py-3 text-center border-r border-[#d6e4ff] whitespace-nowrap"
          >
            {h}
          </th>
        ))}
      </tr>
    </thead>

    <tbody className="divide-y divide-[#d6e4ff]">
      {items.map((row, i) => (
        <tr key={i} className="hover:bg-[#f9fbff]">

          {/* Product CODE */}
<td className="border-r border-[#d6e4ff] relative">
  <input
    value={row.productCode}
    onChange={(e) => {
      updateItem(i, "productCode", e.target.value);
      setOpenItemSelect(
        e.target.value.trim()
          ? { row: i, field: "productCode" }
          : null
      );
    }}
    className="w-full h-10 px-2 text-center bg-transparent outline-none"
  />

  {openItemSelect?.row === i &&
    openItemSelect.field === "productCode" && (
      <div className="absolute left-0 right-0 top-full bg-white
                      border border-[#d6e4ff] z-20 max-h-48 overflow-y-auto">

        {stocks
          .filter((s) =>
            (s.productCode || "")
              .toLowerCase()
              .includes(row.productCode.toLowerCase())
          )
          .map((s) => (
            <div
              key={s._id}
              className="px-3 py-2 hover:bg-[#f0f6ff] cursor-pointer"
onClick={() => {
  updateItem(i, "productCode", s.productCode);
  updateItem(i, "medicineName", s.productName);
  updateItem(i, "hsn", s.hsnCode || "");
  updateItem(i, "category", s.category || "");
  updateItem(i, "unit", s.unit || "");



  setOpenItemSelect(null);
}}

            >
              <div className="font-medium">{s.productCode}</div>
              <div className="text-xs text-gray-500">
                {s.productName}
              </div>
            </div>
          ))}

{(
  stocks.find((s) => s.productCode === row.productCode)?.batches || []
).length === 0 && (
  <div className="px-3 py-2 text-sm text-gray-500">
    New batch
  </div>
)}
      </div>
    )}
</td>


          {/* MEDICINE NAME */}
<td className="border-r border-[#d6e4ff] relative">
  <input
    value={row.medicineName}
    onChange={(e) => {
      updateItem(i, "medicineName", e.target.value);
      setOpenItemSelect(
        e.target.value.trim()
          ? { row: i, field: "medicineName" }
          : null
      );
    }}
    className="w-full h-10 px-2 text-center bg-transparent outline-none"
  />

  {openItemSelect?.row === i &&
    openItemSelect.field === "medicineName" && (
      <div className="absolute left-0 right-0 top-full bg-white
                      border border-[#d6e4ff] z-20 max-h-48 overflow-y-auto">

        {stocks
          .filter((s) =>
            (s.productName || "")
              .toLowerCase()
              .includes(row.medicineName.toLowerCase())
          )
          .map((s) => (
            <div
              key={s._id}
              className="px-3 py-2 hover:bg-[#f0f6ff] cursor-pointer"
onClick={() => {
  updateItem(i, "productCode", s.productCode);
  updateItem(i, "medicineName", s.productName);
  updateItem(i, "hsn", s.hsnCode || "");
  updateItem(i, "category", s.category || "");
  updateItem(i, "unit", s.unit || "");



  setOpenItemSelect(null);
}}

            >
              <div className="font-medium">{s.productName}</div>
              <div className="text-xs text-gray-500">
                {s.productCode}
              </div>
            </div>
          ))}
      </div>
    )}
</td>


          {/* HSN */}
          <td className="border-r border-[#d6e4ff]">
            <input
              value={row.hsn}
              onChange={(e)=>updateItem(i,"hsn",e.target.value)}
              className="w-full h-10 px-2 text-center bg-transparent outline-none border-0"
            />
          </td>

          {/* CATEGORY */}
          <td className="border-r border-[#d6e4ff]">
            <input
              value={row.category}
              onChange={(e)=>updateItem(i,"category",e.target.value)}
              className="w-full h-10 px-2 text-center bg-transparent outline-none border-0"
            />
          </td>

          {/* BATCH */}
<td className="border-r border-[#d6e4ff] relative">
  <input
    value={row.batchNo}
    onChange={(e) => {
      updateItem(i, "batchNo", e.target.value);
      setOpenBatchSelect(
        e.target.value.trim() ? { row: i } : null
      );
    }}
    onFocus={() => {
      if (row.productCode) setOpenBatchSelect({ row: i });
    }}
    className="w-full h-10 px-2 text-center bg-transparent outline-none"
  />

  {openBatchSelect?.row === i && row.productCode && (
    <div className="absolute left-0 right-0 top-full bg-white
                    border border-[#d6e4ff] z-30 max-h-40 overflow-y-auto">

{(
  stocks.find((s) => s.productCode === row.productCode)?.batches || []
).map((b, idx) => (
  <div
    key={idx}
    className="px-3 py-2 hover:bg-[#f0f6ff] cursor-pointer"
    onClick={() => {
      updateItem(i, "batchNo", b.batchNumber);
      updateItem(i, "expDate", b.expiryDate?.slice(0, 10) || "");
      updateItem(i, "gst", b.gstPercent || "");
      updateItem(i, "saleRate", b.purchasePrice || "");
      updateItem(i, "mrp", b.salesPrice || "");
updateItem(i, "qty", b.quantity || 0);
updateItem(i, "free", b.free || 0);         // ✅ FROM STOCK
updateItem(i, "discount", b.discount || 0); // ✅ FROM STOCK

      setOpenBatchSelect(null);
    }}
  >
    <div className="font-medium">{b.batchNumber}</div>
    <div className="text-xs text-gray-500">
      Exp: {b.expiryDate?.slice(0, 10) || "N/A"}
    </div>
  </div>
))}



    </div>
  )}
</td>


          {/* EXP DATE */}
          <td className="border-r border-[#d6e4ff]">
            <input
              type="date"
              value={row.expDate}
              onChange={(e)=>updateItem(i,"expDate",e.target.value)}
              className="w-full h-10 px-2 text-center bg-transparent outline-none border-0"
            />
          </td>

          {/* QTY */}
          <td className="border-r border-[#d6e4ff]">
            <input
              value={row.qty}
              onChange={(e)=>updateItem(i,"qty",e.target.value)}
              className="w-full h-10 px-2 text-center bg-transparent outline-none border-0"
            />
          </td>

          {/* FREE */}
          <td className="border-r border-[#d6e4ff]">
            <input
              value={row.free}
              onChange={(e)=>updateItem(i,"free",e.target.value)}
              className="w-full h-10 px-2 text-center bg-transparent outline-none border-0"
            />
          </td>

          {/* UNIT */}
          <td className="border-r border-[#d6e4ff]">
            <input
              value={row.unit}
              onChange={(e)=>updateItem(i,"unit",e.target.value)}
              className="w-full h-10 px-2 text-center bg-transparent outline-none border-0"
            />
          </td>

            {/* T.QTY */}
            <td className="border-r border-[#d6e4ff]">
<input
  value={row.totalQty}
  readOnly
  className="w-full h-10 px-2 text-center bg-transparent outline-none"
/>
            </td>

          {/* SALE RATE */}
          <td className="border-r border-[#d6e4ff]">
            <input
              value={row.saleRate}
              onChange={(e)=>updateItem(i,"saleRate",e.target.value)}
              className="w-full h-10 px-2 text-center bg-transparent outline-none border-0"
            />
          </td>

          {/* MRP */}
          <td className="border-r border-[#d6e4ff]">
            <input
              value={row.mrp}
              onChange={(e)=>updateItem(i,"mrp",e.target.value)}
              className="w-full h-10 px-2 text-center bg-transparent outline-none border-0"
            />
          </td>

          {/* DISCOUNT */}
          <td className="border-r border-[#d6e4ff]">
            <input
              value={row.discount}
              onChange={(e)=>updateItem(i,"discount",e.target.value)}
              className="w-full h-10 px-2 text-center bg-transparent outline-none border-0"
            />
          </td>

          {/* GST */}
          <td className="border-r border-[#d6e4ff]">
            <input
              value={row.gst}
              onChange={(e)=>updateItem(i,"gst",e.target.value)}
              className="w-full h-10 px-2 text-center bg-transparent outline-none border-0"
            />
          </td>

            {/* AMOUNT */}
            <td className="border-r border-[#d6e4ff]">
<input
  value={row.amount}
  readOnly
  className="w-full h-10 px-2 text-center bg-transparent outline-none font-semibold"
/>

            </td>

          {/* ACTION */}
          <td className="text-center">
            {i === 0 ? (
              <button
                type="button"
                onClick={addRow}
                className="text-blue-600 font-bold text-lg px-2"
              >
                +
              </button>
            ) : (
              <button
                type="button"
                onClick={() => removeRow(i)}
                className="text-red-500 px-2"
              >
                🗑
              </button>
            )}
          </td>

        </tr>
      ))}
    </tbody>
  </table>

  {/* TOTAL */}
  <div className="p-4 flex justify-end font-semibold text-gray-700">
    Total : ₹ {items.reduce((s,i)=>s+(Number(i.amount)||0),0)}
  </div>
</div>




        {/* BUTTONS */}
        <div className="flex justify-end gap-3">
          <Link
            to="/pharmacy/purchase"
            className="px-4 py-2 border rounded-sm"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2 bg-blue-600 text-white rounded-sm"
          >
            {saving ? "Saving..." : "Save Purchase"}
          </button>
        </div>
      </form>
    </div>
  );
}
