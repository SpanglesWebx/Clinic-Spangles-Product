import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { HiArrowLeft } from "react-icons/hi";
import { FaUserCircle } from "react-icons/fa";

const API = import.meta.env.VITE_API_URL;

export default function ViewPatient() {
  const { id } = useParams();
  const [patient, setPatient] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API}/api/patients/${id}`)
      .then((res) => res.json())
      .then((data) => {
        setPatient(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [id]);

  const fmt = (d) =>
    d ? new Date(d).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "-";

  if (loading) return <div className="p-8">Loading...</div>;
  if (!patient) return <div className="p-8 text-red-500">Patient not found</div>;

  return (
    <div className="bg-[#f7f8fa] min-h-screen px-8 py-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <h1 className="text-2xl font-semibold text-gray-800">Patient Details</h1>
        <Link
          to="/patients"
          className="flex items-center text-sm text-blue-600 hover:underline"
        >
          <HiArrowLeft className="mr-1" />
          Back to Patients
        </Link>
      </div>

      {/* Card */}
      <div className="w-full xl:w-1/3 bg-white border border-[#d6e4ff] shadow-sm rounded-sm max-w-2xl mb-4 xl:mb-0">

        {/* Top Section */}
        <div className="flex items-center gap-4 px-6 py-5 border-b border-[#d6e4ff]">
          <FaUserCircle className="text-gray-400" size={70} />
          <div>
<div className="flex items-center justify-between gap-40">
  {/* LEFT: Patient ID */}
  <p className="text-sm text-blue-600 font-medium">
    #{patient.patientId}
  </p>

  {/* RIGHT: Status Badge */}
  <span
    className={`text-[11px] px-2 py-[2px] rounded font-medium ${
      (patient.status || "Active") === "Active"
        ? "bg-green-100 text-green-700"
        : "bg-red-100 text-red-700"
    }`}
  >
    {patient.status || "Active"}
  </span>
</div>

            <h2 className="text-xl font-semibold text-gray-800">{patient.patientName}</h2>
            <p className="text-gray-600 text-sm">
              Last Visited: {fmt(patient.lastVisit)}
            </p>
          </div>
        </div>

        {/* Basic Info */}
        <div className="px-6 py-5 border-b border-[#d6e4ff]">
  <h3 className="text-md font-semibold text-gray-800 mb-4">
    Basic Information
  </h3>

  <div className="space-y-2 text-sm text-gray-700">
    <div className="flex">
      <span className="w-40 font-medium text-gray-600">Added On:</span>
      <span>{fmt(patient.createdAt)}</span>
    </div>
    <div className="flex">
      <span className="w-40 font-medium text-gray-600">DOB:</span>
      <span>{fmt(patient.dob)}</span>
    </div>
    <div className="flex">
      <span className="w-40 font-medium text-gray-600">Gender:</span>
      <span>{patient.gender}</span>
    </div>
    <div className="flex">
      <span className="w-40 font-medium text-gray-600">Marital Status:</span>
      <span>{patient.maritalStatus}</span>
    </div>
    <div className="flex">
      <span className="w-40 font-medium text-gray-600">Blood Group:</span>
      <span>{patient.bloodGroup}</span>
    </div>
    <div className="flex">
      <span className="w-40 font-medium text-gray-600">Phone Number:</span>
      <span>{patient.mobile}</span>
    </div>
    <div className="flex">
      <span className="w-40 font-medium text-gray-600">Email:</span>
      <span>{patient.email}</span>
    </div>
  </div>
</div>


        {/* Address Info */}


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
    {patient.address}
  </pre>
</div>

      </div>
    </div>
  );
}
