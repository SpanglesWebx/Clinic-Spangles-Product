import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { HiArrowLeft } from "react-icons/hi";
import { IoChevronDown, IoChevronUp } from "react-icons/io5"; // for dropdown arrows

const API = import.meta.env.VITE_API_URL;

const DEPARTMENTS = [
  "Anaesthesiology",
  "Dental Surgery",
  "Dermatology",
  "ENT Surgery",
  "General Medicine",
];

const DOCTORS = ["DR.R.H.Reiks Herdith", "DR.R.H.Mobith"];
const PATIENT_TYPES = ["Out Patient", "In Patient"];

const todayISO = () => new Date().toISOString().split("T")[0];

export default function AddPatient() {
  const nav = useNavigate();
  const [nextId, setNextId] = useState("PT0000");
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [openSelect, setOpenSelect] = useState(null);
  const [tags, setTags] = useState([]);
  const [tagInput, setTagInput] = useState("");
  // 👇 Add these lines near your other useStates
const [doctors, setDoctors] = useState([]); // doctor list from DB
const [slots, setSlots] = useState([]);     // available time slots for selected date
const [slotError, setSlotError] = useState(""); // message if doctor unavailable

  const [form, setForm] = useState({
    patientName: "",
    dob: "",
    age: "",
    gender: "",
    bloodGroup: "",
    maritalStatus: "",
    patientType: "",
    mobile: "",
    email: "",
    address: "",
    doctorName: "",
    department: "",
    appointmentDate: "",
  });

  useEffect(() => {
    fetch(`${API}/api/patients/next-id`)
      .then((r) => r.json())
      .then((d) => setNextId(d.nextId || "PT0000"))
      .catch(() => {});
  }, []);

useEffect(() => {
  fetch(`${API}/api/doctors/names`)
    .then((r) => r.json())
    .then(setDoctors)
    .catch(() => {});
}, []);

  // Auto-calc age
  useEffect(() => {
    if (!form.dob) return;
    const birth = new Date(form.dob);
    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
    setForm((f) => ({ ...f, age: age > 0 ? age : "" }));
  }, [form.dob]);

const set = (key) => (e) => {
  const value = e.target.value;
  setForm({ ...form, [key]: value });

  if (errors[key]) {
    const updatedErrors = { ...errors };
    delete updatedErrors[key]; // clear the error for this field
    setErrors(updatedErrors);
  }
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
  // if (!form.department) e.department = "Select department";
  if (!form.appointmentDate) e.appointmentDate = "Select appointment date";

  // ⭐ NEW: Time Slot required only when date is NOT today
  const today = todayISO();
  if (form.appointmentDate && form.appointmentDate !== today) {
    if (!form.slot) {
      e.slot = "Select time slot";
    }
  }

  return e;
};

  const handleTagKeyDown = (e) => {
    if ((e.key === "Enter" || e.key === "Tab") && tagInput.trim()) {
      e.preventDefault();
      const newTag = tagInput.trim();
      if (!tags.includes(newTag)) {
        const updated = [...tags, newTag];
        setTags(updated);
        setForm((f) => ({ ...f, reason: updated })); // ⭐ important
      }
      setTagInput("");
    }
  };

  const removeTag = (tagToRemove) => {
    const updated = tags.filter((t) => t !== tagToRemove);
    setTags(updated);
    setForm((f) => ({ ...f, reason: updated })); // ⭐ keep form synced
  };
  // Real-time & blur validation
  const handleBlur = (field) => {
    const e = { ...errors };

    if (field === "mobile") {
      if (!form.mobile.trim()) e.mobile = "Mobile number is required";
      else if (!/^\d{10}$/.test(form.mobile))
        e.mobile = "Enter a valid 10-digit mobile number";
      else delete e.mobile;
    }

    if (field === "email") {
      if (!form.email.trim()) e.email = "Email is required";
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
        e.email = "Enter a valid email address";
      else delete e.email;
    }

    setErrors(e);
  };

  // Restrict mobile input to 10 digits
const handleMobileChange = (e) => {
  const value = e.target.value.replace(/\D/g, ""); // only digits
  const eObj = { ...errors };

  if (value.length > 10) {
    eObj.mobile = "Mobile number cannot exceed 10 digits";
    setErrors(eObj);
    return;
  } else if (value.length < 10 && eObj.mobile === "Mobile number cannot exceed 10 digits") {
    delete eObj.mobile;
  }

  delete eObj.mobile; // remove if user is typing correctly
  setErrors(eObj);
  setForm({ ...form, mobile: value });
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


// Add this function near the other helpers 
const handleAppointmentDateChange = async (date) => {
  // reset
  setForm((f) => ({ ...f, appointmentDate: date, slot: "" }));
  setSlotError("");
  setSlots([]);

  if (!date) return;

  const today = todayISO();

  // If doctor not selected yet — no further checks
  if (!form.doctorMongoId) return;


  // For FUTURE dates: load slots via backend endpoint
  if (date !== today) {
    try {
      const res = await fetch(`${API}/api/doctors/${form.doctorMongoId}/slots?date=${date}`);
      const data = await res.json();

      if (!data.available) {
        setSlots([]);
        setSlotError(data.message || "No slots available");
      } else {
        setSlots(data.slots || []);
        setSlotError("");
      }
    } catch (err) {
      console.error("Failed to load slots:", err);
      setSlots([]);
      setSlotError("Failed to load slots");
    }
    return;
  }

  // ---- TODAY LOGIC ----
  // fetch full doctor record to inspect workingTimings for the day
  try {
    const res = await fetch(`${API}/api/doctors/${form.doctorMongoId}`);
    if (!res.ok) {
      setSlotError("Failed to fetch doctor schedule");
      return;
    }
    const doctorFull = await res.json();

    const dayName = new Date(date).toLocaleDateString("en-US", { weekday: "long" });
    const timing = (doctorFull.workingTimings || []).find((t) => t.day === dayName);

    // If doctor OFF or no slots at all
    if (!timing || timing.status === "Off" || !timing.slots?.length) {
      setSlotError("Doctor is Off today. You cannot book appointment today.");
      return;
    }

    // Convert "HH:MM" -> minutes since midnight
    const toMins = (t) => {
      const [hh, mm] = (t || "").split(":").map(Number);
      return hh * 60 + mm;
    };

    // now in IST local time
    const now = new Date();
    // adjust to IST by using locale values (your app runs client-side in India but this method is robust)
    // compute current time in local (browser) — assuming server slots are in local "HH:MM".
    const nowMins = now.getHours() * 60 + now.getMinutes();

    // upcoming slots (slot.to > now)
    const upcoming = timing.slots.filter((s) => toMins(s.to) > nowMins);

    if (!upcoming.length) {
      setSlotError("Doctor's today's slots are over.");
      return;
    }

    // auto-select first upcoming slot
    const next = upcoming[0];
// Convert to IST
const fromIST = toIST(next.from);
const toISTTime = toIST(next.to);

// save slot in IST format
const auto = `${fromIST}-${toISTTime}`;
setForm((f) => ({ ...f, slot: auto }));

// show IST formatted message
setSlotError(`An appointment can be booked at ${fromIST} – ${toISTTime}.`);

  } catch (err) {
    console.error("Error fetching doctor for today logic:", err);
    setSlotError("Failed to determine doctor availability");
  }
};


  const handleSubmit = async (e) => {
    e.preventDefault();
    const eObj = validate();
    setErrors(eObj);
    if (Object.keys(eObj).length) return;

    try {
      setSaving(true);


const payload = {
  ...form,
  status: form.status || "Active", 
  patientType: form.patientType, // ✅ ensure correct type is sent
  doctorId: form.doctorId || null,
  slot: form.slot || "",
  doctorPhoto: form.doctorPhoto || "", // include doctor photo
    reason: tags,    // ⭐⭐ ADD THIS LINE
};

const res = await fetch(`${API}/api/patients`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(payload),
});
      if (!res.ok) throw new Error((await res.json()).message || "Failed");
      await res.json();
try {
  await fetch(`${API}/api/appointments`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      patient: {
        patientId: nextId,
        patientName: form.patientName,
        age: form.age,
        gender: form.gender,
        bloodGroup:  form.bloodGroup,
        mobile: form.mobile,
        patientType: form.patientType,
      },

      doctor: {
        doctorId: form.doctorId,          // doctorId must be string
        doctorName: form.doctorName,
        department: form.department,
      },

      appointmentDate: new Date(form.appointmentDate),   // FIXED
      timeSlot: form.slot || "",                         // FIXED NAME

      reason: tags,       // FIXED (you were sending [])
      notes: "",
      status: "Register",
    }),
  });
} catch (err) {
  console.warn("Appointment auto-create failed:", err);
}

