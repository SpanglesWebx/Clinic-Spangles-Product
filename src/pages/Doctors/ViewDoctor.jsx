import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { HiArrowLeft } from "react-icons/hi";
import { FaUserMd, FaBook } from "react-icons/fa";
import { IoChevronDown, IoChevronUp } from "react-icons/io5";
import { motion, AnimatePresence } from "framer-motion";

const API = import.meta.env.VITE_API_URL;

export default function ViewDoctor() {
  const { id } = useParams();
  const [doctor, setDoctor] = useState(null);
  const [openSection, setOpenSection] = useState(null);

  useEffect(() => {
    fetch(`${API}/api/doctors/${id}`)
      .then((r) => r.json())
      .then((data) => {
        // 🩵 Normalize date fields for safe display
        const formatted = {
          ...data,
          dob: data.dob ? data.dob.split("T")[0] : "",
          experience: (data.experience || []).map((exp) => ({
            ...exp,
            fromYear: exp.fromYear ? exp.fromYear.split("T")[0] : "",
            toYear: exp.toYear ? exp.toYear.split("T")[0] : "",
          })),
        };
        setDoctor(formatted);
      })
      .catch((err) => console.error("Failed to fetch doctor:", err));
  }, [id]);

  const fmt = (date) =>
    date
      ? new Date(date).toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })
      : "-";

  if (!doctor) return <div className="p-8 text-gray-600">Loading...</div>;

  const toggle = (section) => {
    setOpenSection((prev) => (prev === section ? null : section));
    setTimeout(() => {
      document
        .getElementById(section)
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 250);
  };

  return (
    <div className="bg-[#f7f8fa] min-h-screen px-8 py-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <h1 className="text-2xl font-semibold text-gray-800">Doctor Details</h1>
        <Link
          to="/doctors"
          className="flex items-center text-sm text-blue-600 hover:underline"
        >
          <HiArrowLeft className="mr-1" /> Back to Doctors
        </Link>
      </div>

      <div className="flex flex-col xl:flex-row gap-6">
        {/* ===== LEFT SIDE ===== */}
        <div className="w-full xl:w-1/3 bg-white border border-[#d6e4ff] shadow-sm rounded-sm">
          <div className="flex items-center gap-4 px-6 py-5 border-b border-[#d6e4ff]">
            {doctor.profileImage ? (
              <img
                src={`${API}/${doctor.profileImage}`}
                alt="Doctor"
                className="w-16 h-16 rounded object-cover border"
              />
            ) : (
              <FaUserMd className="text-gray-400 w-16 h-16" />
            )}
<div>
<div className="flex items-center justify-between gap-40">
  {/* LEFT: Doctor ID */}
  <p className="text-sm text-blue-600 font-medium">
    #{doctor.doctorId}
  </p>

  {/* RIGHT: Status Badge */}
  <span
    className={`text-[11px] px-2 py-[2px] rounded font-medium ${
      (doctor.status || "Active") === "Active"
        ? "bg-green-100 text-green-700"
        : "bg-red-100 text-red-700"
    }`}
  >
    {doctor.status || "Active"}
  </span>
</div>
  <h2 className="text-xl font-semibold text-gray-800">
    {doctor.doctorName}
  </h2>

  {/* Department (left) + Status (right) */}
  <div className="flex items-center justify-between mt-1">
    <p className="text-gray-600 text-sm">{doctor.department}</p>
  </div>
</div>

          </div>

          {/* Basic Info */}
          <div className="px-6 py-5 border-b border-[#d6e4ff]">
            <h3 className="text-md font-semibold text-gray-800 mb-4">
              Basic Information
            </h3>
            <div className="space-y-2 text-sm text-gray-700">
              {/* <div className="flex">
                <span className="w-40 font-medium text-gray-600">
                  Specialist:
                </span>
                <span>{doctor.specialist}</span>
              </div> */}
              <div className="flex">
                <span className="w-40 font-medium text-gray-600">
                  Member Since:
                </span>
                <span>{fmt(doctor.createdAt)}</span>
              </div>
              <div className="flex">
                <span className="w-40 font-medium text-gray-600">DOB:</span>
                <span>{fmt(doctor.dob)}</span>
              </div>
              <div className="flex">
                <span className="w-40 font-medium text-gray-600">Gender:</span>
                <span>{doctor.gender}</span>
              </div>

              <div className="flex">
                <span className="w-40 font-medium text-gray-600">
                  Total Experience:
                </span>
                <span>{doctor.totalExperience || "-"}</span>
              </div>

              <div className="flex">
                <span className="w-40 font-medium text-gray-600">Phone:</span>
                <span>{doctor.mobile}</span>
              </div>
              <div className="flex">
                <span className="w-40 font-medium text-gray-600">Email:</span>
                <span>{doctor.email}</span>
              </div>
              <div className="flex">
                <span className="w-40 font-medium text-gray-600">
                  Registration No:
                </span>
                <span>{doctor.registrationNo}</span>
              </div>
              {/* <div className="flex">
                <span className="w-40 font-medium text-gray-600">
                  Status:
                </span>
                <span>{doctor.status || "Active"}</span>
              </div> */}
            </div>
          </div>

          {/* Address */}
<div className="px-6 py-5">
  <h3 className="text-md font-semibold text-gray-800 mb-2">
    Address Information
  </h3>

  <pre
    className="text-gray-700 text-sm whitespace-pre-wrap break-words leading-relaxed font-sans"
    style={{
      paddingLeft: "1.5rem"  // indent ALL lines equally
    }}
  >
    {doctor.address}
  </pre>
</div>

        </div>

        {/* ===== RIGHT SIDE ===== */}
        <div className="w-full xl:w-2/3 flex flex-col gap-4">
          {/* ===== EDUCATION ===== */}
          <div
            id="education"
            className="border border-[#d6e4ff] bg-white rounded-sm shadow-sm overflow-hidden"
          >
            <button
              type="button"
              onClick={() => toggle("education")}
              className="w-full flex justify-between items-center px-6 py-4 border-b border-[#d6e4ff] font-semibold text-gray-800 hover:bg-[#f8fbff] transition-colors"
            >
              <span className="flex items-center gap-2">Education</span>
              {openSection === "education" ? (
                <IoChevronUp className="text-gray-600 transition-transform duration-300 rotate-180" />
              ) : (
                <IoChevronDown className="text-gray-600 transition-transform duration-300" />
              )}
            </button>

            <AnimatePresence initial={false}>
              {openSection === "education" && (
                <motion.div
                  key="education-content"
                  initial={{ opacity: 0, maxHeight: 0 }}
                  animate={{ opacity: 1, maxHeight: 800 }}
                  exit={{ opacity: 0, maxHeight: 0 }}
                  transition={{ duration: 0.5 }}
                  className="overflow-hidden p-6 space-y-3 border-t border-[#d6e4ff]"
                >
                  {doctor.education?.length ? (
                    doctor.education.map((edu, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.05 }}
                        className="flex justify-between items-center border border-[#d6e4ff] rounded-md p-4 hover:shadow-sm transition-all duration-300"
                      >
                        <div className="flex items-start gap-3">
                          <FaBook className="text-gray-800 mt-1" />
                          <div>
                            <h4 className="font-semibold text-gray-800">
                              {edu.institute || "-"}
                            </h4>
                            <p className="text-gray-600 text-sm">
                              {edu.qualification || "-"}
                            </p>
                          </div>
                        </div>
                        <span className="text-sm font-medium text-blue-600 bg-[#f0f6ff] px-3 py-1 rounded">
                          {edu.year || "-"}
                        </span>
                      </motion.div>
                    ))
                  ) : (
                    <p className="text-sm text-gray-500">No education details</p>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* ===== EXPERIENCE ===== */}
          <div
            id="experience"
            className="border border-[#d6e4ff] bg-white rounded-sm shadow-sm overflow-hidden"
          >
            <button
              type="button"
              onClick={() => toggle("experience")}
              className="w-full flex justify-between items-center px-6 py-4 border-b border-[#d6e4ff] font-semibold text-gray-800 hover:bg-[#f8fbff] transition-colors"
            >
              <span className="flex items-center gap-2">Experience</span>
              {openSection === "experience" ? (
                <IoChevronUp className="text-gray-600 transition-transform duration-300 rotate-180" />
              ) : (
                <IoChevronDown className="text-gray-600 transition-transform duration-300" />
              )}
            </button>

            <AnimatePresence initial={false}>
              {openSection === "experience" && (
                <motion.div
                  key="experience-content"
                  initial={{ opacity: 0, maxHeight: 0 }}
                  animate={{ opacity: 1, maxHeight: 1000 }}
                  exit={{ opacity: 0, maxHeight: 0 }}
                  transition={{ duration: 0.5 }}
                  className="overflow-hidden p-6 space-y-3 border-t border-[#d6e4ff]"
                >
                  {doctor.experience?.length ? (
                    <>
                      {doctor.experience.map((exp, i) => (
                        <motion.div
                          key={i}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: i * 0.05 }}
                          className="border border-[#d6e4ff] rounded-md p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between hover:shadow-sm transition-all duration-300"
                        >
                          <div>
                            <h4 className="font-semibold text-gray-800">
                              {exp.hospital || "-"}
                            </h4>
                            <p className="text-gray-600 text-sm mt-1">
                              {exp.fromYear
                                ? `${fmt(exp.fromYear)} - ${
                                    exp.toYear ? fmt(exp.toYear) : "Present"
                                  }`
                                : "-"}
                            </p>
                          </div>
                          <div className="text-sm font-medium text-blue-600 bg-[#f0f6ff] px-3 py-1 rounded mt-2 sm:mt-0">
                            {exp.years || "-"}
                          </div>
                        </motion.div>
                      ))}
<motion.div
  initial={{ opacity: 0 }}
  animate={{ opacity: 1 }}
  transition={{ delay: 0.2 }}
  className="text-right text-sm text-gray-700 mt-3 flex items-center justify-end gap-2"
>
  <strong>Total:</strong>

  <span className="text-sm font-medium text-blue-600 bg-[#f0f6ff] px-3 py-1 rounded">
    {doctor.totalExperience || "-"}
  </span>
</motion.div>
                    </>
                  ) : (
                    <p className="text-sm text-gray-500">
                      No experience details
                    </p>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
