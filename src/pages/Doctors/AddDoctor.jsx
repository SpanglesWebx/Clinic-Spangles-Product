import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { HiArrowLeft } from "react-icons/hi";
import { IoChevronDown, IoChevronUp } from "react-icons/io5";
import { MdAddCircleOutline, MdDeleteOutline } from "react-icons/md";

// ====== Constants ======
const API = import.meta.env.VITE_API_URL;
// const DEPTS = ["Dentistry", "Pediatrics", "Cardiology", "Orthopedics", "Dermatology", "Neurology"];
// const SPECIALISTS = DEPTS;

const GENDERS = ["Male", "Female"];
const MARITAL_STATUS = ["Married", "Unmarried"];
const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const STATUSES = ["Working", "Off"];

export default function AddDoctor() {
  const nav = useNavigate();

  // ====== State ======
  const [nextId, setNextId] = useState("DR0000");
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});
  const [openSelect, setOpenSelect] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [departments, setDepartments] = useState([]);

  const [form, setForm] = useState({
    doctorName: "",
    dob: "",
    age: "",
    gender: "",
    maritalStatus: "",
    registrationNo: "",
    department: "",
    // specialist: "",
    mobile: "",
    email: "",
    address: "",
workingTimings: DAYS.map((day) => ({
  day,
  status: "Working",
  slots: [{ from: "09:00", to: "17:00" }],
})),
    education: [{ institute: "", qualification: "", year: "" }],
    experience: [{ hospital: "", years: "", fromYear: "", toYear: "" }],
    totalExperience: "", // 👈 ADD THIS
    status: "Active",
  });

useEffect(() => {
  fetch(`${API}/api/doctors/next-id`)
    .then((res) => res.json())
    .then((data) => {
      if (data?.nextId) {
        setNextId(data.nextId);
      }
    })
    .catch((err) => console.error("Next ID load error", err));
}, []);

  // ====== Lifecycle ======
  // Get next doctor ID
  useEffect(() => {
fetch(`${API}/api/doctor-departments`)
  .then((r) => r.json())
  .then((data) => {
    const activeDepts = data.filter((d) => d.status === "Active").map((d) => d.name);
    setDepartments(activeDepts);
  });
  }, []);

  

  // Auto calculate age
  useEffect(() => {
    if (!form.dob) return;
    const birth = new Date(form.dob);
    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
    setForm((f) => ({ ...f, age: age > 0 ? age : "" }));
  }, [form.dob]);

  // ====== Handlers ======

  // Generic setter for text inputs
  const set = (key) => (e) => {
    setErrors((prev) => {
      const copy = { ...prev };
      delete copy[key];
      return copy;
    });
    setForm({ ...form, [key]: e.target.value });
  };

const handleMobileChange = (e) => {
  let value = e.target.value.replace(/\D/g, "");

  const errs = { ...errors };

  if (value.length > 10) {
    value = value.slice(0, 10);
    errs.mobile = "Mobile number cannot exceed 10 digits";
  } else if (value && !/^\d{0,10}$/.test(value)) {
    errs.mobile = "Only numbers are allowed";
  } else {
    delete errs.mobile;
  }

  setErrors(errs);
  setForm({ ...form, mobile: value });
};


  // Email input handler
  const handleEmailChange = (e) => {
    setForm({ ...form, email: e.target.value });
  };

  // Validate on blur (only after user leaves field)
  const handleBlur = (field) => {
    const errs = { ...errors };
    if (field === "mobile") {
      if (!form.mobile.trim()) errs.mobile = "Mobile number is required";
      else if (!/^\d{10}$/.test(form.mobile)) errs.mobile = "Enter a valid 10-digit number";
      else delete errs.mobile;
    }
    if (field === "email") {
      if (!form.email.trim()) errs.email = "Email is required";
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = "Enter a valid email";
      else delete errs.email;
    }
    setErrors(errs);
  };

  // Image handler
  const handleImageChange = (file) => {
    setImageFile(file || null);
    setImagePreview(file ? URL.createObjectURL(file) : "");
  };



  // Working Timings handler
const setWT = (i, key) => (e) => {
  const value = e.target.value;
  const updated = form.workingTimings.map((row, idx) => {
    if (idx !== i) return row;
    if (key === "status" && value === "Off")
      return { ...row, status: "Off", slots: [] };
    return { ...row, [key]: value };
  });

  setForm({ ...form, workingTimings: updated });
};





  // Education / Experience add, remove, update
const setEdu = (i, key) => (e) => {
  const updated = form.education.map((r, idx) => (i === idx ? { ...r, [key]: e.target.value } : r));
  setForm({ ...form, education: updated });

  // 🧹 Clear respective field error
  const errKey = `${key}_${i}`;
  if (errors[errKey]) {
    const updatedErrors = { ...errors };
    delete updatedErrors[errKey];
    setErrors(updatedErrors);
  }
};
  const addEdu = () =>
    setForm({ ...form, education: [...form.education, { institute: "", qualification: "", year: "" }] });
  const delEdu = (i) =>
    setForm({ ...form, education: form.education.filter((_, idx) => idx !== i) });