// ⭐ THEN CONTINUE AS NORMAL
nav("/patients");
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  // Close dropdowns when clicking outside
useEffect(() => {
  const handleClickOutside = (e) => {
    if (!e.target.closest(".relative")) setOpenSelect(null);
  };
  document.addEventListener("mousedown", handleClickOutside);
  return () => document.removeEventListener("mousedown", handleClickOutside);
}, []);


  const renderSelect = (label, field, options, required = false) => (
    <div className="relative">
      <label className="block text-sm mb-1 font-medium text-gray-700">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <div
        className="relative"
        onClick={() => setOpenSelect(openSelect === field ? null : field)}
      >
        <div className="w-full border border-[#d6e4ff] rounded-sm px-3 py-2 bg-white flex justify-between items-center cursor-pointer">
          <span className="text-gray-700">
            {form[field] || "Select"}
          </span>
          {openSelect === field ? (
            <IoChevronUp className="text-gray-600" />
          ) : (
            <IoChevronDown className="text-gray-600" />
          )}
        </div>
        {openSelect === field && (
          <div className="absolute w-full mt-1 bg-white border border-[#d6e4ff] rounded-sm shadow-md z-10">
            {["Select", ...options].map((opt) => (
              <div
                key={opt}
                className={`px-3 py-2 hover:bg-[#3985f8] cursor-pointer ${
                  opt === form[field] ? "font-semibold text-blue-600" : ""
                }`}
onClick={() => {
  setForm({ ...form, [field]: opt === "Select" ? "" : opt });
  setOpenSelect(null);

  if (errors[field]) {
    const updatedErrors = { ...errors };
    delete updatedErrors[field];
    setErrors(updatedErrors); // remove error when new selection happens
  }
}}
              >
                {opt}
              </div>
            ))}
          </div>
        )}
      </div>
      {errors[field] && (
        <p className="text-xs text-red-500 mt-1">{errors[field]}</p>
      )}
    </div>
  );

  return (
    <div className="bg-[#f7f8fa] min-h-screen px-8 py-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-2">
        <h1 className="text-2xl font-semibold text-gray-800">Patients</h1>
        <Link
          to="/patients"
          className="flex items-center text-sm text-blue-600 hover:underline"
        >
          <HiArrowLeft className="mr-1" />
          Back to Patients
        </Link>
      </div>

      <div className="text-sm text-gray-500 mb-6">
        Home &nbsp;»&nbsp; <span className="text-gray-700">Add Patient</span>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Basic Information */}
        <div className="border border-[#d6e4ff] bg-white">
          <div className="bg-[#f0f6ff] border-b border-[#d6e4ff] px-6 py-3">
            <h2 className="font-semibold text-gray-800">Basic Information</h2>
          </div>

          <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-5">
