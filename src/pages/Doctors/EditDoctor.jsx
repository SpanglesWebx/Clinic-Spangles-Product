// D:\WebX-Clinic-Management\frontend\src\pages\Doctors\EditDoctor.jsx
import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { HiArrowLeft } from "react-icons/hi";
import { IoChevronDown, IoChevronUp } from "react-icons/io5";
import { MdAddCircleOutline, MdDeleteOutline } from "react-icons/md";

const API = import.meta.env.VITE_API_URL;

const GENDERS = ["Male", "Female"];
const MARITAL_STATUS = ["Married", "Unmarried"];
const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const STATUSES = ["Working", "Off"];

export default function EditDoctor() {
  const { id } = useParams();
  const nav = useNavigate();

  // ====== State ======
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});
  const [openSelect, setOpenSelect] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [removeImage, setRemoveImage] = useState(false);
  const [departments, setDepartments] = useState([]);

  const [showConfirm, setShowConfirm] = useState(false);
const [pendingPayload, setPendingPayload] = useState(null);
const [originalStatus, setOriginalStatus] = useState(null);

  // ====== Helpers ======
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

  // ====== Lifecycle: fetch departments & doctor ======
  useEffect(() => {
    // fetch departments (same as AddDoctor)
    fetch(`${API}/api/doctor-departments`)
      .then((r) => r.json())
      .then((data) => {
        const activeDepts = data.filter((d) => d.status === "Active").map((d) => d.name);
        setDepartments(activeDepts);
      })
      .catch(() => setDepartments([]));
  }, []);

  useEffect(() => {
    // fetch doctor
    fetch(`${API}/api/doctors/${id}`)
      .then((r) => r.json())
      .then((d) => {
        // normalize workingTimings & experience dates like AddDoctor
        const normalizedWorkingTimings =
          d.workingTimings?.length
            ? d.workingTimings.map((day) => ({
                ...day,
                slots: day.slots?.length
                  ? day.slots
                  : day.from && day.to
                  ? [{ from: day.from, to: day.to }]
                  : [{ from: "09:00", to: "17:00" }],
              }))
            : DAYS.map((day) => ({
                day,
                status: day === "Saturday" || day === "Sunday" ? "Off" : "Working",
                slots:
                  day === "Saturday" || day === "Sunday"
                    ? []
                    : [{ from: "09:00", to: "17:00" }],
              }));

        const normalizedExperience = (d.experience || []).map((exp) => ({
          ...exp,
          fromYear: exp.fromYear ? exp.fromYear.split("T")[0] : "",
          toYear: exp.toYear ? exp.toYear.split("T")[0] : "",
        }));

        setForm({
          doctorId: d.doctorId,
          doctorName: d.doctorName || "",
          dob: d.dob ? d.dob.split("T")[0] : "",
          age: d.age || "",
          gender: d.gender || "",
          maritalStatus: d.maritalStatus || "",
          registrationNo: d.registrationNo || "",
          department: d.department || "",
          specialist: d.specialist || "",
          mobile: d.mobile || "",
          email: d.email || "",
          address: d.address || "",
          workingTimings: normalizedWorkingTimings,
          education: d.education?.length ? d.education : [{ institute: "", qualification: "", year: "" }],
          experience: normalizedExperience.length ? normalizedExperience : [{ hospital: "", years: "", fromYear: "", toYear: "" }],
          totalExperience: d.totalExperience || "",
          status: d.status || "Active",
          discretion: d.discretion || "",
        });setOriginalStatus(d.status);  // save original doctor status

        if (d.profileImage) setImagePreview(`${API}/${d.profileImage}`);
      })
      .catch((err) => {
        console.error("Failed to load doctor:", err);
        alert("Failed to load doctor data");
      });
  }, [id]);

  // ====== Auto calculate age when dob changes (like AddDoctor) ======
  useEffect(() => {
    if (!form?.dob) return;
    const birth = new Date(form.dob);
    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
    setForm((f) => ({ ...f, age: age > 0 ? age : "" }));
  }, [form?.dob]);

  // Close dropdowns on outside click (same as AddDoctor)
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (!e.target.closest(".relative")) setOpenSelect(null);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // ====== Generic setter for text inputs (same as AddDoctor) ======
  const set = (key) => (e) => {
    setErrors((prev) => {
      const copy = { ...prev };
      delete copy[key];
      return copy;
    });
    setForm({ ...form, [key]: e.target.value });
  };

  // ====== Mobile handler (same) ======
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

  // ====== Email handler (same) ======
  const handleEmailChange = (e) => {
    setForm({ ...form, email: e.target.value });
  };

  // ====== Blur validation (same) ======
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

  // ====== Image handler (same but also respects removeImage flag) ======
  const handleImageChange = (file) => {
    setImageFile(file || null);
    setRemoveImage(!file); // if setting null => removing image
    setImagePreview(file ? URL.createObjectURL(file) : "");
  };

  // ====== Education handlers (same) ======
  const setEdu = (i, key) => (e) => {
    const updated = form.education.map((r, idx) => (i === idx ? { ...r, [key]: e.target.value } : r));
    setForm({ ...form, education: updated });

    const errKey = `${key}_${i}`;
    if (errors[errKey]) {
      const updatedErrors = { ...errors };
      delete updatedErrors[errKey];
      setErrors(updatedErrors);
    }
  };
  const addEdu = () =>
    setForm({ ...form, education: [...form.education, { institute: "", qualification: "", year: "" }] });
  const delEdu = (i) => setForm({ ...form, education: form.education.filter((_, idx) => idx !== i) });

  // ====== Experience handlers (same plus recalc total) ======
  const setExp = (i, key) => (e) => {
    const updated = form.experience.map((r, idx) => (i === idx ? { ...r, [key]: e.target.value } : r));
    // If changing fromYear or toYear and both present, recalc years for that row
    if (key === "fromYear" || key === "toYear") {
      const row = updated[i];
      if (row.fromYear && row.toYear) {
        const from = new Date(row.fromYear);
        const to = new Date(row.toYear);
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
    }
    const totalExp = calculateTotalExperience(updated);
    setForm({ ...form, experience: updated, totalExperience: totalExp });

    const errKey = `${key}_${i}`;
    if (errors[errKey]) {
      const updatedErrors = { ...errors };
      delete updatedErrors[errKey];
      setErrors(updatedErrors);
    }
  };
  const addExp = () => setForm({ ...form, experience: [...form.experience, { hospital: "", years: "", fromYear: "", toYear: "" }] });
  const delExp = (i) => setForm({ ...form, experience: form.experience.filter((_, idx) => idx !== i) });

  // ====== Validation (mirrors AddDoctor validate) ======
  const validate = () => {
    const e = {};
    if (!form.doctorName) e.doctorName = "Doctor name is required";
    if (!form.dob) e.dob = "DOB is required";
    if (!form.gender) e.gender = "Select gender";
    // if (!form.maritalStatus) e.maritalStatus = "Select status";
    if (!form.registrationNo) e.registrationNo = "Registration number is required";
    if (!form.department) e.department = "Select department";
    if (!form.mobile.trim()) e.mobile = "Mobile number is required";
    else if (!/^\d{10}$/.test(form.mobile)) e.mobile = "Enter a valid 10-digit mobile number";
    if (!form.email.trim()) e.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = "Enter a valid email";
    // if (!form.address.trim()) e.address = "Address required";
    // if (form.status === "Inactive" && !form.discretion.trim()) {
    //   e.discretion = "Enter discretion reason";
    // }

    return e;
  };

  // ====== Dropdown render (shared) ======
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
                className={`px-3 py-2 hover:bg-[#f0f6ff] cursor-pointer ${opt === form[field] ? "font-semibold" : ""}`}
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

const submitDoctor = async (formData) => {
  try {
    setSaving(true);
    const res = await fetch(`${API}/api/doctors/${id}`, {
      method: "PUT",
      body: formData,
    });
    if (!res.ok) throw new Error("Failed to update doctor");
    await res.json();
    nav("/doctors");
  } catch (err) {
    alert(err.message);
  } finally {
    setSaving(false);
  }
};



  // ====== Submit (PUT) ======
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
        "specialist",
        "mobile",
        "email",
        "address",
        "status",
      ].forEach((k) => fd.append(k, form[k]));

      fd.append("workingTimings", JSON.stringify(form.workingTimings));
      fd.append("education", JSON.stringify(form.education));
      fd.append("experience", JSON.stringify(form.experience));
      fd.append("totalExperience", form.totalExperience || "");
      fd.append("discretion", form.discretion || "");
      if (imageFile) fd.append("profileImage", imageFile);
      if (removeImage) fd.append("removeImage", "true");

      const res = await fetch(`${API}/api/doctors/${id}`, {
        method: "PUT",
        body: fd,
      });

      // 🔥 STATUS CHANGE DETECTED → SHOW CONFIRM
      if (form.status !== originalStatus) {
        setPendingPayload(fd);
        setShowConfirm(true);
        return;
      }

      // No status change → normal submit
      submitDoctor(fd);

      if (!res.ok) throw new Error("Failed to update doctor");
      await res.json();
      nav("/doctors");
    } catch (err) {
      alert(err.message || "Update failed");
    } finally {
      setSaving(false);
    }
  };

  if (!form) return <div className="p-8 text-gray-600">Loading...</div>;

  // ====== UI (kept identical in structure/style to AddDoctor.jsx) ======
  return (
    <div className="bg-[#f7f8fa] min-h-screen px-8 py-6">
      {/* Page Header */}
      <div className="flex items-center justify-between mb-2">
        <h1 className="text-2xl font-semibold text-gray-800">Edit Doctor</h1>
        <Link to="/doctors" className="flex items-center text-sm text-blue-600 hover:underline">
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
                    <label className="bg-black text-white text-sm px-3 py-1.5 rounded cursor-pointer hover:bg-gray-800 transition">
                      {imagePreview ? "Change Image" : "Upload Image"}
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/jpg"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;

                          const validTypes = ["image/jpeg", "image/png", "image/jpg"];
                          if (!validTypes.includes(file.type)) {
                            setErrors({ ...errors, image: "Invalid file format. Please upload JPG or PNG only." });
                            return;
                          }

                          const maxSize = 20 * 1024 * 1024;
                          if (file.size > maxSize) {
                            setErrors({ ...errors, image: "File too large. Please upload under 20MB." });
                            return;
                          }

                          setErrors({ ...errors, image: "" });
                          handleImageChange(file);
                        }}
                      />
                    </label>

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
                  {errors.image && <p className="text-xs text-red-500">{errors.image}</p>}
                  <p className="text-xs text-gray-500">
                    Use <strong>JPEG</strong>, <strong>PNG</strong> or <strong>JPG</strong>. Best size: <strong>200×200px</strong>. Keep it under <strong>20MB</strong>.
                  </p>
                </div>
              </div>
            </div>

            {/* Doctor ID */}
            <div>
              <label className="block text-sm mb-1 font-medium">Doctor ID</label>
              <input
                value={`#${form.doctorId}`}
                readOnly
                className="w-full border border-[#d6e4ff] px-3 py-2 bg-gray-100 rounded-sm outline-none"
              />
            </div>

            {/* Doctor Name */}
            <div>
              <label className="block text-sm mb-1 font-medium">Doctor Name *</label>
              <input
                value={form.doctorName}
                onChange={set("doctorName")}
                className="w-full border border-[#d6e4ff] px-3 py-2 rounded-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-300"
              />
              {errors.doctorName && <p className="text-xs text-red-500">{errors.doctorName}</p>}
            </div>

            {/* DOB / Age */}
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

            {/* Dropdowns */}
            {renderSelect("Gender", "gender", GENDERS, true)}
            {renderSelect("Marital Status", "maritalStatus", MARITAL_STATUS, true)}

            {/* Registration / Department */}
            <div>
              <label className="block text-sm mb-1 font-medium">Registration No *</label>
              <input
                value={form.registrationNo}
                onChange={set("registrationNo")}
                className="w-full border border-[#d6e4ff] px-3 py-2 rounded-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-300"
              />
              {errors.registrationNo && <p className="text-xs text-red-500">{errors.registrationNo}</p>}
            </div>

            {renderSelect("Department", "department", departments, true)}
            {/* Specialist omitted if not required - keep same as AddDoctor usage */}
          </div>
        </section>

        {/* ========== Contact Information ========== */}
        <section className="border border-[#d6e4ff] bg-white">
          <header className="bg-[#f0f6ff] border-b border-[#d6e4ff] px-6 py-3 text-lg font-semibold">
            Contact Information
          </header>

          <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Mobile */}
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
              {errors.mobile && <p className="text-xs text-red-500">{errors.mobile}</p>}
            </div>

            {/* Email */}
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
              {errors.email && <p className="text-xs text-red-500">{errors.email}</p>}
            </div>

            {/* Address */}
            <div className="md:col-span-3">
              <label className="block text-sm mb-1 font-medium">Address *</label>
              <textarea
                value={form.address}
                onChange={set("address")}
                rows={4}
                className="w-full border border-[#d6e4ff] px-3 py-2 rounded-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-300"
              />
              {errors.address && <p className="text-xs text-red-500">{errors.address}</p>}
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

            {form.workingTimings.map((r, i) => {
              const updateSlot = (slotIndex, key, value) => {
                const updated = [...form.workingTimings];
                if (!updated[i].slots) updated[i].slots = [];
                if (!updated[i].slots[slotIndex]) updated[i].slots[slotIndex] = { from: "", to: "" };

                updated[i].slots[slotIndex][key] = value;
                setForm({ ...form, workingTimings: updated });

                // now validation logic like AddDoctor
                const newErrors = { ...errors };
                const slot = updated[i].slots[slotIndex];
                const prevSlot = slotIndex > 0 ? updated[i].slots[slotIndex - 1] : null;

                delete newErrors[`wt_${i}_${slotIndex}_from`];
                delete newErrors[`wt_${i}_${slotIndex}_to`];
                delete newErrors[`wt_${i}_${slotIndex}_prev`];

                if (slot.from && slot.to) {
                  if (slot.to <= slot.from) {
                    newErrors[`wt_${i}_${slotIndex}_to`] = "End time must be after start time";
                  }
                }

                if (prevSlot && prevSlot.to && slot.from) {
                  if (slot.from < prevSlot.to) {
                    newErrors[`wt_${i}_${slotIndex}_from`] = "Start must be after previous slot end";
                    newErrors[`wt_${i}_${slotIndex}_prev`] = true;
                  }
                }

                setErrors(newErrors);
              };

              const removeSlot = (slotIndexToRemove) => {
                const updated = [...form.workingTimings];
                updated[i].slots = updated[i].slots.filter((_, idx) => idx !== slotIndexToRemove);
                setForm({ ...form, workingTimings: updated });
                const nextErrors = { ...errors };
                delete nextErrors[`wt_${i}_${slotIndexToRemove}_from`];
                delete nextErrors[`wt_${i}_${slotIndexToRemove}_to`];
                delete nextErrors[`wt_${i}_${slotIndexToRemove}_prev`];
                setErrors(nextErrors);
              };

              return (
                <div key={r.day} className="space-y-2 border-t border-gray-100 pt-2 text-center">
                  <div className="grid grid-cols-[1fr_1fr_1fr_1fr_1fr] gap-3 items-start text-sm">
                    <div className="font-medium pt-2">{r.day}</div>

                    {/* Status dropdown */}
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
              ? []
              : row.slots?.length
              ? row.slots
              : [{ from: "09:00", to: "17:00" }],
        }
      : row
  );

  // ❗Do NOT change doctor.status automatically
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

                    {r.status === "Off" ? (
                      <>
                        <div className="text-center text-gray-400 pt-2">--</div>
                        <div className="text-center text-gray-400 pt-2">--</div>
                        <div className="text-center pt-2">
                          <div className="text-gray-400"><MdAddCircleOutline size={23} /></div>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="relative">
                          <input
                            type="time"
                            value={r.slots?.[0]?.from || ""}
                            onChange={(e) => updateSlot(0, "from", e.target.value)}
                            className={`w-full border px-3 py-2 rounded-sm outline-none ${errors[`wt_${i}_0_from`] ? "border-red-500" : "border-[#d6e4ff]"} focus:ring-1 focus:ring-blue-300`}
                          />
                          {errors[`wt_${i}_0_from`] && (
                            <p className="absolute left-0 right-0 top-full mt-1 text-xs text-red-500 pointer-events-none">{errors[`wt_${i}_0_from`]}</p>
                          )}
                        </div>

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

                        <div className="text-center">
                          <button
                            type="button"
                            onClick={() => {
                              const updated = [...form.workingTimings];
                              if (!updated[i].slots) updated[i].slots = [];
                              const last = updated[i].slots[updated[i].slots.length - 1] || { from: "", to: "" };

                              if (!last.from || !last.to) {
                                const newErrors = { ...errors };
                                if (!last.from) newErrors[`wt_${i}_${updated[i].slots.length - 1}_from`] = "Start time required";
                                if (!last.to) newErrors[`wt_${i}_${updated[i].slots.length - 1}_to`] = "End time required";
                                setErrors(newErrors);
                                return;
                              }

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
                          <button type="button" onClick={() => removeSlot(si + 1)} className="text-red-600 hover:scale-110 transition-transform">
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
                  <div>
                    <label className="block text-sm mb-1 font-medium text-gray-700">Institute Name</label>
                    <input
                      value={r.institute || ""}
                      onChange={setEdu(i, "institute")}
                      className={`border ${errors[`institute_${i}`] ? "border-red-500" : "border-[#d6e4ff]"} px-3 py-2 rounded-sm w-full focus:border-blue-500 focus:ring-1 focus:ring-blue-300 outline-none`}
                    />
                    {errors[`institute_${i}`] && <p className="text-xs text-red-500 mt-1">{errors[`institute_${i}`]}</p>}
                  </div>

                  <div>
                    <label className="block text-sm mb-1 font-medium text-gray-700">Qualification</label>
                    <input
                      value={r.qualification || ""}
                      onChange={setEdu(i, "qualification")}
                      className={`border ${errors[`qualification_${i}`] ? "border-red-500" : "border-[#d6e4ff]"} px-3 py-2 rounded-sm w-full focus:border-blue-500 focus:ring-1 focus:ring-blue-300 outline-none`}
                    />
                    {errors[`qualification_${i}`] && <p className="text-xs text-red-500 mt-1">{errors[`qualification_${i}`]}</p>}
                  </div>

                  <div>
                    <label className="block text-sm mb-1 font-medium text-gray-700">Year</label>
                    <input
                      value={r.year || ""}
                      onChange={setEdu(i, "year")}
                      type="number"
                      className={`border ${errors[`year_${i}`] ? "border-red-500" : "border-[#d6e4ff]"} px-3 py-2 rounded-sm w-full focus:border-blue-500 focus:ring-1 focus:ring-blue-300 outline-none`}
                    />
                    {errors[`year_${i}`] && <p className="text-xs text-red-500 mt-1">{errors[`year_${i}`]}</p>}
                  </div>
                </div>

                {form.education.length > 1 && i < form.education.length - 1 && (
                  <div className="text-right">
                    <button type="button" onClick={() => delEdu(i)} className="text-red-600 text-sm hover:underline">Remove</button>
                  </div>
                )}
              </div>
            ))}

            <div className="text-right">
              <button
                type="button"
                onClick={() => {
                  const last = form.education[form.education.length - 1];
                  const errs = {};
const isFilled = (v) => v !== undefined && v !== null && String(v).trim() !== "";

const filledCount = [last.institute, last.qualification, last.year].filter(isFilled).length;



                  if (filledCount > 0 && filledCount < 3) {
                    if (!last.institute) errs[`institute_${form.education.length - 1}`] = "Enter institute name";
                    if (!last.qualification) errs[`qualification_${form.education.length - 1}`] = "Enter qualification";
                    if (!last.year) errs[`year_${form.education.length - 1}`] = "Enter year";
                    setErrors({ ...errors, ...errs });
                    return;
                  }

                  if (filledCount === 0) {
                    errs[`institute_${form.education.length - 1}`] = "Enter institute name";
                    errs[`qualification_${form.education.length - 1}`] = "Enter qualification";
                    errs[`year_${form.education.length - 1}`] = "Enter year";
                    setErrors({ ...errors, ...errs });
                    return;
                  }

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
          <div className="bg-[#f0f6ff] border-b border-[#d6e4ff] px-6 py-3 text-lg font-semibold">Experience</div>

          <div className="p-6 space-y-6">
            {form.experience.map((r, i) => (
              <div key={i} className="space-y-2">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-sm mb-1 font-medium text-gray-700">Hospital</label>
                    <input
                      value={r.hospital || ""}
                      onChange={setExp(i, "hospital")}
                      className={`border ${errors[`hospital_${i}`] ? "border-red-500" : "border-[#d6e4ff]"} px-3 py-2 rounded-sm w-full focus:border-blue-500 focus:ring-1 focus:ring-blue-300 outline-none`}
                    />
                    {errors[`hospital_${i}`] && <p className="text-xs text-red-500 mt-1">{errors[`hospital_${i}`]}</p>}
                  </div>

                  <div>
                    <label className="block text-sm mb-1 font-medium text-gray-700">From Year</label>
                    <input
                      type="date"
                      value={r.fromYear || ""}
                      onChange={(e) => setExp(i, "fromYear")(e)}
                      className={`border ${errors[`fromYear_${i}`] ? "border-red-500" : "border-[#d6e4ff]"} px-3 py-2 rounded-sm w-full focus:border-blue-500 focus:ring-1 focus:ring-blue-300 outline-none`}
                    />
                    {errors[`fromYear_${i}`] && <p className="text-xs text-red-500 mt-1">{errors[`fromYear_${i}`]}</p>}
                  </div>

                  <div>
                    <label className="block text-sm mb-1 font-medium text-gray-700">To Year</label>
                    <input
                      type="date"
                      value={r.toYear || ""}
                      min={r.fromYear || ""}
                      onChange={(e) => setExp(i, "toYear")(e)}
                      className={`border ${errors[`toYear_${i}`] ? "border-red-500" : "border-[#d6e4ff]"} px-3 py-2 rounded-sm w-full focus:border-blue-500 focus:ring-1 focus:ring-blue-300 outline-none`}
                    />
                    {errors[`toYear_${i}`] && <p className="text-xs text-red-500 mt-1">{errors[`toYear_${i}`]}</p>}
                  </div>

                  <div>
                    <label className="block text-sm mb-1 font-medium text-gray-700">No of Years</label>
                    <input
                      value={r.years || ""}
                      readOnly
                      className="border border-[#d6e4ff] px-3 py-2 bg-gray-100 rounded-sm w-full text-gray-700"
                    />
                    {errors[`years_${i}`] && <p className="text-xs text-red-500 mt-1">{errors[`years_${i}`]}</p>}
                  </div>
                </div>

                {form.experience.length > 1 && i < form.experience.length - 1 && (
                  <div className="text-right">
                    <button type="button" onClick={() => delExp(i)} className="text-red-600 text-sm hover:underline">Remove</button>
                  </div>
                )}
              </div>
            ))}

            <div className="text-right">
              <button
                type="button"
                onClick={() => {
                  const last = form.experience[form.experience.length - 1];
                  const errs = {};
const filledCount = [last.hospital, last.fromYear, last.toYear, last.years]
  .filter((f) => f !== undefined && f !== null && String(f).trim() !== "")
  .length;

                  if (filledCount > 0 && filledCount < 4) {
                    if (!last.hospital) errs[`hospital_${form.experience.length - 1}`] = "Enter hospital name";
                    if (!last.fromYear) errs[`fromYear_${form.experience.length - 1}`] = "Select from date";
                    if (!last.toYear) errs[`toYear_${form.experience.length - 1}`] = "Select to date";
                    if (!last.years) errs[`years_${form.experience.length - 1}`] = "Invalid date range";
                    setErrors({ ...errors, ...errs });
                    return;
                  }

                  if (filledCount === 0) {
                    errs[`hospital_${form.experience.length - 1}`] = "Enter hospital name";
                    errs[`fromYear_${form.experience.length - 1}`] = "Select from date";
                    errs[`toYear_${form.experience.length - 1}`] = "Select to date";
                    errs[`years_${form.experience.length - 1}`] = "Invalid date range";
                    setErrors({ ...errors, ...errs });
                    return;
                  }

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

{/* ========== Status ========== */}
<section className="border border-[#d6e4ff] bg-white">
  <div className="bg-[#f0f6ff] border-b border-[#d6e4ff] px-6 py-3 text-lg font-semibold">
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
          onChange={() => setForm({ ...form, status: "Active", discretion: "" })}
          className="w-4 h-4 accent-green-600"
        />
        <span className="text-green-600 font-medium">Active</span>
      </label>

      <label className="flex items-center gap-2 cursor-pointer">
        <input
          type="radio"
          name="status"
          value="Inactive"
          checked={form.status === "Inactive"}
          onChange={() => setForm({ ...form, status: "Inactive" })}
          className="w-4 h-4 accent-red-600"
        />
        <span className="text-red-600 font-medium">Inactive</span>
      </label>
    </div>

    {/* Discretion Field — only show when Inactive */}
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





        {/* ========== Actions ========== */}
        <div className="flex justify-end gap-3">
          <Link to="/doctors" className="px-4 py-2 border border-[#d6e4ff] rounded-sm hover:bg-gray-50">Cancel</Link>
          <button type="submit" disabled={saving} className="px-4 py-2 bg-blue-600 text-white rounded-sm">
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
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
        {form.doctorId} - {form.doctorName}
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
            submitDoctor(pendingPayload);
          }}
        >
          Yes, Change
        </button>
      </div>

    </div>
  </div>
)}

      </form>
      {/* ========================= FORM END ========================= */}
    </div>
  );
}
