import React, { useState, useEffect } from "react";
import { FaTimes } from "react-icons/fa";

const API = import.meta.env.VITE_API_URL;

export default function OPNurseModal({ open, onClose, entry, onSaved }) {
  const [temperature, setTemperature] = useState("");
  const [tempUnit, setTempUnit] = useState("C");
  const [pulse, setPulse] = useState("");
  const [bp, setBp] = useState("");
  const [height, setHeight] = useState("");
  const [heightUnit, setHeightUnit] = useState("cm");
  const [weight, setWeight] = useState("");
  const [weightUnit, setWeightUnit] = useState("kg");
  const [symptomTags, setSymptomTags] = useState([]);
  const [symptomInput, setSymptomInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;

    setError("");
    setFieldErrors({});
    setSaving(false);

    const v = entry?.vitals || {};
    setTemperature(v.temperatureValue || "");
    setTempUnit(v.temperatureUnit || "C");
    setPulse(v.pulseRate || "");
    setBp(v.bloodPressure || "");
    setHeight(v.heightValue || "");
    setHeightUnit(v.heightUnit || "cm");
    setWeight(v.weightValue || "");
    setWeightUnit(v.weightUnit || "kg");
    setSymptomTags(Array.isArray(v.symptoms) ? v.symptoms : []);
    setSymptomInput("");
  }, [open, entry]);

  const validateFields = () => {
    const errors = {};
    if (!temperature) errors.temperature = "Required";
    if (!pulse) errors.pulse = "Required";
    if (!bp) errors.bp = "Required";
    if (!height) errors.height = "Required";
    if (!weight) errors.weight = "Required";
    if (symptomTags.length === 0) errors.symptoms = "Add at least one symptom";
    return errors;
  };

  const handleSubmit = async () => {
    setError("");
    setFieldErrors({});

    const errors = validateFields();
    setFieldErrors(errors);

    if (Object.keys(errors).length > 0) {
      setError("Please fill required fields.");
      return;
    }

    setSaving(true);

    try {
      const body = {
        vitals: {
          temperatureValue: temperature,
          temperatureUnit: tempUnit,
          pulseRate: pulse,
          bloodPressure: bp,
          heightValue: height,
          heightUnit,
          weightValue: weight,
          weightUnit,
          symptoms: symptomTags,
        },
      };

      const res = await fetch(`${API}/api/opnurses/${entry._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => null);
        throw new Error(err?.message || "Failed to save vitals");
      }

      if (typeof onSaved === "function") onSaved();
      onClose();
    } catch (e) {
      console.error(e);
      setError(e.message || "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const isEdit = entry?.vitals?.symptoms?.length > 0;

  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white w-full max-w-lg rounded-lg shadow-lg border border-gray-200 animate-fadeIn">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-800">
            {isEdit ? "Edit Vitals" : "Add Vitals"}
          </h2>
          <button onClick={onClose} className="text-gray-600 hover:text-red-500">
            <FaTimes size={20} />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4 overflow-y-auto max-h-[70vh]">
          <div className="text-sm text-gray-600">
            Token No: <strong>{entry?.tokenNo || entry?.appointmentId || entry?._id}</strong>
            <br />
            Patient: <strong>{entry?.patient?.patientName || "-"}</strong>
          </div>

          {/* Temperature */}
          <div>
            <label className="font-medium text-gray-700">Temperature *</label>
            <div className="flex mt-1">
              <input
                type="number"
                value={temperature}
                onChange={(e) => {
                  setFieldErrors((prev) => ({ ...prev, temperature: "" }));
                  setTemperature(e.target.value);
                }}
                className={`border ${
                  fieldErrors.temperature ? "border-red-500" : "border-gray-300"
                } rounded-l-md px-3 py-2 w-full`}
              />
              <select
                value={tempUnit}
                onChange={(e) => setTempUnit(e.target.value)}
                className="border border-gray-300 rounded-r-md px-3 py-2"
              >
                <option value="C">°C</option>
                <option value="F">°F</option>
              </select>
            </div>
            {fieldErrors.temperature && (
              <p className="text-xs text-red-500 mt-1">{fieldErrors.temperature}</p>
            )}
          </div>

          {/* Pulse */}
          <div>
            <label className="font-medium text-gray-700">Pulse Rate *</label>
            <input
              type="number"
              value={pulse}
              onChange={(e) => {
                setFieldErrors((prev) => ({ ...prev, pulse: "" }));
                setPulse(e.target.value);
              }}
              className={`border ${
                fieldErrors.pulse ? "border-red-500" : "border-gray-300"
              } rounded-md px-3 py-2 w-full mt-1`}
            />
            {fieldErrors.pulse && <p className="text-xs text-red-500 mt-1">{fieldErrors.pulse}</p>}
          </div>

          {/* BP */}
          <div>
            <label className="font-medium text-gray-700">Blood Pressure *</label>
            <input
              type="number"
              value={bp}
              onChange={(e) => {
                setFieldErrors((prev) => ({ ...prev, bp: "" }));
                setBp(e.target.value);
              }}
              className={`border ${
                fieldErrors.bp ? "border-red-500" : "border-gray-300"
              } rounded-md px-3 py-2 w-full mt-1`}
            />
            {fieldErrors.bp && <p className="text-xs text-red-500 mt-1">{fieldErrors.bp}</p>}
          </div>

          {/* Height & Weight in one row */}
<div className="grid grid-cols-2 gap-4">
  {/* Height */}
  <div>
    <label className="font-medium text-gray-700">Height *</label>
    <div className="flex mt-1">
      <input
        type="number"
        value={height}
        onChange={(e) => {
          setFieldErrors((prev) => ({ ...prev, height: "" }));
          setHeight(e.target.value);
        }}
        className={`border ${
          fieldErrors.height ? "border-red-500" : "border-gray-300"
        } rounded-l-md px-3 py-2 w-full`}
      />
      <select
        value={heightUnit}
        onChange={(e) => setHeightUnit(e.target.value)}
        className="border border-gray-300 rounded-r-md px-3 py-2"
      >
        <option value="cm">cm</option>
        <option value="ft">ft</option>
      </select>
    </div>
    {fieldErrors.height && (
      <p className="text-xs text-red-500 mt-1">{fieldErrors.height}</p>
    )}
  </div>

  {/* Weight */}
  <div>
    <label className="font-medium text-gray-700">Weight *</label>
    <div className="flex mt-1">
      <input
        type="number"
        value={weight}
        onChange={(e) => {
          setFieldErrors((prev) => ({ ...prev, weight: "" }));
          setWeight(e.target.value);
        }}
        className={`border ${
          fieldErrors.weight ? "border-red-500" : "border-gray-300"
        } rounded-l-md px-3 py-2 w-full`}
      />
      <select
        value={weightUnit}
        onChange={(e) => setWeightUnit(e.target.value)}
        className="border border-gray-300 rounded-r-md px-3 py-2"
      >
        <option value="kg">kg</option>
        <option value="g">g</option>
        <option value="lb">lb</option>
      </select>
    </div>
    {fieldErrors.weight && (
      <p className="text-xs text-red-500 mt-1">{fieldErrors.weight}</p>
    )}
  </div>
</div>


          {/* Symptoms */}
          <div>
            <label className="font-medium text-gray-700">Symptoms *</label>
            <div className="flex flex-wrap items-center gap-2 mt-2">
              {symptomTags.map((tag, index) => (
                <span
                  key={index}
                  className="flex items-center bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-sm"
                >
                  {tag}
                  <button
                    type="button"
                    onClick={() =>
                      setSymptomTags(symptomTags.filter((t) => t !== tag))
                    }
                    className="ml-2 text-yellow-600 hover:text-red-500"
                  >
                    ✕
                  </button>
                </span>
              ))}
            </div>

            <input
              type="text"
              placeholder="Type & press Enter"
              value={symptomInput}
              onChange={(e) => {
                setFieldErrors((prev) => ({ ...prev, symptoms: "" }));
                setSymptomInput(e.target.value);
              }}
              onKeyDown={(e) => {
                if ((e.key === "Enter" || e.key === "Tab") && symptomInput.trim()) {
                  e.preventDefault();
                  const newTag = symptomInput.trim();
                  if (!symptomTags.includes(newTag)) {
                    setSymptomTags([...symptomTags, newTag]);
                  }
                  setSymptomInput("");
                }
              }}
              className={`mt-3 border ${
                fieldErrors.symptoms ? "border-red-500" : "border-gray-300"
              } rounded-md px-3 py-2 w-full`}
            />
            {fieldErrors.symptoms && (
              <p className="text-xs text-red-500 mt-1">{fieldErrors.symptoms}</p>
            )}
          </div>

          {error && (
            <div className="text-sm text-red-600 whitespace-pre-line">
              {error}
            </div>
          )}
        </div>

        <div className="px-6 py-4 border-t border-gray-200 flex justify-center">
          <button
            onClick={handleSubmit}
            disabled={saving}
            className={`text-white px-6 py-2 rounded-md text-sm font-medium ${
              saving ? "bg-blue-400 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-700"
            }`}
          >
            {saving ? "Saving..." : isEdit ? "Update" : "Add"}
          </button>
        </div>
      </div>
    </div>
  );
}