<div className="relative">
<div className="flex gap-1.5">
  <label className="block text-sm font-medium text-gray-700">
    Patient ID
  </label>

  <span
    className={`text-[11px] px-2 py-[1px] rounded font-medium ${
      (form.status || "Active") === "Active"
        ? "bg-green-100 text-green-700"
        : "bg-red-100 text-red-700"
    }`}
  >
    {form.status || "Active"}
  </span>
</div>


  <div className="flex items-center gap-2">
    <input
      type="text"
      value={`#${nextId}`}
      readOnly
      className="w-full border border-[#d6e4ff] rounded-sm px-3 py-2 bg-gray-100 text-gray-700"
    />


  </div>
</div>


            <div>
              <label className="block text-sm mb-1 font-medium text-gray-700">
                Patient Name <span className="text-red-500">*</span>
              </label>
              <input
                value={form.patientName}
                onChange={set("patientName")}
                className="w-full border border-[#d6e4ff] rounded-sm px-3 py-2 focus:ring-1 focus:ring-blue-400 outline-none"
              />
              {errors.patientName && (
                <p className="text-xs text-red-500 mt-1">{errors.patientName}</p>
              )}
            </div>

            {renderSelect("Gender", "gender", ["Male", "Female"], true)}
            <div>
              <label className="block text-sm mb-1 font-medium text-gray-700">
                Date of Birth <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                value={form.dob}
                onChange={set("dob")}
                className="w-full border border-[#d6e4ff] rounded-sm px-3 py-2"
              />
              {errors.dob && (
                <p className="text-xs text-red-500 mt-1">{errors.dob}</p>
              )}
            </div>
            <div>
              <label className="block text-sm mb-1 font-medium text-gray-700">
                Age
              </label>
              <input
                type="text"
                value={form.age}
                readOnly
                className="w-full border border-[#d6e4ff] rounded-sm px-3 py-2 bg-gray-100"
              />
            </div>
            {renderSelect("Blood Group", "bloodGroup", ["O+", "O-", "A+", "A-", "B+", "B-"], true)}
            {renderSelect("Marital Status", "maritalStatus", ["Married", "Unmarried"], true)}
            {renderSelect("Patient Type", "patientType", ["Out Patient", "In Patient"], true)}
          </div>
        </div>

        {/* Contact Info */}
        <div className="border border-[#d6e4ff] bg-white">
          <div className="bg-[#f0f6ff] border-b border-[#d6e4ff] px-6 py-3">
            <h2 className="font-semibold text-gray-800">Contact Information</h2>
          </div>

          <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-5">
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
              {errors.mobile && (
                <p className="text-xs text-red-500 mt-1">{errors.mobile}</p>
              )}
            </div>

            <div>
              <label className="block text-sm mb-1 font-medium text-gray-700">
                Email <span className="text-red-500">*</span>
              </label>
              <input
                value={form.email}
                onChange={set("email")}
                onBlur={() => handleBlur("email")}
                className="w-full border border-[#d6e4ff] rounded-sm px-3 py-2"
              />
              {errors.email && (
                <p className="text-xs text-red-500 mt-1">{errors.email}</p>
              )}
            </div>

            <div className="md:col-span-3">
              <label className="block text-sm mb-1 font-medium text-gray-700">
                Address <span className="text-red-500">*</span>
              </label>
              <textarea
                value={form.address}
                onChange={set("address")}
                rows={4}
                className="w-full border border-[#d6e4ff] rounded-sm px-3 py-2"
              />
              {errors.address && (
                <p className="text-xs text-red-500 mt-1">{errors.address}</p>
              )}
            </div>
          </div>
        </div>

