// D:\WebX-Clinic-Management\frontend\src\pages\Appointments\AddAppointment.jsx
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const API = import.meta.env.VITE_API_URL;

export default function AddAppointment() {
  const nav = useNavigate();

  const [form, setForm] = useState({
    patient: {
      patientId: "",
      patientName: "",
      patientType: "",
      mobile: "",
      age: "",
      bloodGroup: "",
    },
    doctor: {
      doctorId: "",
      doctorName: "",
      department: "",
    },
    appointmentDate: "",
    timeSlot: "",
    reason: [],
    notes: "",
    status: "Register",
  });

  const [openSelect, setOpenSelect] = useState(null);
  const [errors, setErrors] = useState({});

  const [patientOptions, setPatientOptions] = useState([]);
  const [doctorOptions, setDoctorOptions] = useState([]);

  const [slots, setSlots] = useState([]);
  const [slotError, setSlotError] = useState("");

  const [tags, setTags] = useState([]);
  const [tagInput, setTagInput] = useState("");

  // Token preview for selected appointmentDate
  const [tokenPreview, setTokenPreview] = useState("");

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (!e.target.closest(".relative")) setOpenSelect(null);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
  fetch(`${API}/api/patients`)
    .then((r) => r.json())
    .then((data) => {
      const activePatients = data.filter((p) => p.status === "Active");
      setPatientOptions(activePatients);
    });
  fetch(`${API}/api/doctors`)
    .then((r) => r.json())
    .then((data) => {
      const activeDoctors = data.filter((d) => d.status === "Active");
      setDoctorOptions(activeDoctors);
    });
  }, []);

  useEffect(() => {
    const close = (e) => {
      if (!e.target.closest(".autocomplete-box")) setOpenSelect(null);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

const validate = () => {
  const e = {};

  if (!form.patient.patientName) e.patient = "Select patient";
  if (!form.doctor.doctorName) e.doctor = "Select doctor";
  if (!form.appointmentDate) e.appointmentDate = "Required";

  // Today in IST
  const today = new Date().toLocaleDateString("en-CA", {
    timeZone: "Asia/Kolkata",
  });

  // Require timeSlot only for FUTURE dates
  if (form.appointmentDate !== today && !form.timeSlot) {
    e.timeSlot = "Required";
  }

  return e;
};


  const filter = (list, key, text) => {
    const v = text.toLowerCase().trim();
    return list.filter((o) => (o[key] || "").toLowerCase().includes(v)).slice(0, 10);
  };

const autofillPatient = (p) => {
  setForm({
    ...form,
    patient: {
      patientId: p.patientId,
      patientName: p.patientName,
      mobile: p.mobile,
      age: p.age || "",
      gender: p.gender || "",
      bloodGroup: p.bloodGroup || "",
      patientType: p.patientType || "",
    },
  });
  setOpenSelect(null);
};


  const autofillDoctor = (d) => {
    setForm({
      ...form,
      doctor: {
        _id: d._id,
        doctorId: d.doctorId,
        doctorName: d.doctorName,
        department: Array.isArray(d.department) ? (d.department.length === 1 ? d.department[0] : "") : d.department,
      },
    });
    setOpenSelect(null);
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

const toIST = (timeStr) => {
  const [h, m] = timeStr.split(":").map(Number);

  // Assume slot times are stored in local time (24h)
  const date = new Date();
  date.setHours(h, m, 0, 0);

  // Convert to IST
  const ist = new Intl.DateTimeFormat("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZone: "Asia/Kolkata",
  }).format(date);

  return ist;
};


function normalizeSlot(slotStr) {
  if (!slotStr) return "";
  const [fromRaw, toRaw] = slotStr.split("-");
  return `${convertTo24(fromRaw.trim())}-${convertTo24(toRaw.trim())}`;
}

function convertTo24(time) {
  const d = new Date(`2000-01-01 ${time}`);
  const hh = d.getHours().toString().padStart(2, "0");
  const mm = d.getMinutes().toString().padStart(2, "0");
  return `${hh}:${mm}`;
}


  // When appointmentDate changes: fetch slots (if doctor selected) and fetch token preview
const handleDateChange = async (selected) => {
  setForm({ ...form, appointmentDate: selected, timeSlot: "" });
  setSlotError("");
  setSlots([]);
  setTokenPreview("");

  if (!selected) return;

  // Token preview
  try {
    const resCount = await fetch(`${API}/api/appointments/count?date=${selected}`);
    if (resCount.ok) {
      const { count } = await resCount.json();
      const pad4 = (n) => n.toString().padStart(4, "0");
      setTokenPreview(`TK${pad4(count + 1)}`);
    }
  } catch {}

  const today = new Date().toLocaleDateString("en-CA", {
    timeZone: "Asia/Kolkata",
  });

  // Doctor not selected yet
  if (!form.doctor._id) return;

  // FETCH appointments for same patient same doc same date
  const existing = await checkExistingBooking(
    form.patient.patientId,
    form.doctor.doctorId,
    selected
  );

  // Fetch doctor timings
  const res = await fetch(`${API}/api/doctors/${form.doctor._id}`);
  const doctorFull = await res.json();

  const dayName = new Date(selected).toLocaleDateString("en-US", {
    weekday: "long",
  });

  const timing = doctorFull.workingTimings.find((t) => t.day === dayName);

  if (!timing || timing.status === "Off" || !timing.slots?.length) {
    if (selected === today) {
      setSlotError("Doctor is Off today. You cannot book appointment today.");
    }
    return;
  }

  // ---------- TODAY LOGIC ----------
  if (selected === today) {
    const now = new Date();
    const nowMins = now.getHours() * 60 + now.getMinutes();

    const toMins = (t) => {
      const [h, m] = t.split(":").map(Number);
      return h * 60 + m;
    };

    const upcoming = timing.slots.filter((s) => toMins(s.to) > nowMins);

    if (upcoming.length === 0) {
      setSlotError("Doctor's today's slots are over.");
      return;
    }

    // If patient ALREADY booked any slot today → auto-select next slot
    if (existing.length > 0) {
      const usedSlot = existing[0].timeSlot;

      // Find index of used slot
      const normalizedUsed = normalizeSlot(usedSlot);

      const index = upcoming.findIndex(
        (s) => `${s.from}-${s.to}` === normalizedUsed
      );


      // Use next slot if available
      if (index !== -1 && upcoming[index + 1]) {
        const next = upcoming[index + 1];
        const auto = `${toIST(next.from)}-${toIST(next.to)}`;

        setForm((f) => ({ ...f, timeSlot: auto }));
        setSlotError(`You already booked ${usedSlot}. Auto-selected ${auto}`);
        return;
      }

      // No more slots
      setSlotError("You already booked today's available slot. No more slots left.");
      return;
    }

    // Patient has NOT booked → assign FIRST upcoming slot
    const next = upcoming[0];
    const auto = `${toIST(next.from)}-${toIST(next.to)}`;

    setForm((f) => ({ ...f, timeSlot: auto }));
    setSlotError(`An appointment can be booked at ${auto}.`);
    return;
  }

  // ---------- FUTURE LOGIC ----------
  try {
    const res = await fetch(
      `${API}/api/doctors/${form.doctor._id}/slots?date=${selected}`
    );
    const data = await res.json();

    if (!data.available) {
      setSlotError(data.message || "No slots available for this date");
    } else {
      setSlots(data.slots);
      setSlotError("");
    }
  } catch {
    setSlotError("Failed to load slots");
  }
};

async function checkExistingBooking(patientId, doctorId, date) {
  const res = await fetch(`${API}/api/appointments?date=${date}`);
  const list = await res.json();

  return list.filter(a =>
    a.patient?.patientId === patientId &&
    a.doctor?.doctorId === doctorId
  );
}


  const handleSubmit = async (e) => {
    e.preventDefault();
    const eObj = validate();
    setErrors(eObj);
    if (Object.keys(eObj).length) return;

    const payload = { ...form };

    // Ensure reason is an array (we already sync it) and appointmentDate is sent as YYYY-MM-DD
    // Server will generate tokenNo and appointmentId
    const res = await fetch(`${API}/api/appointments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => null);
      return alert("Failed to create appointment" + (err?.message ? `: ${err.message}` : ""));
    }

    nav("/appointments");
  };

  return (
    <div className="bg-[#f7f8fa] min-h-screen px-8 py-6">
      <h1 className="text-2xl font-semibold mb-4">New Appointment</h1>

      <form onSubmit={handleSubmit} className="bg-white border border-[#d6e4ff] p-6 rounded-sm space-y-6">

        {/* ---------------- PATIENT SECTION ---------------- */}
        <h2 className="font-semibold text-lg text-gray-800">Patient Information</h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Patient ID */}
          <div className="autocomplete-box relative">
            <label className="text-sm mb-1 block font-medium">Patient ID *</label>
            <input
              type="text"
              value={form.patient.patientId}
              onChange={(e) => {
                setForm({ ...form, patient: { ...form.patient, patientId: e.target.value } });
                setOpenSelect("pId");
              }}
              onFocus={() => setOpenSelect("pId")}
              className="w-full border border-[#d6e4ff] px-3 py-2 rounded-sm"
              placeholder="Search by ID"
            />

            {openSelect === "pId" && form.patient.patientId && (
              <ul className="absolute w-full bg-white border border-[#d6e4ff] rounded-sm max-h-52 overflow-y-auto z-20">
                {filter(patientOptions, "patientId", form.patient.patientId).map((p) => (
                  <li
                    key={p._id}
                    className="px-3 py-2 hover:bg-[#f0f6ff] cursor-pointer"
                    onClick={() => autofillPatient(p)}
                  >
                    {p.patientId} — {p.patientName}
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Patient Name */}
          <div className="autocomplete-box relative">
            <label className="text-sm mb-1 block font-medium">Patient Name *</label>
            <input
              type="text"
              value={form.patient.patientName}
              onChange={(e) => {
                setForm({ ...form, patient: { ...form.patient, patientName: e.target.value } });
                setOpenSelect("pName");
              }}
              onFocus={() => setOpenSelect("pName")}
              className="w-full border border-[#d6e4ff] px-3 py-2 rounded-sm"
              placeholder="Search patient by name"
            />

            {openSelect === "pName" && form.patient.patientName && (
              <ul className="absolute w-full bg-white border border-[#d6e4ff] rounded-sm max-h-52 overflow-y-auto z-20">
                {filter(patientOptions, "patientName", form.patient.patientName).map((p) => (
                  <li
                    key={p._id}
                    className="px-3 py-2 hover:bg-[#f0f6ff] cursor-pointer"
                    onClick={() => autofillPatient(p)}
                  >
                    {p.patientName} — {p.patientId}
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Mobile */}
          <div className="autocomplete-box relative">
            <label className="text-sm mb-1 block font-medium">Mobile *</label>
            <input
              type="text"
              value={form.patient.mobile}
              onChange={(e) => {
                const num = e.target.value.replace(/\D/g, "");
                setForm({ ...form, patient: { ...form.patient, mobile: num } });
                setOpenSelect("pMobile");
              }}
              onFocus={() => setOpenSelect("pMobile")}
              className="w-full border border-[#d6e4ff] px-3 py-2 rounded-sm"
              placeholder="Search by mobile"
            />

            {openSelect === "pMobile" && form.patient.mobile && (
              <ul className="absolute w-full bg-white border border-[#d6e4ff] rounded-sm max-h-52 overflow-y-auto z-20">
                {filter(patientOptions, "mobile", form.patient.mobile).map((p) => (
                  <li
                    key={p._id}
                    className="px-3 py-2 hover:bg-[#f0f6ff] cursor-pointer"
                    onClick={() => autofillPatient(p)}
                  >
                    {p.mobile} — {p.patientName}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* ---------------- DOCTOR SECTION ---------------- */}
        <h2 className="font-semibold text-lg text-gray-800 mt-6">Doctor Information</h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* DOCTOR ID (AUTOCOMPLETE) */}
          <div className="relative autocomplete-box">
            <label className="block text-sm mb-1 font-medium text-gray-700">
              Doctor ID <span className="text-red-500">*</span>
            </label>

<input
  type="text"
  value={form.doctor.doctorId}
  onChange={(e) => {
    const text = e.target.value;

    setForm({
      ...form,
      doctor: {
        doctorId: text,
        doctorName: "",
        department: "",
      },
      appointmentDate: "",
      timeSlot: "",
    });

    // open dropdown only when user types
    if (text.trim()) setOpenSelect("doctorId");
    else setOpenSelect(null);

    setSlots([]);
    setSlotError("");
  }}
  className="w-full border border-[#d6e4ff] rounded-sm px-3 py-2"
  placeholder="Type doctor ID..."
/>

            {/* Autocomplete Dropdown */}
            {openSelect === "doctorId" && form.doctor.doctorId && (
              <div className="absolute w-full mt-1 bg-white border border-[#d6e4ff] rounded-sm shadow-md z-20 max-h-52 overflow-y-auto">

                {doctorOptions
                  .filter((d) =>
                    d.doctorId?.toLowerCase().includes(
                      form.doctor.doctorId.toLowerCase()
                    )
                  )
                  .map((d) => (
                    <div
                      key={d._id}
                      className="px-3 py-2 hover:bg-[#f0f6ff] cursor-pointer"
                      onClick={() => {
                        let dept = "";
                        if (Array.isArray(d.department)) {
                          dept = d.department.length === 1 ? d.department[0] : "";
                        } else {
                          dept = d.department || "";
                        }

                        setForm({
                          ...form,
                          doctor: {
                            _id: d._id,
                            doctorId: d.doctorId,
                            doctorName: d.doctorName,
                            department: dept,
                          },
                          appointmentDate: "",
                          timeSlot: "",
                        });

                        setSlots([]);
                        setSlotError("");
                        setOpenSelect(null);
                      }}
                    >
                      <div className="font-medium">{d.doctorId}</div>
                      <div className="text-xs text-gray-500">{d.doctorName}</div>
                      <div className="text-[10px] text-gray-400">
                        {Array.isArray(d.department)
                          ? d.department.join(", ")
                          : d.department}
                      </div>
                    </div>
                  ))}

                {/* No results */}
                {doctorOptions.filter((d) =>
                  d.doctorId
                    ?.toLowerCase()
                    .includes(form.doctor.doctorId.toLowerCase())
                ).length === 0 && (
                  <div className="px-3 py-2 text-gray-500 text-sm">
                    No doctor found
                  </div>
                )}
              </div>
            )}

          </div>

          {/* DOCTOR NAME (AUTOCOMPLETE) */}
          <div className="relative autocomplete-box">
            <label className="block text-sm mb-1 font-medium text-gray-700">
              Doctor Name <span className="text-red-500">*</span>
            </label>

<input
  type="text"
  value={form.doctor.doctorName}
  onChange={(e) => {
    const text = e.target.value;

    setForm({
      ...form,
      doctor: {
        doctorName: text,
        doctorId: "",
        department: "",
      },
      appointmentDate: "",
      timeSlot: "",
    });

    // open dropdown ONLY when typed something
    if (text.trim()) setOpenSelect("doctor");
    else setOpenSelect(null);
  }}
  className="w-full border border-[#d6e4ff] rounded-sm px-3 py-2"
  placeholder="Type doctor name..."
/>


            {/* Autocomplete */}
            {openSelect === "doctor" && (
              <div className="absolute w-full mt-1 bg-white border border-[#d6e4ff] rounded-sm shadow-md z-20 max-h-52 overflow-y-auto">

                {doctorOptions
                  // 1️⃣ Filter by department (if selected)
                  .filter((d) =>
                    !form.doctor.department ||
                    (Array.isArray(d.department)
                      ? d.department.includes(form.doctor.department)
                      : d.department === form.doctor.department)
                  )
                  // 2️⃣ Filter by name typed
                  .filter((d) =>
                    d.doctorName
                      .toLowerCase()
                      .includes(form.doctor.doctorName.toLowerCase())
                  )
                  .map((d) => (
                    <div
                      key={d._id}
                      className="px-3 py-2 hover:bg-[#f0f6ff] cursor-pointer"
                      onClick={() => {
                        // Normalize department
                        let dept = "";
                        if (Array.isArray(d.department)) {
                          dept = d.department.length === 1 ? d.department[0] : "";
                        } else {
                          dept = d.department || "";
                        }

                        setForm({
                          ...form,
                          doctor: {
                            _id: d._id,
                            doctorId: d.doctorId,
                            doctorName: d.doctorName,
                            department: dept,
                          },
                          appointmentDate: "",
                          timeSlot: "",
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

                {/* No results */}
                {doctorOptions
                  .filter((d) =>
                    d.doctorName
                      .toLowerCase()
                      .includes(form.doctor.doctorName.toLowerCase())
                  ).length === 0 && (
                  <div className="px-3 py-2 text-gray-500 text-sm">
                    No doctors found
                  </div>
                )}
              </div>
            )}

            {errors.doctorName && (
              <p className="text-xs text-red-500 mt-1">{errors.doctorName}</p>
            )}
          </div>

          {/* Department */}
          <div>
            <label className="block text-sm mb-1 font-medium text-gray-700">
              Department <span className="text-red-500">*</span>
            </label>

            <select
              value={form.doctor.department || ""}
              onChange={(e) =>
                setForm({
                  ...form,
                  doctor: { ...form.doctor, department: e.target.value },
                })
              }
              className="w-full border border-[#d6e4ff] rounded-sm px-3 py-2"
            >
              <option value="">Select</option>

              {/* If doctor selected → show only that doctor's departments */}
              {form.doctor.doctorId
                ? (
                    Array.isArray(
                      doctorOptions.find((d) => d.doctorId === form.doctor.doctorId)
                        ?.department
                    )
                      ? doctorOptions.find((d) => d.doctorId === form.doctor.doctorId)
                          ?.department
                      : [
                          doctorOptions.find((d) => d.doctorId === form.doctor.doctorId)
                            ?.department,
                        ]
                  )
                    .filter(Boolean) // remove null/undefined
                    .map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))
                : // Otherwise show all departments safely
                  [
                    ...new Set(
                      doctorOptions
                        .flatMap((d) =>
                          Array.isArray(d.department)
                            ? d.department
                            : [d.department]
                        )
                        .filter(Boolean)
                    ),
                  ].map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
            </select>

            {errors.department && (
              <p className="text-xs text-red-500 mt-1">{errors.department}</p>
            )}
          </div>
        </div>

        {/* ---------------- APPOINTMENT DETAILS ---------------- */}
        <h2 className="font-semibold text-lg text-gray-800 mt-6">Appointment Details</h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm mb-1 font-medium text-gray-700">
              Appointment Date <span className="text-red-500">*</span>
            </label>

            <input
              type="date"
              value={form.appointmentDate}
              onChange={async (e) => {
                const selected = e.target.value;
                await handleDateChange(selected);
              }}
              className="w-full border border-[#d6e4ff] rounded-sm px-3 py-2"
            />

            {errors.appointmentDate && (
              <p className="text-xs text-red-500 mt-1">{errors.appointmentDate}</p>
            )}

            {slotError && (
              <p className="text-xs text-red-500 mt-1">{slotError}</p>
            )}

            {/* Token preview */}
            {tokenPreview && (
              <p className="text-xs text-gray-600 mt-2">
                Token Num: <span className="font-medium">{tokenPreview}</span>
              </p>
            )}
          </div>

          {/* Time Slot (only show when slots exist) */}
          {slots.length > 0 && (
            <div>
              <label className="block text-sm mb-1 font-medium text-gray-700">
                Time Slot
              </label>
              <select
                value={form.timeSlot}
onChange={async (e) => {
  const selectedSlot = e.target.value;

  const existing = await checkExistingBooking(
    form.patient.patientId,
    form.doctor.doctorId,
    form.appointmentDate
  );

  if (existing.length > 0 && existing[0].timeSlot === selectedSlot) {
    setSlotError("You already booked this doctor for this slot.");
    return;
  }

  setSlotError("");
  setForm({ ...form, timeSlot: selectedSlot });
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
            </div>
          )}
        </div>

        {/* REASON TAG INPUT */}
        <div>
          <label className="text-sm mb-1 block font-medium">Reason</label>

          {/* Tags Display */}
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

          {/* Input Box */}
          <input
            type="text"
            placeholder="Type & press Enter"
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={handleTagKeyDown}
            className="mt-3 border border-[#d6e4ff] rounded-sm block w-full px-3 py-2"
          />
        </div>

        {/* ---------------- BUTTONS ---------------- */}
        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={() => nav("/appointments")}
            className="px-4 py-2 border border-[#d6e4ff] rounded-sm hover:bg-gray-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            className="px-4 py-2 bg-blue-600 text-white rounded-sm"
          >
            Add Appointment
          </button>
        </div>
      </form>
    </div>
  );
}



















