// D:\WebX-Clinic-Management\frontend\src\pages\Patients\EditPatient.jsx
import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { HiArrowLeft } from "react-icons/hi";
import { IoChevronDown, IoChevronUp } from "react-icons/io5";

const API = import.meta.env.VITE_API_URL;
const PATIENT_TYPES = ["Out Patient", "In Patient"];
const todayISO = () => new Date().toISOString().split("T")[0];

export default function EditPatient() {
  const { id } = useParams();
  const nav = useNavigate();

  const [form, setForm] = useState(null);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [openSelect, setOpenSelect] = useState(null);
  const [doctors, setDoctors] = useState([]);
  const [slots, setSlots] = useState([]);
  const [slotError, setSlotError] = useState("");

const [showConfirm, setShowConfirm] = useState(false);
const [pendingPayload, setPendingPayload] = useState(null);
const [originalStatus, setOriginalStatus] = useState(null);

const [tags, setTags] = useState([]);
const [tagInput, setTagInput] = useState("");

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (!e.target.closest(".relative")) setOpenSelect(null);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [patientRes, doctorRes] = await Promise.all([
          fetch(`${API}/api/patients/${id}`),
          fetch(`${API}/api/doctors/names`),
        ]);
        const patient = await patientRes.json();
        const doctorList = await doctorRes.json();

        setDoctors(doctorList);

setForm({
  ...patient,
  dob: patient.dob?.split("T")[0] || "",
  appointmentDate: patient.appointmentDate?.split("T")[0] || "",
  age: patient.age || "",
  slot: patient.slot || "",
  doctorPhoto: patient.doctorPhoto || "",

  // ⭐ Add this
  doctorMongoId: patient.doctorMongoId || patient.doctor?._id || "",
});
setOriginalStatus(patient.status);
        setTags(patient.reason || []);
      } catch (err) {
        alert("Failed to load patient details");
      }
    };
    fetchData();
  }, [id]);

  useEffect(() => {
    if (!form?.dob) return;
    const birth = new Date(form.dob);
    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
    setForm((f) => ({ ...f, age: age > 0 ? age : "" }));
  }, [form?.dob]);

  const set = (key) => (e) => {
    const value = e.target.value;
    setForm({ ...form, [key]: value });

    if (errors[key]) {
      const updatedErrors = { ...errors };
      delete updatedErrors[key];
      setErrors(updatedErrors);
    }
  };

  const handleMobileChange = (e) => {
    const value = e.target.value.replace(/\D/g, "");
    const eObj = { ...errors };

    if (value.length > 10) {
      eObj.mobile = "Mobile number cannot exceed 10 digits";
      setErrors(eObj);
      return;
    }
    delete eObj.mobile;
    setErrors(eObj);
    setForm((f) => ({ ...f, mobile: value }));
  };

  // Convert "HH:MM" → IST formatted "HH:MM AM/PM"
const toIST = (timeStr) => {
  const [h, m] = timeStr.split(":").map(Number);

  const date = new Date();
  date.setHours(h, m, 0, 0);

  return new Intl.DateTimeFormat("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZone: "Asia/Kolkata",
  }).format(date);
};


