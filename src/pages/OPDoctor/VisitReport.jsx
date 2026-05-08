import React from "react";
import { useParams, useNavigate } from "react-router-dom";
import { FiArrowLeft } from "react-icons/fi";

export default function VisitReport() {
  const { appointmentId } = useParams();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#f5f7fb] p-6">
      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <FiArrowLeft
          className="cursor-pointer text-lg"
          onClick={() => navigate(-1)}
        />
        <h2 className="text-lg font-semibold text-gray-800">
          Visit Report
        </h2>
      </div>


    </div>
  );
}