{/* ===== Assign Doctor ===== */}
<div className="border border-[#d6e4ff] bg-white">
  <div className="bg-[#f0f6ff] border-b border-[#d6e4ff] px-6 py-3">
    <h2 className="font-semibold text-gray-800">Assign Doctor</h2>
  </div>

  {/* --- MAIN GRID --- */}
  <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-5">

    {/* ========== Doctor Name ========== */}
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

          if (errors.doctorName) {
            const updated = { ...errors };
            delete updated.doctorName;
            setErrors(updated);
          }

          if (form.department || text.trim()) setOpenSelect("doctor");
          else setOpenSelect(null);
        }}
        className="w-full border border-[#d6e4ff] rounded-sm px-3 py-2"
        placeholder="Type doctor name..."
      />

      {/* Dropdown */}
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
                    ? d.department.length === 1 ? d.department[0] : ""
                    : d.department;

                  // setForm({
                  //   ...form,
                  //   doctorId: d._id,
                  //   doctorName: d.doctorName,
                  //   doctorPhoto: d.profileImage || "",
                  //   department: dept,
                  //   appointmentDate: "",
                  //   slot: "",
                  // });
setForm({
  ...form,
  doctorId: d.doctorId,        // DR0001
  doctorMongoId: d._id,        // required ONLY for slot fetching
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

          {/* No doctors */}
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

    {/* ========== Department ========== */}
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

          setErrors((prev) => {
            const updated = { ...prev };
            delete updated.department;
            return updated;
          });

          if (dept) setOpenSelect("doctor");
          else setOpenSelect(null);
        }}
        className="w-full border border-[#d6e4ff] rounded-sm px-3 py-2"
      >
        <option value="">Select</option>


{form.doctorMongoId
  ? (() => {
      const doc = doctors.find((d) => d._id === form.doctorMongoId);
      const deptList = Array.isArray(doc?.department)
        ? doc.department
        : doc?.department
        ? [doc.department]
        : [];

      return deptList.map((dept) => (
        <option key={dept} value={dept}>{dept}</option>
      ));
    })()
  : [...new Set(doctors.map((d) =>
      Array.isArray(d.department) ? d.department : [d.department]
    ).flat())]
      .filter(Boolean)
      .map((dept) => (
        <option key={dept} value={dept}>{dept}</option>
      ))
}

      </select>

      {errors.department && (
        <p className="text-xs text-red-500 mt-1">{errors.department}</p>
      )}
    </div>

    {/* ========== Appointment Date ========== */}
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
  // clear old validation error (if any)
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

    {/* ========== Time Slot ========== */}
    {slots.length > 0 && (
      <div>
        <label className="block text-sm mb-1 font-medium text-gray-700">Time Slot</label>

        <select
          value={form.slot || ""}
          onChange={(e) => {
            setForm({ ...form, slot: e.target.value });

            if (errors.slot) {
              const updated = { ...errors };
              delete updated.slot;
              setErrors(updated);
            }
          }}
          className="w-full border border-[#d6e4ff] rounded-sm px-3 py-2"
        >
          <option value="">Select</option>
          {slots.map((s, index) => (
            <option key={index} value={`${s.from}-${s.to}`}>
              {s.from} - {s.to}
            </option>
          ))}
        </select>

        {errors.slot && <p className="text-xs text-red-500 mt-1">{errors.slot}</p>}
      </div>
    )}
  </div>

  {/* 🔵🔵🔵 REASON SECTION (INSIDE CARD) 🔵🔵🔵 */}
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



        {/* Buttons */}
        <div className="flex justify-end gap-3">
          <Link
            to="/patients"
            className="px-4 py-2 rounded-sm border border-[#d6e4ff] hover:bg-gray-50"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={saving}
            className="px-4 py-2 rounded-sm bg-blue-600 text-white hover:bg-blue-700"
          >
            {saving ? "Saving..." : "Save & Confirm"}
          </button>
        </div>
      </form>
    </div>
  );
}




