const setExp = (i, key) => (e) => {
  const updated = form.experience.map((r, idx) => (i === idx ? { ...r, [key]: e.target.value } : r));
  setForm({ ...form, experience: updated });

  // 🧹 Clear respective field error
  const errKey = `${key}_${i}`;
  if (errors[errKey]) {
    const updatedErrors = { ...errors };
    delete updatedErrors[errKey];
    setErrors(updatedErrors);
  }
};

  const addExp = () =>
    setForm({ ...form, experience: [...form.experience, { hospital: "", years: "", fromYear: "", toYear: "" }] });
  const delExp = (i) =>
    setForm({ ...form, experience: form.experience.filter((_, idx) => idx !== i) });


    // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (!e.target.closest(".relative")) setOpenSelect(null);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);
  
  // ====== Dropdown (custom UI) ======
  const renderSelect = (label, field, options, required = false) => (
    <div className="relative">
      <label className="block text-sm mb-1 font-medium text-gray-700">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <div onClick={() => setOpenSelect(openSelect === field ? null : field)}>
        <div className="w-full border border-[#d6e4ff] rounded-sm px-3 py-2 bg-white flex justify-between items-center cursor-pointer">
          <span>{form[field] || "Select"}</span>
          {openSelect === field ? <IoChevronUp /> : <IoChevronDown />}
        </div>
        {openSelect === field && (
          <div className="absolute w-full mt-1 bg-white border border-[#d6e4ff] rounded-sm shadow-md z-10">
            {["Select", ...options].map((opt) => (
              <div
                key={opt}
                className={`px-3 py-2 hover:bg-[#3985f8] cursor-pointer ${
                  opt === form[field] ? "font-semibold" : ""
                }`}
onClick={() => {
  const value = opt === "Select" ? "" : opt;

  // Update the field
  setForm({ ...form, [field]: value });
  setOpenSelect(null);

  // 🧹 Clear the corresponding error if exists
  if (errors[field]) {
    const updatedErrors = { ...errors };
    delete updatedErrors[field];
    setErrors(updatedErrors);
  }
}}

              >
                {opt}
              </div>
            ))}
          </div>
        )}
      </div>
      {errors[field] && <p className="text-xs text-red-500 mt-1">{errors[field]}</p>}
    </div>
  );

  // ====== Validation ======
  const validate = () => {
    const e = {};
    if (!form.doctorName) e.doctorName = "Doctor name is required";
    if (!form.dob) e.dob = "DOB is required";
    if (!form.gender) e.gender = "Select gender";
    // if (!form.maritalStatus) e.maritalStatus = "Select status";
    if (!form.registrationNo) e.registrationNo = "Registration number is required";
    if (!form.department) e.department = "Select department";
    // if (!form.specialist) e.specialist = "Select specialist";
    if (!form.mobile.trim()) e.mobile = "Mobile number is required";
    else if (!/^\d{10}$/.test(form.mobile)) e.mobile = "Enter a valid 10-digit mobile number";
    if (!form.email.trim()) e.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = "Enter a valid email";
    // if (!form.address.trim()) e.address = "Address required";
    return e;
  };

  // ====== Submit ======
  const handleSubmit = async (e) => {
    e.preventDefault();
    const eObj = validate();
    setErrors(eObj);
    if (Object.keys(eObj).length) return;

    try {
      setSaving(true);
      const fd = new FormData();
      [
        "doctorName",
        "dob",
        "gender",
        "maritalStatus",
        "registrationNo",
        "department",
        // "specialist",
        "mobile",
        "email",
        "address",
        // "status",
      ].forEach((k) => fd.append(k, form[k]));
      fd.append("status", "Active");   // 🔥 Always Active

      fd.append("workingTimings", JSON.stringify(form.workingTimings));
      fd.append("education", JSON.stringify(form.education));
      fd.append("experience", JSON.stringify(form.experience));
      fd.append("totalExperience", form.totalExperience);
      if (imageFile) fd.append("profileImage", imageFile);

      const res = await fetch(`${API}/api/doctors`, { method: "POST", body: fd });
      if (!res.ok) throw new Error("Failed to save doctor");
      await res.json();
      nav("/doctors");
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };


// ====== Helper to calculate total experience ======
const calculateTotalExperience = (experienceList) => {
  let totalMonths = 0;

  experienceList.forEach((exp) => {
    if (exp.fromYear && exp.toYear) {
      const from = new Date(exp.fromYear);
      const to = new Date(exp.toYear);
      if (to >= from) {
        const months =
          (to.getFullYear() - from.getFullYear()) * 12 +
          (to.getMonth() - from.getMonth());
        totalMonths += months;
      }
    }
  });

  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;

  if (totalMonths === 0) return "";
  return (
    (years ? `${years} year${years > 1 ? "s" : ""}` : "") +
    (years && months ? " " : "") +
    (months ? `${months} month${months > 1 ? "s" : ""}` : "")
  );
};


return (
  <div className="bg-[#f7f8fa] min-h-screen px-8 py-6">
    {/* Page Header */}
    <div className="flex items-center justify-between mb-2">
      <h1 className="text-2xl font-semibold text-gray-800">New Doctor</h1>
      <Link
        to="/doctors"
        className="flex items-center text-sm text-blue-600 hover:underline"
      >
        <HiArrowLeft className="mr-1" /> Back to Doctors
      </Link>
    </div>

    {/* ========================= FORM START ========================= */}
    <form onSubmit={handleSubmit} className="space-y-8">

      {/* ========== Basic Information ========== */}
      <section className="border border-[#d6e4ff] bg-white">
        <header className="bg-[#f0f6ff] border-b border-[#d6e4ff] px-6 py-3 text-lg font-semibold">
          Basic Information
        </header>

        <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="md:col-span-3">
<div className="flex items-center justify-between mb-2">
    {/* LEFT: Label */}
    <label className="block text-sm font-medium text-gray-800">
      Profile Image <span className="text-red-500">*</span>
    </label>

    {/* RIGHT: Status Badge */}
    <span
      className={`text-[11px] px-2 py-[2px] rounded font-medium ${
        (form.status || "Active") === "Active"
          ? "bg-green-100 text-green-700"
          : "bg-red-100 text-red-700"
      }`}
    >
      {form.status || "Active"}
    </span>
  </div>

            <div className="flex items-center gap-4">
              {/* Preview */}
              {imagePreview ? (
                <img
                  src={imagePreview}
                  alt="Doctor Preview"
                  className="w-20 h-20 rounded object-cover border border-gray-300 shadow-sm"
                />
              ) : (
                <div className="w-20 h-20 rounded border border-dashed border-gray-300 flex items-center justify-center text-gray-400 text-xs">
                  No Image
                </div>
              )}

              <div className="flex flex-col gap-2">
                <div className="flex gap-2">
                  {/* Upload or Change */}
                  <label className="bg-black text-white text-sm px-3 py-1.5 rounded cursor-pointer hover:bg-gray-800 transition">
                    {imagePreview ? "Change Image" : "Upload Image"}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/jpg"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;

                        // Validate file type
                        const validTypes = ["image/jpeg", "image/png","image/jpg"];
                        if (!validTypes.includes(file.type)) {
                          alert("❌ Invalid file format. Please upload JPG or PNG only.");
                          return;
                        }

                        // Validate file size (max 20MB)
                        const maxSize = 20 * 1024 * 1024;
                        if (file.size > maxSize) {
                          alert("⚠️ File too large. Please upload images smaller than 20MB.");
                          return;
                        }

                        // If valid, update state
                        handleImageChange(file);
                      }}
                    />
                  </label>

                  {/* Remove Button */}
                  {imagePreview && (
                    <button
                      type="button"
                      onClick={() => handleImageChange(null)}
                      className="bg-red-600 text-white text-sm px-3 py-1.5 rounded hover:bg-red-700 transition"
                    >
                      🗑 Remove
                    </button>
                  )}
                </div>

                {/* Guidance text */}
                <p className="text-xs text-gray-500">
                  Use <strong>JPEG</strong>,<strong>PNG</strong> or <strong>JPG</strong>. Best size: <strong>200×200px</strong>. Keep it under <strong>20MB</strong>.
                </p>
              </div>
            </div>
          </div>

          {/* --- Doctor ID --- */}
          <div>
            <label className="block text-sm mb-1 font-medium">Doctor ID</label>
            <input
              value={`#${nextId}`}
              readOnly
              className="w-full border border-[#d6e4ff] px-3 py-2 bg-gray-100 rounded-sm outline-none"
            />
          </div>

          {/* --- Doctor Name --- */}
          <div>
            <label className="block text-sm mb-1 font-medium">Doctor Name *</label>
            <input
              value={form.doctorName}
              onChange={set("doctorName")}
              className="w-full border border-[#d6e4ff] px-3 py-2 rounded-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-300"
            />
            {errors.doctorName && (
              <p className="text-xs text-red-500">{errors.doctorName}</p>
            )}
          </div>

          {/* --- DOB / Age --- */}
          <div>
            <label className="block text-sm mb-1 font-medium">DOB *</label>
            <input
              type="date"
              value={form.dob}
              onChange={set("dob")}
              className="w-full border border-[#d6e4ff] px-3 py-2 rounded-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-300"
            />
            {errors.dob && <p className="text-xs text-red-500">{errors.dob}</p>}
          </div>

          <div>
            <label className="block text-sm mb-1 font-medium">Age</label>
            <input
              value={form.age}
              readOnly
              className="w-full border border-[#d6e4ff] px-3 py-2 bg-gray-100 rounded-sm outline-none"
            />
          </div>

          {/* --- Dropdown Fields --- */}
          {renderSelect("Gender", "gender", GENDERS, true)}
          {renderSelect("Marital Status", "maritalStatus", MARITAL_STATUS, true)}

          {/* --- Registration / Department / Specialist --- */}
          <div>
            <label className="block text-sm mb-1 font-medium">Registration No *</label>
            <input
              value={form.registrationNo}
              onChange={set("registrationNo")}
              className="w-full border border-[#d6e4ff] px-3 py-2 rounded-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-300"
            />
            {errors.registrationNo && (
              <p className="text-xs text-red-500">{errors.registrationNo}</p>
            )}
          </div>

          {/* {renderSelect("Department", "department", DEPTS, true)} */}
          {renderSelect("Department", "department", departments, true)}
          {/* {renderSelect("Specialist", "specialist", SPECIALISTS, true)} */}
        </div>
      </section>

      {/* ========== Contact Information ========== */}
      <section className="border border-[#d6e4ff] bg-white">
        <header className="bg-[#f0f6ff] border-b border-[#d6e4ff] px-6 py-3 text-lg font-semibold">
          Contact Information
        </header>

        <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* --- Mobile --- */}
          <div>
            <label className="block text-sm mb-1 font-medium">
              Mobile <span className="text-red-500">*</span>
            </label>
            <input
              value={form.mobile}
              onChange={handleMobileChange}
              onBlur={() => handleBlur("mobile")}
              className="w-full border border-[#d6e4ff] px-3 py-2 rounded-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-300"
            />
            {errors.mobile && (
              <p className="text-xs text-red-500">{errors.mobile}</p>
            )}
          </div>


          {/* --- Email --- */}
          <div>
            <label className="block text-sm mb-1 font-medium">
              Email <span className="text-red-500">*</span>
            </label>
            <input
              value={form.email}
              onChange={handleEmailChange}
              onBlur={() => handleBlur("email")}
              className="w-full border border-[#d6e4ff] px-3 py-2 rounded-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-300"
            />
            {errors.email && (
              <p className="text-xs text-red-500">{errors.email}</p>
            )}
          </div>

          {/* --- Address --- */}
          <div className="md:col-span-3">
            <label className="block text-sm mb-1 font-medium">Address *</label>
            <textarea
              value={form.address}
              onChange={set("address")}
              rows={4}
              className="w-full border border-[#d6e4ff] px-3 py-2 rounded-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-300"
            />
            {errors.address && (
              <p className="text-xs text-red-500">{errors.address}</p>
            )}
          </div>
        </div>
      </section>