const handleAppointmentDateChange = async (date) => {
  setForm((f) => ({ ...f, appointmentDate: date, slot: "" }));
  setSlots([]);
  setSlotError("");

  if (!date) return;

  const today = todayISO();

  // Doctor not selected → nothing else to do
  if (!form.doctorId) return;

  // ----- FUTURE DATE LOGIC -----
  if (date !== today) {
    try {
      const res = await fetch(
        `${API}/api/doctors/${form.doctorMongoId}/slots?date=${date}`
      );
      const data = await res.json();

      if (!data.available) {
        setSlots([]);
        setSlotError(data.message || "No slots available");
      } else {
        setSlots(data.slots);
        setSlotError("");
      }
    } catch {
      setSlotError("Failed to load slots");
    }
    return;
  }

  // ----- TODAY LOGIC -----
  try {
    const res = await fetch(`${API}/api/doctors/${form.doctorMongoId}`);
    const doctorFull = await res.json();

    const dayName = new Date(date).toLocaleDateString("en-US", {
      weekday: "long",
    });

    const timing = (doctorFull.workingTimings || []).find(
      (t) => t.day === dayName
    );

    if (!timing || timing.status === "Off" || !timing.slots?.length) {
      setSlotError("Doctor is Off today. You cannot book appointment today.");
      return;
    }

    const toMins = (t) => {
      const [h, m] = t.split(":").map(Number);
      return h * 60 + m;
    };

    const now = new Date();
    const nowMins = now.getHours() * 60 + now.getMinutes();

    const upcoming = timing.slots.filter((s) => toMins(s.to) > nowMins);

    if (upcoming.length === 0) {
      setSlotError("Doctor's today's slots are over.");
      return;
    }
const next = upcoming[0];

// Convert to IST (HH:MM AM/PM)
const fromIST = toIST(next.from);
const toISTTime = toIST(next.to);

// Save formatted slot
const auto = `${fromIST}-${toISTTime}`;

setForm((f) => ({ ...f, slot: auto }));
setSlots(upcoming);

// Show formatted message
setSlotError(`An appointment can be booked at ${fromIST} – ${toISTTime}.`);

  } catch {
    setSlotError("Failed to check doctor's availability");
  }
};


  const handleBlur = (field) => {
    const e = { ...errors };

    if (field === "mobile") {
      if (!form.mobile?.trim()) e.mobile = "Mobile number is required";
      else if (!/^\d{10}$/.test(form.mobile))
        e.mobile = "Enter a valid 10-digit mobile number";
      else delete e.mobile;
    }

    if (field === "email") {
      if (!form.email?.trim()) e.email = "Email is required";
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
        e.email = "Enter a valid email address";
      else delete e.email;
    }

    setErrors(e);
  };

  const validate = () => {
    const e = {};
    if (!form.patientName.trim()) e.patientName = "Patient name is required";
    if (!form.gender) e.gender = "Please select gender";
    if (!form.dob) e.dob = "Date of birth is required";
    if (!form.bloodGroup) e.bloodGroup = "Please select blood group";
    if (!form.maritalStatus) e.maritalStatus = "Please select marital status";
    if (!form.patientType) e.patientType = "Please select patient type";
    if (!form.mobile.trim()) e.mobile = "Mobile number is required";
    else if (!/^\d{10}$/.test(form.mobile))
      e.mobile = "Enter a valid 10-digit mobile number";
    if (!form.email.trim()) e.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      e.email = "Enter a valid email address";
    if (!form.address.trim()) e.address = "Address is required";
    if (!form.doctorName) e.doctorName = "Select doctor name";
    if (!form.department) e.department = "Select department";
    if (!form.appointmentDate) e.appointmentDate = "Select appointment date";

    const today = todayISO();
    if (form.appointmentDate && form.appointmentDate !== today && !form.slot) {
      e.slot = "Select time slot";
    }

    return e;
  };
  
const doUpdate = async (payload) => {
  try {
    setSaving(true);

    const res = await fetch(`${API}/api/patients/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) throw new Error("Failed to update");

    await res.json();
    nav("/patients");
  } catch (err) {
    alert(err.message);
  } finally {
    setSaving(false);
  }
};



const handleTagKeyDown = (e) => {
  if ((e.key === "Enter" || e.key === "Tab") && tagInput.trim()) {
    e.preventDefault();
    const newTag = tagInput.trim();
    if (!tags.includes(newTag)) {
      const updated = [...tags, newTag];
      setTags(updated);
      setForm((f) => ({ ...f, reason: updated }));
    }
    setTagInput("");
  }
};

const removeTag = (tagToRemove) => {
  const updated = tags.filter((t) => t !== tagToRemove);
  setTags(updated);
  setForm((f) => ({ ...f, reason: updated }));
};



const handleSubmit = async (e) => {
  e.preventDefault();

  const eObj = validate();
  setErrors(eObj);
  if (Object.keys(eObj).length) return;

  const payload = {
    ...form,
    patientType: form.patientType || "In Patient",
    doctorId: form.doctorId || null,
    slot: form.slot || "",
    doctorPhoto: form.doctorPhoto || "",
    status: form.status || "Active",
    discretion: form.discretion || "",
    reason: tags,
  };

  // Status changed → confirmation modal
  if (form.status !== originalStatus) {
    setPendingPayload(payload);
    setShowConfirm(true);
    return;
  }

  // Normal save (ONLY ONE API CALL)
  await doUpdate(payload);
};


  if (!form) return <div className="p-8">Loading...</div>;
  

  return (
    <div className="bg-[#f7f8fa] min-h-screen px-8 py-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-2">
        <h1 className="text-2xl font-semibold text-gray-800">Edit Patient</h1>
        <Link to="/patients" className="flex items-center text-sm text-blue-600 hover:underline">
          <HiArrowLeft className="mr-1" /> Back to Patients
        </Link>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* ===== Basic Information ===== */}
        <div className="border border-[#d6e4ff] bg-white">
          <div className="bg-[#f0f6ff] border-b border-[#d6e4ff] px-6 py-3 font-semibold text-gray-800">
            Basic Information
          </div>

          <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Patient ID */}
            <div>
              <label className="block text-sm mb-1 font-medium text-gray-700">Patient ID</label>
              <input
                type="text"
                value={`#${form.patientId}`}
                readOnly
                className="w-full border border-[#d6e4ff] bg-gray-100 rounded-sm px-3 py-2"
              />
            </div>

            {/* Patient Name */}
            <div>
              <label className="block text-sm mb-1 font-medium text-gray-700">
                Patient Name <span className="text-red-500">*</span>
              </label>
              <input
                value={form.patientName}
                onChange={set("patientName")}
                className="w-full border border-[#d6e4ff] rounded-sm px-3 py-2"
              />
              {errors.patientName && <p className="text-xs text-red-500">{errors.patientName}</p>}
            </div>

            {/* Gender */}
            <div className="relative">
              <label className="block text-sm mb-1 font-medium text-gray-700">Gender *</label>
              <select
                value={form.gender || ""}
                onChange={set("gender")}
                className="w-full border border-[#d6e4ff] rounded-sm px-3 py-2"
              >
                <option value="">Select</option>
                <option>Male</option>
                <option>Female</option>
              </select>
              {errors.gender && <p className="text-xs text-red-500">{errors.gender}</p>}
            </div>

            {/* DOB */}
            <div>
              <label className="block text-sm mb-1 font-medium text-gray-700">Date of Birth *</label>
              <input
                type="date"
                value={form.dob}
                onChange={set("dob")}
                className="w-full border border-[#d6e4ff] rounded-sm px-3 py-2"
              />
              {errors.dob && <p className="text-xs text-red-500">{errors.dob}</p>}
            </div>

            {/* Age */}
            <div>
              <label className="block text-sm mb-1 font-medium text-gray-700">Age</label>
              <input
                type="text"
                value={form.age}
                readOnly
                className="w-full border border-[#d6e4ff] bg-gray-100 rounded-sm px-3 py-2"
              />
            </div>

            {/* Blood Group */}
            <div>
              <label className="block text-sm mb-1 font-medium text-gray-700">Blood Group *</label>
              <select
                value={form.bloodGroup || ""}
                onChange={set("bloodGroup")}
                className="w-full border border-[#d6e4ff] rounded-sm px-3 py-2"
              >
                <option value="">Select</option>
                {["O+", "O-", "A+", "A-", "B+", "B-"].map((b) => (
                  <option key={b}>{b}</option>
                ))}
              </select>
              {errors.bloodGroup && <p className="text-xs text-red-500">{errors.bloodGroup}</p>}
            </div>

            {/* Marital Status */}
            <div>
              <label className="block text-sm mb-1 font-medium text-gray-700">Marital Status *</label>
              <select
                value={form.maritalStatus || ""}
                onChange={set("maritalStatus")}
                className="w-full border border-[#d6e4ff] rounded-sm px-3 py-2"
              >
                <option value="">Select</option>
                <option>Married</option>
                <option>Unmarried</option>
              </select>
              {errors.maritalStatus && <p className="text-xs text-red-500">{errors.maritalStatus}</p>}
            </div>

            {/* Patient Type */}
            <div>
              <label className="block text-sm mb-1 font-medium text-gray-700">
                Patient Type <span className="text-red-500">*</span>
              </label>
              <select
                value={form.patientType || ""}
                onChange={set("patientType")}
                className="w-full border border-[#d6e4ff] rounded-sm px-3 py-2"
              >
                <option value="">Select</option>
                {PATIENT_TYPES.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
              {errors.patientType && <p className="text-xs text-red-500">{errors.patientType}</p>}
            </div>
          </div>
        </div>

        {/* ===== Contact Information ===== */}
        <div className="border border-[#d6e4ff] bg-white">
          <div className="bg-[#f0f6ff] border-b border-[#d6e4ff] px-6 py-3 font-semibold text-gray-800">
            Contact Information
          </div>

          <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Mobile */}
            <div>
              <label className="block text-sm mb-1 font-medium text-gray-700">
                Mobile Number <span className="text-red-500">*</span>
              </label>
              <input
                value={form.mobile}
                onChange={handleMobileChange}
                onBlur={() => handleBlur("mobile")}
                className="w-full border border-[#d6e4ff] rounded-sm px-3 py-2"
              />
              {errors.mobile && <p className="text-xs text-red-500">{errors.mobile}</p>}
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm mb-1 font-medium text-gray-700">Email *</label>
              <input
                value={form.email}
                onChange={set("email")}
                onBlur={() => handleBlur("email")}
                className="w-full border border-[#d6e4ff] rounded-sm px-3 py-2"
              />
              {errors.email && <p className="text-xs text-red-500">{errors.email}</p>}
            </div>

            {/* Address */}
            <div className="md:col-span-3">
              <label className="block text-sm mb-1 font-medium text-gray-700">Address *</label>
              <textarea
                value={form.address}
                onChange={set("address")}
                rows={4}
                className="w-full border border-[#d6e4ff] rounded-sm px-3 py-2"
              />
              {errors.address && <p className="text-xs text-red-500">{errors.address}</p>}
            </div>
          </div>
        </div>

{/* ===== Assign Doctor ===== */}
<div className="border border-[#d6e4ff] bg-white">
  <div className="bg-[#f0f6ff] border-b border-[#d6e4ff] px-6 py-3 font-semibold text-gray-800">
    Assign Doctor
  </div>

  {/* Doctor + Department + Date + Slot */}
  <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-5">
    
    {/* Doctor Name */}
    <div className="relative">
      <label className="block text-sm mb-1 font-medium text-gray-700">
        Doctor Name <span className="text-red-500">*</span>
      </label>

      <input
        type="text"
        value={form.doctorName}
        onChange={(e) => {
          const text = e.target.value;

          setForm({
            ...form,
            doctorName: text,
            doctorId: "",
            doctorPhoto: "",
          });

          if (form.department || text.trim()) {
            setOpenSelect("doctor");
          } else {
            setOpenSelect(null);
          }
        }}
        className="w-full border border-[#d6e4ff] rounded-sm px-3 py-2"
        placeholder="Type doctor name..."
      />

      {openSelect === "doctor" && (
        <div className="absolute w-full mt-1 bg-white border border-[#d6e4ff] rounded-sm shadow-md z-10 max-h-52 overflow-y-auto">
          {doctors
            .filter((d) =>
              !form.department ||
              (Array.isArray(d.department)
                ? d.department.includes(form.department)
                : d.department === form.department)
            )
            .filter((d) =>
              d.doctorName.toLowerCase().includes(form.doctorName.toLowerCase())
            )
            .map((d) => (
              <div
                key={d._id}
                className="px-3 py-2 hover:bg-[#f0f6ff] cursor-pointer"
                onClick={() => {
                  let dept = Array.isArray(d.department)
                    ? (d.department.length === 1 ? d.department[0] : "")
                    : d.department;

                  setForm({
                    ...form,
  doctorId: d.doctorId,      // DR0001
  doctorMongoId: d._id,      // Mongo _id (important)
                    doctorName: d.doctorName,
                    doctorPhoto: d.profileImage || "",
                    department: dept,
                    appointmentDate: "",
                    slot: "",
                  });

                  setSlots([]);
                  setSlotError("");
                  setOpenSelect(null);
                }}
              >
                <div className="font-medium">{d.doctorName}</div>
                <div className="text-xs text-gray-500">
                  {Array.isArray(d.department)
                    ? d.department.join(", ")
                    : d.department}
                </div>
              </div>
            ))}

          {doctors
            .filter((d) =>
              !form.department ||
              (Array.isArray(d.department)
                ? d.department.includes(form.department)
                : d.department === form.department)
            )
            .filter((d) =>
              d.doctorName.toLowerCase().includes(form.doctorName.toLowerCase())
            ).length === 0 && (
              <div className="px-3 py-2 text-gray-500 text-sm">No doctors found</div>
          )}
        </div>
      )}

      {errors.doctorName && (
        <p className="text-xs text-red-500 mt-1">{errors.doctorName}</p>
      )}
    </div>

    {/* Department */}
    <div className="relative">
      <label className="block text-sm mb-1 font-medium text-gray-700">
        Department <span className="text-red-500">*</span>
      </label>

      <select
        value={form.department || ""}
        onChange={(e) => {
          const dept = e.target.value;

          setForm({
            ...form,
            department: dept,
            doctorName: "",
            doctorId: "",
            doctorPhoto: "",
          });

          if (dept) {
            setOpenSelect("doctor");
          } else {
            setOpenSelect(null);
          }
        }}
        className="w-full border border-[#d6e4ff] rounded-sm px-3 py-2"
      >
        <option value="">Select</option>

{form.doctorMongoId
  ? (
      Array.isArray(
        doctors.find((d) => d._id === form.doctorMongoId)?.department
      )
        ? doctors.find((d) => d._id === form.doctorMongoId).department
        : [doctors.find((d) => d._id === form.doctorMongoId)?.department]
    )
      .filter(Boolean)
      .map((dept) => (
        <option key={dept} value={dept}>
          {dept}
        </option>
      ))
  : [...new Set(
      doctors.flatMap((d) =>
        Array.isArray(d.department) ? d.department : [d.department]
      )
    )].map((dept) => (
      <option key={dept} value={dept}>
        {dept}
      </option>
    ))}


      </select>

      {errors.department && (
        <p className="text-xs text-red-500 mt-1">{errors.department}</p>
      )}
    </div>

    {/* Appointment Date */}
    <div>
      <label className="block text-sm mb-1 font-medium text-gray-700">
        Appointment Date <span className="text-red-500">*</span>
      </label>

      <input
  type="date"
  min={todayISO()}
  value={form.appointmentDate}
  onChange={async (e) => {
    const date = e.target.value;

    if (errors.appointmentDate) {
      const updated = { ...errors };
      delete updated.appointmentDate;
      setErrors(updated);
    }

    await handleAppointmentDateChange(date);
  }}
  className="w-full border border-[#d6e4ff] rounded-sm px-3 py-2"
/>


      {errors.appointmentDate && (
        <p className="text-xs text-red-500 mt-1">{errors.appointmentDate}</p>
      )}
      {slotError && <p className="text-xs text-red-500 mt-1">{slotError}</p>}
    </div>

    {/* Slot */}
    {form.appointmentDate !== todayISO() && slots.length > 0 && (
  <div>
    <label className="block text-sm mb-1 font-medium text-gray-700">
      Time Slot
    </label>

    <select
      value={form.slot || ""}
      onChange={(e) => {
        setForm({ ...form, slot: e.target.value });

        if (errors.slot) {
          const updatedErrors = { ...errors };
          delete updatedErrors.slot;
          setErrors(updatedErrors);
        }
      }}
      className="w-full border border-[#d6e4ff] rounded-sm px-3 py-2"
    >
      <option value="">Select</option>
      {slots.map((s, i) => (
        <option key={i} value={`${s.from}-${s.to}`}>
          {s.from} - {s.to}
        </option>
      ))}
    </select>

    {errors.slot && (
      <p className="text-xs text-red-500 mt-1">{errors.slot}</p>
    )}
  </div>
)}

  </div>

  {/* ===== Reason Tags (Matching Style) ===== */}
  <div className="px-6 pb-6">
    <label className="text-sm mb-1 block font-medium text-gray-700">Reason</label>

    {/* Tags */}
    <div className="flex flex-wrap items-center gap-2 mt-2">
      {tags.map((tag, index) => (
        <span
          key={index}
          className="flex items-center bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm"
        >
          {tag}
          <button
            type="button"
            onClick={() => removeTag(tag)}
            className="ml-2 text-blue-600 hover:text-red-500"
          >
            ✕
          </button>
        </span>
      ))}
    </div>

    {/* Input */}
    <input
      type="text"
      placeholder="Type & press Enter"
      value={tagInput}
      onChange={(e) => setTagInput(e.target.value)}
      onKeyDown={handleTagKeyDown}
      className="mt-3 border border-[#d6e4ff] rounded-sm block w-full px-3 py-2"
    />
  </div>

</div>

        {/* ========== Status ========== */}
<section className="border border-[#d6e4ff] bg-white">
  <div className="bg-[#f0f6ff] border-b border-[#d6e4ff] px-6 py-3 text-lg font-semibold text-gray-800">
    Status
  </div>

  <div className="p-6 space-y-6">

    {/* Radio Buttons */}
    <div className="flex gap-6 items-center">
      <label className="flex items-center gap-2 cursor-pointer">
        <input
          type="radio"
          name="status"
          value="Active"
          checked={form.status === "Active"}
          onChange={() =>
            setForm({
              ...form,
              status: "Active",
              discretion: "", // Clear discretion when Active
            })
          }
          className="w-4 h-4 accent-green-600"
        />
        <span className="text-green-700 font-semibold">Active</span>
      </label>

      <label className="flex items-center gap-2 cursor-pointer">
        <input
          type="radio"
          name="status"
          value="Inactive"
          checked={form.status === "Inactive"}
          onChange={() =>
            setForm({
              ...form,
              status: "Inactive",
            })
          }
          className="w-4 h-4 accent-red-600"
        />
        <span className="text-red-600 font-semibold">Inactive</span>
      </label>
    </div>

    {/* Discretion Field (Visible only for Inactive) */}
    {form.status === "Inactive" && (
      <div>
        <label className="block text-sm mb-1 font-medium text-gray-700">
          Discretion <span className="text-red-500">*</span>
        </label>
        <textarea
          rows="3"
          value={form.discretion || ""}
          onChange={(e) => setForm({ ...form, discretion: e.target.value })}
          className="w-full border border-[#d6e4ff] px-3 py-2 rounded-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-300"
        />
        {errors.discretion && (
          <p className="text-xs text-red-500 mt-1">{errors.discretion}</p>
        )}
      </div>
    )}

  </div>
</section>
{showConfirm && (
  <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
    <div className="bg-white rounded-lg shadow-xl p-6 w-[420px] text-center">



      <h2 className="text-lg font-semibold mb-4">
        Are you sure you want to change 
        <span className="font-bold text-red-600"> {originalStatus} </span> 
        to 
        <span className="font-bold text-green-700"> {form.status} </span> 
        for
      </h2>

      <p className="text-gray-700 font-medium mb-6">
        {form.patientId} - {form.patientName}
      </p>

      <div className="flex justify-center gap-4">
        <button
          className="px-4 py-2 rounded-md bg-gray-300 hover:bg-gray-400"
          onClick={() => {
            setShowConfirm(false);
            setPendingPayload(null);
            setForm((prev) => ({ ...prev, status: originalStatus }));
          }}
        >
          No, Cancel
        </button>

        <button
          className="px-4 py-2 rounded-md bg-blue-600 text-white hover:bg-blue-700"
          onClick={() => {
            setShowConfirm(false);
            doUpdate(pendingPayload);
          }}
        >
          Yes, Change
        </button>
      </div>

    </div>
  </div>
)}


        {/* ===== Buttons ===== */}
        <div className="flex justify-end gap-3">
          <Link
            to="/patients"
            className="px-4 py-2 border border-[#d6e4ff] rounded-sm hover:bg-gray-50"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={saving}
            className="px-4 py-2 bg-blue-600 text-white rounded-sm hover:bg-blue-700"
          >
            {saving ? "Updating..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}



