{/* ========== Working Timings ========== */}
<section className="border border-[#d6e4ff] bg-white">
  <header className="bg-[#f0f6ff] border-b border-[#d6e4ff] px-6 py-3 text-lg font-semibold">
    Working Timings
  </header>

  <div className="p-6 space-y-3">
    {/* Table Header */}
    <div className="grid grid-cols-[1fr_1fr_1fr_1fr_1fr] font-semibold text-sm items-center">
      <div className="text-center">Day</div>
      <div className="text-center">Status</div>
      <div className="text-center">From</div>
      <div className="text-center">To</div>
      <div className="text-center">Action</div>
    </div>

    {/* Helpers: update slot safely + validation */}
    {/* updateSlot will set the value and run validation for that slot */}
    {/*
      updateSlot(dayIndex, slotIndex, field, value)
        field: "from" | "to"
    */}
    { /* Render days */ }
    {form.workingTimings.map((r, i) => {
      // helper to set a specific slot value and run validations
      const updateSlot = (slotIndex, field, value) => {
        const updated = [...form.workingTimings];
        if (!updated[i].slots) updated[i].slots = [];
        if (!updated[i].slots[slotIndex]) updated[i].slots[slotIndex] = { from: "", to: "" };

        updated[i].slots[slotIndex][field] = value;

        // basic clean-up: if to becomes < from clear years etc (not relevant here)
        setForm({ ...form, workingTimings: updated });

        // now validation
        const newErrors = { ...errors };

        const slot = updated[i].slots[slotIndex];
        const prevSlot = slotIndex > 0 ? updated[i].slots[slotIndex - 1] : null;

        // clear existing keys for this slot
        delete newErrors[`wt_${i}_${slotIndex}_from`];
        delete newErrors[`wt_${i}_${slotIndex}_to`];
        delete newErrors[`wt_${i}_${slotIndex}_prev`];

        // if both present validate from < to
        if (slot.from && slot.to) {
          if (slot.to <= slot.from) {
            newErrors[`wt_${i}_${slotIndex}_to`] = "End time must be after start time";
          }
        }

        // if has prev slot, ensure from >= prev.to (if prev.to exists)
        if (prevSlot && prevSlot.to && slot.from) {
          if (slot.from < prevSlot.to) {
            newErrors[`wt_${i}_${slotIndex}_from`] = "Start must be after previous slot end";
            newErrors[`wt_${i}_${slotIndex}_prev`] = true;
          }
        }

        // Also mark if first slot has only one side filled and touched (optional UX)
        if (slotIndex === 0) {
          // no extra validation besides required when touched; we'll not force required here
        }

        setErrors(newErrors);
      };

      // remove a specific extra slot
      const removeSlot = (slotIndexToRemove) => {
        const updated = [...form.workingTimings];
        updated[i].slots = updated[i].slots.filter((_, idx) => idx !== slotIndexToRemove);
        setForm({ ...form, workingTimings: updated });

        // clear related errors
        const nextErrors = { ...errors };
        delete nextErrors[`wt_${i}_${slotIndexToRemove}_from`];
        delete nextErrors[`wt_${i}_${slotIndexToRemove}_to`];
        delete nextErrors[`wt_${i}_${slotIndexToRemove}_prev`];
        setErrors(nextErrors);
      };

      return (
        <div key={r.day} className="space-y-2 border-t border-gray-100 pt-2 text-center">
          {/* Main Row */}
          <div className="grid grid-cols-[1fr_1fr_1fr_1fr_1fr] gap-3 items-start text-sm">
            {/* Day */}
            <div className="font-medium pt-2">{r.day}</div>

            {/* Status Dropdown */}
            <div className="relative">
              <div
                className="border border-[#d6e4ff] rounded-sm px-3 py-2 bg-white flex justify-between items-center cursor-pointer"
                onClick={() => setOpenSelect(openSelect === `status-${i}` ? null : `status-${i}`)}
              >
                <span className="text-gray-700">{r.status}</span>
                {openSelect === `status-${i}` ? <IoChevronUp className="text-gray-600" /> : <IoChevronDown className="text-gray-600" />}
              </div>

              {openSelect === `status-${i}` && (
                <div className="absolute w-full mt-1 bg-white border border-[#d6e4ff] rounded-sm shadow-md z-10">
                  {STATUSES.map((opt) => (
                    <div
                      key={opt}
                      className={`px-3 py-2 hover:bg-[#f0f6ff] cursor-pointer ${opt === r.status ? "font-semibold" : ""}`}
onClick={() => {
  const updated = form.workingTimings.map((row, idx) =>
    idx === i
      ? {
          ...row,
          status: opt,
          slots:
            opt === "Off"
              ? [] // Off → no slots
              : row.slots?.length
              ? row.slots // keep existing slots
              : [{ from: "09:00", to: "17:00" }],
        }
      : row
  );

  // ❗Do NOT update doctor status anymore
  setForm({
    ...form,
    workingTimings: updated,
  });

  setOpenSelect(null);
}}
                    >
                      {opt}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* If Off Day */}
            {r.status === "Off" ? (
              <>
                <div className="text-center text-gray-400 pt-2"></div>
                <div className="text-center text-gray-400 pt-2"></div>
                <div className="text-center pt-2">
                  {/* <div className="text-gray-400"><MdAddCircleOutline size={23} /></div> */}
                  <div className="text-gray-400"></div>
                </div>
              </>
            ) : (
              <>
                {/* From Input (slot 0) */}
                <div className="relative">
                  <input
                    type="time"
                    value={r.slots?.[0]?.from || ""}
                    onChange={(e) => updateSlot(0, "from", e.target.value)}
                    className={`w-full border px-3 py-2 rounded-sm outline-none ${errors[`wt_${i}_0_from`] ? "border-red-500" : "border-[#d6e4ff]"} focus:ring-1 focus:ring-blue-300`}
                  />
                  {/* absolute error message (won't push layout) */}
                  {errors[`wt_${i}_0_from`] && (
                    <p className="absolute left-0 right-0 top-full mt-1 text-xs text-red-500 pointer-events-none">{errors[`wt_${i}_0_from`]}</p>
                  )}
                </div>

                {/* To Input (slot 0) */}
                <div className="relative">
                  <input
                    type="time"
                    min={r.slots?.[0]?.from || ""}
                    value={r.slots?.[0]?.to || ""}
                    onChange={(e) => updateSlot(0, "to", e.target.value)}
                    className={`w-full border px-3 py-2 rounded-sm outline-none ${errors[`wt_${i}_0_to`] ? "border-red-500" : "border-[#d6e4ff]"} focus:ring-1 focus:ring-blue-300`}
                  />
                  {errors[`wt_${i}_0_to`] && (
                    <p className="absolute left-0 right-0 top-full mt-1 text-xs text-red-500 pointer-events-none">{errors[`wt_${i}_0_to`]}</p>
                  )}
                </div>

                {/* Add Slot Button */}
                <div className="text-center">
                  <button
                    type="button"
                    onClick={() => {
                      const updated = [...form.workingTimings];
                      if (!updated[i].slots) updated[i].slots = [];
                      const last = updated[i].slots[updated[i].slots.length - 1] || { from: "", to: "" };

                      // Prevent adding new if last slot incomplete
                      if (!last.from || !last.to) {
                        // mark touched to show red when appropriate by setting an error
                        const newErrors = { ...errors };
                        if (!last.from) newErrors[`wt_${i}_${updated[i].slots.length - 1}_from`] = "Start time required";
                        if (!last.to) newErrors[`wt_${i}_${updated[i].slots.length - 1}_to`] = "End time required";
                        setErrors(newErrors);
                        return;
                      }

                      // Add new slot with minFrom = last.to
                      updated[i].slots.push({ from: last.to, to: "", minFrom: last.to });
                      setForm({ ...form, workingTimings: updated });
                    }}
                    className="text-blue-600 hover:scale-110 transition-transform"
                  >
                    <MdAddCircleOutline size={23} />
                  </button>
                </div>
              </>
            )}
          </div>

          {/* Extra slots (index 1..n) */}
          {r.status === "Working" && r.slots?.slice(1).map((slot, si) => {
            const prevSlot = r.slots[si];
            const errFromKey = `wt_${i}_${si+1}_from`;
            const errToKey = `wt_${i}_${si+1}_to`;

            const invalidFrom = !!errors[errFromKey];
            const invalidTo = !!errors[errToKey];

            return (
              <div key={si} className="grid grid-cols-[1fr_1fr_1fr_1fr_1fr] gap-3 items-start text-sm">
                <div></div>
                <div></div>

                <div className="relative">
                  <input
                    type="time"
                    min={prevSlot?.to || slot.minFrom || ""}
                    value={slot.from || ""}
                    onChange={(e) => updateSlot(si + 1, "from", e.target.value)}
                    className={`w-full border px-3 py-2 rounded-sm outline-none ${invalidFrom ? "border-red-500" : "border-[#d6e4ff]"} focus:ring-1 focus:ring-blue-300`}
                  />
                  {invalidFrom && <p className="absolute left-0 right-0 top-full mt-1 text-xs text-red-500 pointer-events-none">{errors[errFromKey]}</p>}
                </div>

                <div className="relative">
                  <input
                    type="time"
                    min={slot.from || ""}
                    value={slot.to || ""}
                    onChange={(e) => updateSlot(si + 1, "to", e.target.value)}
                    className={`w-full border px-3 py-2 rounded-sm outline-none ${invalidTo ? "border-red-500" : "border-[#d6e4ff]"} focus:ring-1 focus:ring-blue-300`}
                  />
                  {invalidTo && <p className="absolute left-0 right-0 top-full mt-1 text-xs text-red-500 pointer-events-none">{errors[errToKey]}</p>}
                </div>

                <div className="text-center">
                  <button
                    type="button"
                    onClick={() => removeSlot(si + 1)}
                    className="text-red-600 hover:scale-110 transition-transform"
                  >
                    <MdDeleteOutline size={23} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      );
    })}

    {/* Status Summary */}

  </div>
</section>


{/* ========== Educational Details ========== */}
<section className="border border-[#d6e4ff] bg-white">
  <div className="bg-[#f0f6ff] border-b border-[#d6e4ff] px-6 py-3  text-lg font-semibold">
    Educational Details
  </div>

  <div className="p-6 space-y-6">
    {form.education.map((r, i) => (
      <div key={i} className="space-y-2">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Institute Name */}
          <div>
            <label className="block text-sm mb-1 font-medium text-gray-700">
              Institute Name
            </label>
            <input
              value={r.institute || ""}
              onChange={setEdu(i, "institute")}
              placeholder=""
              className={`border ${
                errors[`institute_${i}`]
                  ? "border-red-500"
                  : "border-[#d6e4ff]"
              } px-3 py-2 rounded-sm w-full focus:border-blue-500 focus:ring-1 focus:ring-blue-300 outline-none`}
            />
            {errors[`institute_${i}`] && (
              <p className="text-xs text-red-500 mt-1">
                {errors[`institute_${i}`]}
              </p>
            )}
          </div>

          {/* Qualification */}
          <div>
            <label className="block text-sm mb-1 font-medium text-gray-700">
              Qualification
            </label>
            <input
              value={r.qualification || ""}
              onChange={setEdu(i, "qualification")}
              placeholder=""
              className={`border ${
                errors[`qualification_${i}`]
                  ? "border-red-500"
                  : "border-[#d6e4ff]"
              } px-3 py-2 rounded-sm w-full focus:border-blue-500 focus:ring-1 focus:ring-blue-300 outline-none`}
            />
            {errors[`qualification_${i}`] && (
              <p className="text-xs text-red-500 mt-1">
                {errors[`qualification_${i}`]}
              </p>
            )}
          </div>

          {/* Year */}
          <div>
            <label className="block text-sm mb-1 font-medium text-gray-700">
              Year
            </label>
            <input
              value={r.year || ""}
              onChange={setEdu(i, "year")}
              type="number"
              placeholder=""
              className={`border ${
                errors[`year_${i}`] ? "border-red-500" : "border-[#d6e4ff]"
              } px-3 py-2 rounded-sm w-full focus:border-blue-500 focus:ring-1 focus:ring-blue-300 outline-none`}
            />
            {errors[`year_${i}`] && (
              <p className="text-xs text-red-500 mt-1">{errors[`year_${i}`]}</p>
            )}
          </div>
        </div>

        {/* Remove Button */}
        {form.education.length > 1 && i < form.education.length - 1 && (
          <div className="text-right">
            <button
              type="button"
              onClick={() => delEdu(i)}
              className="text-red-600 text-sm hover:underline"
            >
              Remove
            </button>
          </div>
        )}
      </div>
    ))}

    {/* Add More Button */}
    <div className="text-right">
      <button
        type="button"
        onClick={() => {
          const last = form.education[form.education.length - 1];
          const errs = {};

          // Validation rules for last row
          const filledCount = [last.institute, last.qualification, last.year].filter(
            (f) => f && f.trim() !== ""
          ).length;

          if (filledCount > 0 && filledCount < 3) {
            if (!last.institute)
              errs[`institute_${form.education.length - 1}`] = "Enter institute name";
            if (!last.qualification)
              errs[`qualification_${form.education.length - 1}`] = "Enter qualification";
            if (!last.year)
              errs[`year_${form.education.length - 1}`] = "Enter year";
            setErrors({ ...errors, ...errs });
            return; // stop adding
          }

          // If all fields empty — do not add more
          if (filledCount === 0) {
            errs[`institute_${form.education.length - 1}`] = "Enter institute name";
            errs[`qualification_${form.education.length - 1}`] = "Enter qualification";
            errs[`year_${form.education.length - 1}`] = "Enter year";
            setErrors({ ...errors, ...errs });
            return;
          }

          // If valid — clear errors & add new row
          setErrors({});
          addEdu();
        }}
        className="text-blue-600 text-sm hover:underline"
      >
        + Add More
      </button>
    </div>
  </div>
</section>


{/* ========== Experience ========== */}
<section className="border border-[#d6e4ff] bg-white">
  <div className="bg-[#f0f6ff] border-b border-[#d6e4ff] px-6 py-3 text-lg font-semibold">
    Experience
  </div>

  <div className="p-6 space-y-6">
    {form.experience.map((r, i) => (
      <div key={i} className="space-y-2">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Hospital */}
          <div>
            <label className="block text-sm mb-1 font-medium text-gray-700">
              Hospital
            </label>
            <input
              value={r.hospital || ""}
              onChange={setExp(i, "hospital")}
              placeholder=""
              className={`border ${
                errors[`hospital_${i}`]
                  ? "border-red-500"
                  : "border-[#d6e4ff]"
              } px-3 py-2 rounded-sm w-full focus:border-blue-500 focus:ring-1 focus:ring-blue-300 outline-none`}
            />
            {errors[`hospital_${i}`] && (
              <p className="text-xs text-red-500 mt-1">{errors[`hospital_${i}`]}</p>
            )}
          </div>

          {/* From Year (Date) */}
          <div>
            <label className="block text-sm mb-1 font-medium text-gray-700">
              From Year
            </label>
            <input
              type="date"
              value={r.fromYear || ""}
              onChange={(e) => {
                const updatedErrors = { ...errors };
delete updatedErrors[`fromYear_${i}`];
setErrors(updatedErrors);
                const updated = [...form.experience];
                updated[i].fromYear = e.target.value;
                // Reset ToYear and No of Years if changed
                if (updated[i].toYear && new Date(e.target.value) > new Date(updated[i].toYear)) {
                  updated[i].toYear = "";
                  updated[i].years = "";
                }
const totalExp = calculateTotalExperience(updated);
setForm({ ...form, experience: updated, totalExperience: totalExp });

              }}
              className={`border ${
                errors[`fromYear_${i}`]
                  ? "border-red-500"
                  : "border-[#d6e4ff]"
              } px-3 py-2 rounded-sm w-full focus:border-blue-500 focus:ring-1 focus:ring-blue-300 outline-none`}
            />
            {errors[`fromYear_${i}`] && (
              <p className="text-xs text-red-500 mt-1">{errors[`fromYear_${i}`]}</p>
            )}
          </div>

          {/* To Year (Date) */}
          <div>
            <label className="block text-sm mb-1 font-medium text-gray-700">
              To Year
            </label>
            <input
              type="date"
              value={r.toYear || ""}
              min={r.fromYear || ""}
              onChange={(e) => {
              const updatedErrors = { ...errors };
delete updatedErrors[`toYear_${i}`];
delete updatedErrors[`years_${i}`];
setErrors(updatedErrors);
                const updated = [...form.experience];
                updated[i].toYear = e.target.value;

                // Calculate duration automatically
                if (updated[i].fromYear && e.target.value) {
                  const from = new Date(updated[i].fromYear);
                  const to = new Date(e.target.value);
                  if (to >= from) {
                    let months =
                      (to.getFullYear() - from.getFullYear()) * 12 +
                      (to.getMonth() - from.getMonth());
                    const years = Math.floor(months / 12);
                    months = months % 12;
                    updated[i].years =
                      (years ? `${years} year${years > 1 ? "s" : ""}` : "") +
                      (years && months ? " " : "") +
                      (months ? `${months} month${months > 1 ? "s" : ""}` : "");
                  } else {
                    updated[i].years = "";
                  }
                }

const totalExp = calculateTotalExperience(updated);
setForm({ ...form, experience: updated, totalExperience: totalExp });

              }}
              className={`border ${
                errors[`toYear_${i}`]
                  ? "border-red-500"
                  : "border-[#d6e4ff]"
              } px-3 py-2 rounded-sm w-full focus:border-blue-500 focus:ring-1 focus:ring-blue-300 outline-none`}
            />
            {errors[`toYear_${i}`] && (
              <p className="text-xs text-red-500 mt-1">{errors[`toYear_${i}`]}</p>
            )}
          </div>

          {/* No of Years (Auto Calculated) */}
          <div>
            <label className="block text-sm mb-1 font-medium text-gray-700">
              No of Years
            </label>
            <input
              value={r.years || ""}
              readOnly
              className="border border-[#d6e4ff]  focus:border-blue-500 focus:ring-1 focus:ring-blue-300 outline-none hover:border-[#3985f8] px-3 py-2 bg-gray-100 rounded-sm w-full text-gray-700"
            />
            {errors[`years_${i}`] && (
              <p className="text-xs text-red-500 mt-1">{errors[`years_${i}`]}</p>
            )}
          </div>
        </div>

        {/* Remove Button */}
        {form.experience.length > 1 && i < form.experience.length - 1 && (
          <div className="text-right">
            <button
              type="button"
              onClick={() => delExp(i)}
              className="text-red-600 text-sm hover:underline"
            >
              Remove
            </button>
          </div>
        )}
      </div>
    ))}

    {/* Add More Button */}
    <div className="text-right">
      <button
        type="button"
        onClick={() => {
          const last = form.experience[form.experience.length - 1];
          const errs = {};

          // Validation for last row
          const filledCount = [
            last.hospital,
            last.fromYear,
            last.toYear,
            last.years,
          ].filter((f) => f && f.trim() !== "").length;

          if (filledCount > 0 && filledCount < 4) {
            if (!last.hospital)
              errs[`hospital_${form.experience.length - 1}`] = "Enter hospital name";
            if (!last.fromYear)
              errs[`fromYear_${form.experience.length - 1}`] = "Select from date";
            if (!last.toYear)
              errs[`toYear_${form.experience.length - 1}`] = "Select to date";
            if (!last.years)
              errs[`years_${form.experience.length - 1}`] = "Invalid date range";
            setErrors({ ...errors, ...errs });
            return; // block adding
          }

if (filledCount === 0) {
  errs[`hospital_${form.experience.length - 1}`] = "Enter hospital name";
  errs[`fromYear_${form.experience.length - 1}`] = "Select from date";
  errs[`toYear_${form.experience.length - 1}`] = "Select to date";
  errs[`years_${form.experience.length - 1}`] = "Invalid date range";
  setErrors({ ...errors, ...errs });
  return;
}

          // Add new row if valid
          setErrors({});
          addExp();
        }}
        className="text-blue-600 text-sm hover:underline"
      >
        + Add More
      </button>
    </div>
  </div>
</section>
      {/* ========== Actions ========== */}
      <div className="flex justify-end gap-3">
        <Link
          to="/doctors"
          className="px-4 py-2 border border-[#d6e4ff] rounded-sm hover:bg-gray-50"
        >
          Cancel
        </Link>
        <button
          type="submit"
          disabled={saving}
          className="px-4 py-2 bg-blue-600 text-white rounded-sm"
        >
          {saving ? "Saving..." : "Save Doctor"}
        </button>
      </div>
    </form>
    {/* ========================= FORM END ========================= */}
  </div>
);

}
















