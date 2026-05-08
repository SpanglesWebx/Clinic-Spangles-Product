// D:/WebX-Clinic-Management/frontend/src/pages/OPDoctor/ViewOPDoctor.jsx
// Pixel-perfect UI based on provided design (Poppins, card layout, vitals icons, tabs, previous visits)
// NOTE: Add global CSS: body { font-family: 'Poppins', sans-serif; }

// import React, { useEffect, useState } from "react";
import React, { useEffect, useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  FiArrowLeft,
  FiUser,
  FiActivity,
  FiThermometer,
  FiHeart,
  FiDroplet,
  FiEye,
} from "react-icons/fi";
import { FaHistory } from "react-icons/fa";
import { TbRulerMeasure2, TbStethoscope, TbSettingsPlus,TbMedicineSyrup, TbReportAnalytics  } from "react-icons/tb";
import { GiWeightScale } from "react-icons/gi";
import { CiCalendar } from "react-icons/ci";
import { MdOutlineSick } from "react-icons/md";
import { GrTest, GrNotes } from "react-icons/gr";
import { BsPrescription2,BsCloudMoonFill, BsCapsule } from "react-icons/bs";
import { HiTrash, HiOutlinePencilAlt } from "react-icons/hi";
import { LuSyringe ,LuSunrise, LuSun, LuSunset } from "react-icons/lu";
import { IoIosArrowDown,IoIosArrowForward,IoIosArrowBack} from "react-icons/io";


const API = import.meta.env.VITE_API_URL;

export default function ViewOPDoctor() {

const [activeTab, setActiveTab] = useState(null);

const [diagnosisList, setDiagnosisList] = useState([]);
const [labList, setLabList] = useState([]);
const [prescriptionList, setPrescriptionList] = useState([]);

const [inputNotes, setInputNotes] = useState("");


const [prevVisitsOpen, setPrevVisitsOpen] = useState(false);

  const { id: patientId } = useParams();
  const nav = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [appt, setAppt] = useState(null);
  const [loading, setLoading] = useState(true);

const [editingDiagId, setEditingDiagId] = useState(null);
const [editingLabId, setEditingLabId] = useState(null);


// 🟡 Draft (NOT saved to DB)
const [draftDiagnosis, setDraftDiagnosis] = useState(null);
const [draftLabTests, setDraftLabTests] = useState(null);
const [draftPrescriptions, setDraftPrescriptions] = useState([]);

const [currentVisitIndex, setCurrentVisitIndex] = useState(0);
  // OP/IP toggle
  const [patientType, setPatientType] = useState("OP");

  const [vitals, setVitals] = useState({
    temperatureValue: "",
    pulseRate: "",
    bloodPressure: "",
    heightValue: "",
    weightValue: "",
    symptoms: [],
  });

  // const [activeTab, setActiveTab] = useState("Diagnosis");
  const [tabContent, setTabContent] = useState({
    Diagnosis: "",
    "Lab Testing": "",
    Prescription: "",
    Reports: "",
    Services: "",
  });

  // Diagnosis UI state
  const DIAG_TYPES = [
    "Clinical Diagnosis",
    "Provisional Diagnosis",
    "Laboratory Diagnosis",
    "Radiological Diagnosis",
    "Histopathological Diagnosis",
    "Retrospective Diagnosis",
  ];
  const LAB_TESTS = [
    "Complete Blood Count (CBC)",
    "Basic Metabolic Panel",
    "Liver Function tests",
    "Lipid Panel",
    "Thyroid Function tests",
  ];
  

  const DOSE_OPTIONS = [
    { value: "", label: "-" },
    { value: "0.5", label: "½ (Half tablet)" },
    { value: "1", label: "1 (One tablet)" },
    { value: "1.5", label: "1½ (One and a half tablet)" },
    { value: "2", label: "2 (two tablet)" },
  ];
  const [diagTypeOpen, setDiagTypeOpen] = useState(false);


  const prevPanelRef = useRef(null);

  const diagDropdownRef = useRef(null);
  const labDropdownRef = useRef(null);
  const timingDropdownRef = useRef(null);
  const doseRoutineDropdownRef = useRef(null);

  const [selectedDiagType, setSelectedDiagType] = useState("");
  const [diagNotes, setDiagNotes] = useState("");
  // const [diagnosisList, setDiagnosisList] = useState([]); // ordered list from DB
  const [editDiagOpen, setEditDiagOpen] = useState(false);
  const [editDiag, setEditDiag] = useState({ _id: "", type: "", notes: "" });
  const [editDiagTypeOpen, setEditDiagTypeOpen] = useState(false);
const [editDiagSearch, setEditDiagSearch] = useState("");
  const [deleteDiagOpen, setDeleteDiagOpen] = useState(false);
  const [deleteDiagId, setDeleteDiagId] = useState(null);


// Lab Testing UI state
const [labOpen, setLabOpen] = useState(false);
const [labSearch, setLabSearch] = useState("");
const [labTypeOpen, setLabTypeOpen] = useState(false); // for dropdown if you want
const [selectedLabTest, setSelectedLabTest] = useState("");
const [labNotes, setLabNotes] = useState("");
// const [labList, setLabList] = useState([]); // appointment.labTests
const [editLabOpen, setEditLabOpen] = useState(false);
const [editLab, setEditLab] = useState({ _id: "", testName: "", notes: "" });
const [editLabTypeOpen, setEditLabTypeOpen] = useState(false);
const [editLabSearch, setEditLabSearch] = useState("");
const [deleteLabOpen, setDeleteLabOpen] = useState(false);
const [deleteLabIdLocal, setDeleteLabIdLocal] = useState(null);



const [prescCategory, setPrescCategory] = useState("Tablet");
const [medicineName, setMedicineName] = useState("");
const [strength, setStrength] = useState("");
const [durationValue, setDurationValue] = useState("");
const [durationUnit, setDurationUnit] = useState("");
const [doseRoutine, setDoseRoutine] = useState("");
const [customOn, setCustomOn] = useState(false);
const [customPreset, setCustomPreset] = useState("");
const [doseMorning, setDoseMorning] = useState("");
const [doseAfternoon, setDoseAfternoon] = useState("");
const [doseEvening, setDoseEvening] = useState("");
const [doseNight, setDoseNight] = useState("");
// const [prescriptionList, setPrescriptionList] = useState([]);
const [timingOpen, setTimingOpen] = useState(false);
const [doseRoutineOpen, setDoseRoutineOpen] = useState(false);
// Edit / Delete state for prescriptions
const [editPrescOpen, setEditPrescOpen] = useState(false);
const [editPresc, setEditPresc] = useState({
  _id: "",
  category: "Tablet",
  medicineName: "",
  strength: "",
  duration: "",
  routine: "",
  custom: null,
});
const [deletePrescId, setDeletePrescId] = useState(null);
const [deletePrescOpen, setDeletePrescOpen] = useState(false);
const [editTimingOpen, setEditTimingOpen] = useState(false);
const [editRoutineOpen, setEditRoutineOpen] = useState(false);


// Services state
const [serviceName, setServiceName] = useState("");
const [serviceFee, setServiceFee] = useState("");
const [serviceList, setServiceList] = useState([]);
// const [editServiceOpen, setEditServiceOpen] = useState(false);
// const [editService, setEditService] = useState({ _id: "", serviceName: "", fee: "" });
const [deleteServiceOpen, setDeleteServiceOpen] = useState(false);
const [deleteServiceId, setDeleteServiceId] = useState(null);
const [editServiceOpen, setEditServiceOpen] = useState(false);
const [editService, setEditService] = useState(null);






const getCategoryIcon = (category) => {
  if (!category) return <BsCapsule />;

  if (/tablet/i.test(category)) return <BsCapsule />;
  if (/syrup/i.test(category)) return <LuSyringe />;
  if (/injection/i.test(category)) return <TbMedicineSyrup />;

  return <BsCapsule />;
};

const formatTime = (iso) => {
  try {
    const d = new Date(iso);
    return d.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  } catch {
    return "";
  }
};


const groupPrescriptionsByTime = (items) => {
  const groups = {};
  const drafts = [];

  const normalize = (t) => {
    const d = new Date(t);
    d.setSeconds(0, 0);
    return d.toISOString();
  };

  items.forEach((p) => {
    if (p.uploadedTime) {
      const key = normalize(p.uploadedTime);
      if (!groups[key]) groups[key] = [];
      groups[key].push(p);
    } else {
      drafts.push(p);
    }
  });

  const saved = Object.entries(groups)
    .sort(([a], [b]) => new Date(a) - new Date(b))
    .map(([time, rows]) => ({
      time,
      rows,
    }));

  return { saved, drafts };
};


const groupClinicalByTime = (diagnosis, labs) => {
  const groups = {};
  const drafts = { diagnosis: [], labs: [] };

  // helper to normalize to minute
  const normalize = (t) => {
    const d = new Date(t);
    d.setSeconds(0, 0);
    return d.toISOString();
  };

  // Diagnosis
  diagnosis.forEach(d => {
    if (d.uploadedTime) {
      const key = normalize(d.uploadedTime);
      if (!groups[key]) groups[key] = { diagnosis: [], labs: [] };
      groups[key].diagnosis.push(d);
    } else {
      drafts.diagnosis.push(d);
    }
  });

  // Lab
  labs.forEach(l => {
    if (l.uploadedTime) {
      const key = normalize(l.uploadedTime);
      if (!groups[key]) groups[key] = { diagnosis: [], labs: [] };
      groups[key].labs.push(l);
    } else {
      drafts.labs.push(l);
    }
  });

  const saved = Object.entries(groups)
    .sort(([a], [b]) => new Date(a) - new Date(b))
    .map(([time, data]) => ({
      time,
      ...data,
    }));

  return { saved, drafts };
};


  const [viewAllOpen, setViewAllOpen] = useState(false);

  const openVisitFromList = (visit) => {
    setAppt(visit);
    setDiagnosisList(visit.diagnosis || []);
    // If vitals or patientType should update live:
    const v = visit.vitals || {};
    setVitals({
      temperatureValue: v.temperatureValue || "",
      pulseRate: v.pulseRate || "",
      bloodPressure: v.bloodPressure || "",
      heightValue: v.heightValue || "",
      weightValue: v.weightValue || "",
      symptoms: v.symptoms || [],
    });
    const dbType = visit.patient?.patientType;
    setPatientType(dbType === "In Patient" ? "IP" : "OP");

    setViewAllOpen(false);
  };

  useEffect(() => {
    if (!patientId) return;
    loadPatientAppointments(patientId);
  }, [patientId]);

useEffect(() => {
  const handleClickOutside = (e) => {
    if (diagDropdownRef.current && !diagDropdownRef.current.contains(e.target)) {
      setDiagTypeOpen(false);
    }

    if (labDropdownRef.current && !labDropdownRef.current.contains(e.target)) {
      setLabOpen(false);
    }

    if (timingDropdownRef.current && !timingDropdownRef.current.contains(e.target)) {
      setTimingOpen(false);
    }

    if (
      doseRoutineDropdownRef.current &&
      !doseRoutineDropdownRef.current.contains(e.target)
    ) {
      setDoseRoutineOpen(false);
    }
  };

  document.addEventListener("mousedown", handleClickOutside);
  return () => document.removeEventListener("mousedown", handleClickOutside);
}, []);


useEffect(() => {
  // -------- DIAGNOSIS --------
  if (activeTab === "Diagnosis") {
    if (draftDiagnosis) {
      setInputNotes(draftDiagnosis.type || "");
    } else {
      setInputNotes("");
    }
  }

  // -------- LAB TESTING --------
  if (activeTab === "Lab Testing") {
    if (draftLabTests) {
      setInputNotes(draftLabTests.testName || "");
    } else {
      setInputNotes("");
    }
  }

  // -------- RESET --------
  if (activeTab !== "Diagnosis" && activeTab !== "Lab Testing") {
    setInputNotes("");
  }
}, [activeTab, draftDiagnosis, draftLabTests]);


useEffect(() => {
  const handleOutsideClick = (e) => {
    if (
      prevVisitsOpen &&
      prevPanelRef.current &&
      !prevPanelRef.current.contains(e.target)
    ) {
      setPrevVisitsOpen(false);
    }
  };

  document.addEventListener("mousedown", handleOutsideClick);

  return () => {
    document.removeEventListener("mousedown", handleOutsideClick);
  };
}, [prevVisitsOpen]);


useEffect(() => {
  // when switching visit, clear drafts
  setDraftDiagnosis(null);
  setDraftLabTests(null);
  setDraftPrescriptions([]);
  setActiveTab(null);
  setInputNotes("");
  setEditingDiagId(null);
  setEditingLabId(null);
}, [appt?._id]);


  const loadPatientAppointments = async (pid) => {
    setLoading(true);
    try {
      const res = await fetch(`${API}/api/opdoctor/patient/${encodeURIComponent(pid)}`);
      const list = await res.json();
      setAppointments(list || []);

      if (list && list.length > 0) {
  setAppointments(list);
  setAppt(list[0]);
  setCurrentVisitIndex(0);

        // Load OP/IP toggle from DB patient.patientType
        const dbType = list[0].patient?.patientType;
        setPatientType(dbType === "In Patient" ? "IP" : "OP");

        const v = list[0].vitals || {};
        setVitals({
          temperatureValue: v.temperatureValue || "",
          pulseRate: v.pulseRate || "",
          bloodPressure: v.bloodPressure || "",
          heightValue: v.heightValue || "",
          weightValue: v.weightValue || "",
          symptoms: v.symptoms || [],
        });

        // Diagnosis list from DB (if any)
        setDiagnosisList(list[0].diagnosis || []);
        setLabList(list[0].labTests || []);
        setPrescriptionList(list[0].prescriptions || []);
        setServiceList(list[0].services || []);
      } else {
        setAppt(null);
        setDiagnosisList([]);
      }
    } catch (err) {
      console.error("Load patient appointments:", err);
      setAppt(null);
      setDiagnosisList([]);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="p-8 text-gray-600">Loading...</div>;
  }
  if (!appt) {
    return (
      <div className="p-8">
        <button onClick={() => nav(-1)} className="mb-4 inline-flex items-center gap-2 text-sm text-gray-700">
          <FiArrowLeft /> Back
        </button>
        <div className="bg-white p-6 rounded shadow">No appointment found for patient ID: {patientId}</div>
      </div>
    );
  }

const handleSave = async () => {
  try {
    const uploadedTime = new Date(); // ⭐ single save time

    const payload = {
diagnosis: [
  ...(draftDiagnosis
    ? [{ type: draftDiagnosis.type, uploadedTime }]
    : []),
  ...diagnosisList,
],

labTests: [
  ...(draftLabTests
    ? [{ testName: draftLabTests.testName, uploadedTime }]
    : []),
  ...labList,
],
prescriptions: [
  ...draftPrescriptions.map(({ _id, ...p }) => ({
    ...p,
    uploadedTime,
  })),
  ...prescriptionList,
],

    };

    const res = await fetch(`${API}/api/appointments/${appt._id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) throw new Error("Save failed");

    const updated = await res.json();

    // ✅ refresh saved data
    setDiagnosisList(updated.diagnosis || []);
    setLabList(updated.labTests || []);
    setPrescriptionList(updated.prescriptions || []);

    // ✅ clear drafts
setDraftDiagnosis(null);
setDraftLabTests(null);
    setDraftPrescriptions([]);

    alert("Saved successfully");
  } catch (err) {
    console.error(err);
    alert("Save failed");
  }
};


  const deleteDiagnosis = async (diagId) => {
    if (!confirm("Delete this diagnosis entry?")) return;
    try {
      const res = await fetch(`${API}/api/appointments/${appt._id}/diagnosis/${diagId}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Delete failed");
      const updated = await res.json();
      setDiagnosisList(updated.diagnosis || []);
    } catch (err) {
      console.error("Delete diagnosis", err);
      alert("Failed to delete");
    }
  };

  const openEditDiagnosis = (diag) => {
    setEditDiag({ _id: diag._id, type: diag.type || "", notes: diag.notes || "" });
    setEditDiagOpen(true);
  };

const closeEditDiagnosis = () => {
  setEditDiag({ _id: "", type: "", notes: "" });
  setEditDiagTypeOpen(false);
  setEditDiagSearch("");
  setEditDiagOpen(false);
};
  

  const saveEditedDiagnosis = async () => {
    if (!editDiag.type) return alert("Select diagnosis type");

    try {
      // Create updated diagnosis array (replace the edited item)
      const updated = (diagnosisList || []).map((d) =>
        String(d._id) === String(editDiag._id)
          ? { ...d, type: editDiag.type, notes: editDiag.notes, createdAt: d.createdAt || new Date() }
          : d
      );

      // Send only diagnosis field to backend (updateAppointment will merge)
      const res = await fetch(`${API}/api/appointments/${appt._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ diagnosis: updated }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => null);
        throw new Error(err?.message || "Update failed");
      }

      const updatedAppt = await res.json();

      // update UI list (the controller returns the whole appointment doc)
      setDiagnosisList(updatedAppt.diagnosis || updated);

      closeEditDiagnosis();
    } catch (err) {
      console.error("Save edited diagnosis error:", err);
      alert("Failed to save diagnosis");
    }
  };

const confirmDeleteDiagnosis = async () => {
  if (!deleteDiagId) return;
  try {
    const res = await fetch(`${API}/api/appointments/${appt._id}/diagnosis/${deleteDiagId}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      const err = await res.json().catch(() => null);
      throw new Error(err?.message || "Delete failed");
    }
    const updated = await res.json(); // { diagnosis: [...] }
    setDiagnosisList(updated.diagnosis || []);
    // close modal + clear id
    setDeleteDiagOpen(false);
    setDeleteDiagId(null);
  } catch (err) {
    console.error("Delete diagnosis error:", err);
    alert("Failed to delete");
  }
};


const openEditLabTest = (lab) => {
  setEditLab({ _id: lab._id, testName: lab.testName || "", notes: lab.notes || "" });
  setEditLabOpen(true);
};

const closeEditLabTest = () => {
  setEditLab({ _id: "", testName: "", notes: "" });
  setEditLabTypeOpen(false);
  setEditLabSearch("");
  setEditLabOpen(false);
};


const saveEditedLabTest = async () => {
  if (!editLab.testName) return alert("Select a test");
  try {
    const updatedArray = (labList || []).map((l) =>
      String(l._id) === String(editLab._id) ? { ...l, testName: editLab.testName, notes: editLab.notes, createdAt: l.createdAt || new Date() } : l
    );

    const res = await fetch(`${API}/api/appointments/${appt._id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ labTests: updatedArray }),
    });
    if (!res.ok) {
      const err = await res.json().catch(()=>null);
      throw new Error(err?.message || "Update failed");
    }
    const updatedAppt = await res.json();
    setLabList(updatedAppt.labTests || updatedArray);
    closeEditLabTest();
  } catch (err) {
    console.error("Save edited lab error:", err);
    alert("Failed to save lab test");
  }
};

const confirmDeleteLabTest = async () => {
  if (!deleteLabIdLocal) return;
  try {
    const res = await fetch(`${API}/api/appointments/${appt._id}/lab/${deleteLabIdLocal}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      const err = await res.json().catch(()=>null);
      throw new Error(err?.message || "Delete failed");
    }
    const updated = await res.json();
    setLabList(updated.labTests || []);
    setDeleteLabOpen(false);
    setDeleteLabIdLocal(null);
  } catch (err) {
    console.error("Delete lab error:", err);
    alert("Failed to delete lab test");
  }
};

const resetLabInputs = () => {
  setSelectedLabTest("");
  setLabNotes("");
  setLabTypeOpen(false);
};

const resetPrescriptionInputs = () => {
  setPrescCategory("Tablet");
  setMedicineName("");
  setStrength("");
  setDurationValue("");
  setDurationUnit("");
  setDoseRoutine("");
  setCustomOn(false);
  setCustomPreset("");
  setDoseMorning("");
  setDoseAfternoon("");
  setDoseEvening("");
  setDoseNight("");
};

const combinedDiagnosis = [
  ...(draftDiagnosis ? [draftDiagnosis] : []),
  ...diagnosisList,
];

const combinedLabTests = [
  ...(draftLabTests ? [draftLabTests] : []),
  ...labList,
];

const combinedPrescriptions = [...draftPrescriptions, ...prescriptionList];




const addPrescription = async () => {
  if (!medicineName) return alert("Enter medicine name");

  const payload = {
    category: prescCategory,
    medicineName,
    strength,
duration: {
  days: durationValue,
  timing: durationUnit
},
    routine: doseRoutine,
    custom: customOn ? {
      morning: doseMorning,
      afternoon: doseAfternoon,
      evening: doseEvening,
      night: doseNight
    } : null
  };

  try {
setDraftPrescriptions(prev => [
  {
    category: prescCategory,
    medicineName,
    strength,
    duration: {
      days: durationValue,
      timing: durationUnit,
    },
    routine: doseRoutine,
    custom: customOn
      ? {
          morning: doseMorning,
          afternoon: doseAfternoon,
          evening: doseEvening,
          night: doseNight,
        }
      : null,
  },
  ...prev
]);


resetPrescriptionInputs();

  } catch (err) {
    console.error("addPrescription error:", err);
    alert("Failed to add prescription");
  }
};


const deletePrescriptionFrontend = async (prescId) => {
  if (!confirm("Delete this prescription?")) return;
  try {
    const res = await fetch(`${API}/api/appointments/${appt._id}/prescription/${prescId}`, {
      method: "DELETE"
    });
    if (!res.ok) throw new Error("Delete failed");
    const updated = await res.json();
    setPrescriptionList(updated.prescriptions || []);
  } catch (err) {
    console.error("deletePrescription error:", err);
    alert("Failed to delete prescription");
  }
};

// open Edit modal populated with record
const openEditPrescription = (p) => {
  // normalize duration
  let days = "";
  let timing = "";

  if (typeof p.duration === "string") {
    // backward compatibility
    const parts = p.duration.split("(");
    days = parts[0]?.replace(/\D/g, "") || "";
    timing = parts[1]?.replace(")", "") || "";
  } else if (p.duration && typeof p.duration === "object") {
    days = p.duration.days || "";
    timing = p.duration.timing || "";
  }

  setEditPresc({
    _id: p._id,
    category: p.category || "Tablet",
    medicineName: p.medicineName || "",
    strength: p.strength || "",
    duration: { days, timing },
    routine: p.routine || "",
    custom: p.custom || null,
  });

  setEditPrescOpen(true);
};

// close edit
const closeEditPrescription = () => {
  setEditPresc({
    _id: "",
    category: "Tablet",
    medicineName: "",
    strength: "",
    duration: "",
    routine: "",
    custom: null,
  });
  setEditPrescOpen(false);
};

// save edited prescription
const saveEditedPrescription = async () => {
  if (!editPresc.medicineName) return alert("Enter medicine name");

  try {
    const payload = {
      category: editPresc.category,
      medicineName: editPresc.medicineName,
      strength: editPresc.strength,
duration: {
  days: editPresc.duration?.days || "",
  timing: editPresc.duration?.timing || ""
},
      routine: editPresc.routine,
      custom: editPresc.custom,
    };

    const res = await fetch(`${API}/api/appointments/${appt._id}/prescription/${editPresc._id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const err = await res.json().catch(()=>null);
      throw new Error(err?.message || "Failed to update prescription");
    }
    const updated = await res.json(); // { prescriptions: [...] }
    setPrescriptionList(updated.prescriptions || []);
    closeEditPrescription();
  } catch (err) {
    console.error("saveEditedPrescription error:", err);
    alert("Failed to save prescription");
  }
};

// open delete modal
const openDeletePrescription = (prescId) => {
  setDeletePrescId(prescId);
  setDeletePrescOpen(true);
};

// confirm delete
const confirmDeletePrescription = async () => {
  if (!deletePrescId) return;
  try {
    const res = await fetch(`${API}/api/appointments/${appt._id}/prescription/${deletePrescId}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      const err = await res.json().catch(()=>null);
      throw new Error(err?.message || "Delete failed");
    }
    const updated = await res.json(); // { prescriptions: [...] }
    setPrescriptionList(updated.prescriptions || []);
    setDeletePrescOpen(false);
    setDeletePrescId(null);
  } catch (err) {
    console.error("confirmDeletePrescription error:", err);
    alert("Failed to delete prescription");
  }
};


// helper to map tokens like "½" -> "0.5", "1" -> "1", "2" -> "2"
const tokenToValue = (tok) => {
  if (!tok) return "";
  const t = String(tok).trim();
  if (t === "½" || t === "½" || t === "1/2") return "0.5";
  if (t === "¼") return "0.25";
  // numeric tokens like "1", "2" -> keep
  if (/^\d+(\.\d+)?$/.test(t)) return t;
  // fallback: try to extract numeric part
  const maybeNum = t.match(/[\d\.]+/);
  return maybeNum ? maybeNum[0] : "";
};

// apply preset to the dose state fields (morning/afternoon/evening/night)
const applyPresetToDoseFields = (preset) => {
  const parts = preset.split(/–|-/).map(s => s.trim());

  setDoseMorning(tokenToValue(parts[0] || ""));
  setDoseAfternoon(tokenToValue(parts[1] || ""));
  setDoseEvening(tokenToValue(parts[2] || ""));
  setDoseNight(tokenToValue(parts[3] || ""));
};


// helper for edit modal: set editPresc.custom morning/afternoon/evening/night based on preset
const applyPresetToEditPresc = (preset) => {
  const tokenToValue = (tok) => {
    if (!tok) return "";
    const t = String(tok).trim();
    if (t === "½") return "0.5";
    if (t === "¼") return "0.25";
    if (/^\d+(\.\d+)?$/.test(t)) return t;
    const m = t.match(/[\d\.]+/);
    return m ? m[0] : "";
  };

  const parts = preset.split(/–|-/).map(s => s.trim());

  let m = "", a = "", e = "", n = "";

  if (parts.length === 3) {
    m = tokenToValue(parts[0]);
    a = tokenToValue(parts[1]);
    n = tokenToValue(parts[2]);
    e = "";
  } else {
    m = tokenToValue(parts[0] || "");
    a = tokenToValue(parts[1] || "");
    e = tokenToValue(parts[2] || "");
    n = tokenToValue(parts[3] || "");
  }

  setEditPresc(s => ({
    ...s,
    custom: {
      preset,          // UI only
      morning: m,
      afternoon: a,
      evening: e,
      night: n
    }
  }));
};


const buildDosePattern = (custom) => {
  if (!custom) return "";

  const { morning, afternoon, evening, night } = custom;

  const rawVals = [morning, afternoon, evening, night]
    .filter(v => v !== "" && v != null);

  if (rawVals.length === 0) return "";

  const formatted = rawVals.map(formatDoseValue);

  return `(${formatted.join("–")})`;
};



const formatDoseValue = (v) => {
  if (v === "" || v == null) return "";

  const n = Number(v);

  if (n === 0.25) return "¼";
  if (n === 0.5) return "½";
  if (n === 0.75) return "¾";
  if (n === 1.5) return "1½";
  if (n === 2.5) return "2½";

  // fallback (1, 2, 3, etc.)
  return String(v);
};


const buildEditDosePattern = (custom) => {
  if (!custom) return "";

  const vals = [
    custom.morning,
    custom.afternoon,
    custom.evening,
    custom.night,
  ];

  const cleaned = vals.filter(v => v !== "" && v != null);
  if (cleaned.length === 0) return "";

  return cleaned.map(formatDoseValue).join("–");
};









const addService = async () => {
  if (!serviceName) return alert("Enter service name");

  const res = await fetch(`${API}/api/appointments/${appt._id}/service`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ serviceName, fee: serviceFee }),
  });

  const data = await res.json();
  setServiceList(data.services || []);
  setServiceName("");
  setServiceFee("");
};





const saveEditedService = async () => {
  const updated = serviceList.map(s =>
    s._id === editService._id
      ? { ...s, serviceName: editService.serviceName, fee: editService.fee }
      : s
  );

  const res = await fetch(`${API}/api/appointments/${appt._id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ services: updated }),
  });

  const data = await res.json();
  setServiceList(data.services || updated);
  setEditServiceOpen(false);
};

const updateService = async () => {
  try {
    await fetch(`${API}/services/${editService._id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        serviceName: editService.serviceName,
        fee: editService.fee,
      }),
    });

    setServiceList((prev) =>
      prev.map((s) => (s._id === editService._id ? editService : s))
    );

    setEditServiceOpen(false);
  } catch (err) {
    console.error(err);
  }
};



const confirmDeleteService = async () => {
  try {
    await fetch(`${API}/services/${deleteServiceId}`, {
      method: "DELETE",
    });

    setServiceList((prev) =>
      prev.filter((s) => s._id !== deleteServiceId)
    );

    setDeleteServiceOpen(false);
    setDeleteServiceId(null);
  } catch (err) {
    console.error(err);
  }
};

const totalServiceAmount = serviceList.reduce(
  (sum, s) => sum + Number(s.fee || 0),
  0
);












  // Tab configuration (kept from your earlier code)
  const TAB_DEFS = [
    { key: "Diagnosis", label: "Diagnosis", icon: <TbStethoscope className="text-[15px]" /> },
    { key: "Lab Testing", label: "Lab Testing", icon: <GrTest className="text-[15px]" /> },
    { key: "Prescription", label: "Prescription", icon: <BsPrescription2 className="text-[15px]" /> },
    { key: "Reports", label: "Reports", icon: <GrNotes className="text-[15px]" /> },
    { key: "Services", label: "Services", icon: <TbSettingsPlus className="text-[15px]" /> },
  ];



  // Temp helper to format date/time for ordered list rows
  const fmtDate = (iso) => {
    try {
      const d = new Date(iso);
      return `${d.getDate()} ${d.toLocaleString("en-US", { month: "short" })} ${d.getFullYear()}`;
    } catch {
      return iso;
    }
  };

  const switchToVisit = (visit, index) => {
  setAppt(visit);
  setCurrentVisitIndex(index);

  setDiagnosisList(visit.diagnosis || []);
  setLabList(visit.labTests || []);
  setPrescriptionList(visit.prescriptions || []);
  setServiceList(visit.services || []);

  const v = visit.vitals || {};
  setVitals({
    temperatureValue: v.temperatureValue || "",
    pulseRate: v.pulseRate || "",
    bloodPressure: v.bloodPressure || "",
    heightValue: v.heightValue || "",
    weightValue: v.weightValue || "",
    symptoms: v.symptoms || [],
  });

  const dbType = visit.patient?.patientType;
  setPatientType(dbType === "In Patient" ? "IP" : "OP");
};


  // show previous visits excluding the currently selected appointment (same id or same date)
  const previousVisits = (appointments || []).filter((a) => {
    if (!appt) return true;
    // exclude same appointment id
    if (String(a._id) === String(appt._id)) return false;
    // exclude same calendar date (so current day's appointment doesn't appear)
    const aDate = new Date(a.appointmentDate).toDateString();
    const curDate = new Date(appt.appointmentDate).toDateString();
    return aDate !== curDate;
  });


  const goToPreviousVisit = () => {
  if (currentVisitIndex < appointments.length - 1) {
    const nextIndex = currentVisitIndex + 1;
    switchToVisit(appointments[nextIndex], nextIndex);
  }
};

const goToNextVisit = () => {
  if (currentVisitIndex > 0) {
    const prevIndex = currentVisitIndex - 1;
    switchToVisit(appointments[prevIndex], prevIndex);
  }
};



const isToday = (() => {
  const today = new Date();
  const visitDate = new Date(appt.appointmentDate);

  return (
    today.getFullYear() === visitDate.getFullYear() &&
    today.getMonth() === visitDate.getMonth() &&
    today.getDate() === visitDate.getDate()
  );
})();


  return (
    <div className="min-h-screen bg-[#f5f7fb] px-8 py-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3 text-lg font-semibold text-gray-800">
          <FiArrowLeft className="cursor-pointer" onClick={() => nav(-1)} />
          Registered OP
        </div>

        {/* Token + Type center */}
        <div className="flex-1 flex justify-center">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <span className="text-gray-700 font-medium text-base">Token #</span>
              <span className="px-5 py-2 rounded-full border border-gray-300 text-gray-900 font-semibold text-base bg-white shadow-sm">
                {appt.tokenNo}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-gray-700 font-medium text-base">Type:</span>

              <div className="relative bg-[#e0eaf5] rounded-full flex items-center px-1 py-1">
                <button
                  onClick={() => setPatientType("OP")}
                  className={`px-5 py-2 rounded-full text-sm transition-all ${patientType === "OP" ? "bg-blue-600 text-white shadow-md" : "text-gray-500"}`}
                >
                  OP
                </button>
                <button
                  onClick={() => setPatientType("IP")}
                  className={`px-5 py-2 rounded-full text-sm transition-all ${patientType === "IP" ? "bg-blue-600 text-white shadow-md" : "text-gray-500"}`}
                >
                  IP
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main card */}
      <div className="bg-white border border-[#0073E6] rounded-xl p-6 shadow-sm">
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <FiUser className="text-[#007BFF]" /> Patient Information
        </h2>

        <div className="grid grid-cols-5 gap-6 text-sm text-gray-700 pb-4 border-b border-b-blue-500/30">
          <div>
            <div className="text-gray-500 text-xs">Name</div>
            <div className="font-semibold">{appt.patient.patientName}</div>
          </div>

          <div>
            <div className="text-gray-500 text-xs">Patient ID</div>
            <div className="font-semibold">#{appt.patient.patientId}</div>
          </div>

          <div>
            <div className="text-gray-500 text-xs flex items-center gap-1">
              <CiCalendar /> Age
            </div>
            <div className="font-semibold">{appt.patient.age ? `${appt.patient.age} years` : "-"}</div>
          </div>

          <div>
            <div className="text-gray-500 text-xs">Gender</div>
            <div className="px-4 py-1 bg-blue-100 text-gray-800 rounded-full font-semibold text-sm inline-block">
              {appt.patient.gender || "-"}
            </div>
          </div>

          <div>
            <div className="text-gray-500 text-xs flex items-center gap-1">
              <FiDroplet /> Blood Group
            </div>
            <div className="mt-1 px-4 py-1 bg-white border border-blue-200 text-blue-700 rounded-full font-semibold text-sm inline-block">
              {appt.patient.bloodGroup || "-"}
            </div>
          </div>
        </div>

        {/* Vitals */}
        <div className="mt-6">
          <h3 className="flex items-center gap-2 text-md font-semibold mb-3">
            <FiActivity className="text-[#007BFF]" /> <span className="text-gray-600">VITALS</span>
          </h3>

          <div className="grid grid-cols-5 gap-8">
            {/* Temperature */}
            <div className="flex items-center gap-3">
              <div className="flex items-center">
                <FiThermometer className="text-gray-600 text-xl" />
              </div>
              <div className="flex flex-col leading-tight">
                <span className="text-gray-500 text-xs">Temperature</span>
                <div className="flex items-center gap-2">
                  <span
                    className={`font-semibold text-[15px] ${
                      !vitals.temperatureValue
                        ? "text-gray-400"
                        : Number(vitals.temperatureValue) <= 97.0
                        ? "text-orange-500"
                        : Number(vitals.temperatureValue) <= 99.5
                        ? "text-green-600"
                        : "text-red-600"
                    }`}
                  >
                    {vitals.temperatureValue || "-"}° F
                  </span>

                  {vitals.temperatureValue && Number(vitals.temperatureValue) > 99.5 && (
                    <span className="flex items-center text-red-600 text-xs font-medium px-2 py-[2px]">
                      <MdOutlineSick className="text-sm" />
                      Fever
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Pulse */}
            <div className="flex items-center gap-3">
              <div className="flex items-center">
                <FiHeart className="text-gray-600 text-xl" />
              </div>
              <div className="flex flex-col leading-tight">
                <span className="text-gray-500 text-xs">Pulse</span>
                <span className="font-semibold text-[15px] text-[#2F3A4A]">{vitals.pulseRate || "-"} bpm</span>
              </div>
            </div>

            {/* Blood Pressure */}
            <div className="flex items-center gap-3">
              <div className="flex items-center">
                <FiDroplet className="text-gray-600 text-xl" />
              </div>
              <div className="flex flex-col leading-tight">
                <span className="text-gray-500 text-xs">Blood Pressure</span>
                <span className="font-semibold text-[15px] text-[#2F3A4A]">{vitals.bloodPressure || "-"}</span>
              </div>
            </div>

            {/* Height */}
            <div className="flex items-center gap-3">
              <div className="flex items-center">
                <TbRulerMeasure2 className="text-gray-600 text-xl" />
              </div>
              <div className="flex flex-col leading-tight">
                <span className="text-gray-500 text-xs">Height</span>
                <span className="font-semibold text-[15px] text-[#2F3A4A]">{vitals.heightValue || "-"} cm</span>
              </div>
            </div>

            {/* Weight */}
            <div className="flex items-center gap-3">
              <div className="flex items-center">
                <GiWeightScale className="text-gray-600 text-xl" />
              </div>
              <div className="flex flex-col leading-tight">
                <span className="text-gray-500 text-xs">Weight</span>
                <span className="font-semibold text-[15px] text-[#2F3A4A]">{vitals.weightValue || "-"} kg</span>
              </div>
            </div>
          </div>
        </div>
      </div>



      {/* Diagnosis + previous visits */}
      <div className=" gap-6 mt-6">
      <div >
  




<div className="bg-white border border-[#0073E6] rounded-xl p-4">

  {/* HEADER */}
<div className="flex items-center justify-between mb-4">

  {/* LEFT ARROW */}
  <button
    onClick={goToPreviousVisit}
    disabled={currentVisitIndex >= appointments.length - 1}
    className={`p-2 rounded-full transition
      ${currentVisitIndex >= appointments.length - 1
        ? "text-gray-300 cursor-not-allowed"
        : "text-[#0073E6] hover:bg-blue-50"}
    `}
  >
    <IoIosArrowBack size={20} />
  </button>

  {/* CENTER TITLE + DATE */}
  <div className="flex flex-col items-center">
    <h3 className="font-semibold text-md text-gray-800">
      History
    </h3>
    <span className="text-xs text-gray-500 mt-1">
      {new Date(appt.appointmentDate).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })}
    </span>
  </div>
  
<div className="flex items-center gap-3">
  {/* TODAY BUTTON */}
{!isToday && (
  <button
    onClick={() => switchToVisit(appointments[0], 0)}
    className="
      px-4 py-2 rounded-full text-sm font-medium
      border border-[#0073E6]
      text-[#0073E6]
      hover:bg-blue-50
      transition
    "
  >
    Today
  </button>
)}


  {/* REPORT BUTTON */}
<button
  onClick={() => nav(`/opdoctor/report/${appt._id}`)}
  className="
    px-4 py-2 rounded-full text-sm font-medium
    bg-[#0073E6] text-white
    flex items-center gap-2
    hover:bg-[#005bbd]
    transition
  "
>
  <TbReportAnalytics className="text-lg" />
</button>
</div>

  {/* RIGHT ARROW */}
  <button
    onClick={goToNextVisit}
    disabled={currentVisitIndex === 0}
    className={`p-2 rounded-full transition
      ${currentVisitIndex === 0
        ? "text-gray-300 cursor-not-allowed"
        : "text-[#0073E6] hover:bg-blue-50"}
    `}
  >
    <IoIosArrowForward size={20} />
  </button>

</div>



  {/* ===================== */}
  {/* 1️⃣ LIVE DATA ROW */}
  {/* ===================== */}
<div className="bg-white border border-[#0073E6] rounded-xl p-4 mt-6">
  <div className="grid grid-cols-10 gap-6 relative">

    {/* Vertical Divider */}
    <div className="absolute inset-y-0 left-[40%] w-[2px] bg-[#e5e7eb]" />

    {/* LEFT HALF — Diagnosis & Lab */}
    <div className="col-span-4 pr-4">

      {/* Diagnosis */}
<div className="space-y-6 text-sm">

  {(() => {
    const { saved, drafts } = groupClinicalByTime(
      combinedDiagnosis,
      combinedLabTests
    );

    return (
      <>
        {/* SAVED BLOCKS */}
        {saved.map((grp) => (
          <div key={grp.time}>
            {/* Time Divider */}
            <div className="flex items-center gap-3 my-3">
              <div className="flex-1 h-px bg-gray-300" />
              <span className="text-xs text-gray-500 whitespace-nowrap">
                {formatTime(grp.time)}
              </span>
              <div className="flex-1 h-px bg-gray-300" />
            </div>

            {/* Diagnosis */}
            {grp.diagnosis.length > 0 && (
              <div className="mb-2">
                <div className="font-semibold text-gray-700 mb-1">
                  Diagnosis
                </div>
                <div className="space-y-1">
                  {grp.diagnosis.map((d, i) => (
                    <div
                      key={d._id || i}
                      className="text-gray-700 whitespace-pre-line pl-3"
                    >
                      {d.type}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Lab Testing */}
            {grp.labs.length > 0 && (
              <div>
                <div className="font-semibold text-gray-700 mb-1">
                  Lab Testing
                </div>
                <div className="space-y-1">
                  {grp.labs.map((l, i) => (
                    <div
                      key={l._id || i}
                      className="text-gray-700 whitespace-pre-line pl-3"
                    >
                      {l.testName}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}

        {/* CURRENT (DRAFT) */}
        {(drafts.diagnosis.length > 0 || drafts.labs.length > 0) && (
          <div>
            <div className="flex items-center gap-3 my-3">
              <div className="flex-1 h-px bg-gray-300" />
              <span className="text-xs text-orange-500 whitespace-nowrap">
                Current
              </span>
              <div className="flex-1 h-px bg-gray-300" />
            </div>

            {/* Draft Diagnosis */}
            {drafts.diagnosis.length > 0 && (
              <div className="mb-2">
                <div className="font-semibold text-gray-700 mb-1">
                  Diagnosis
                </div>
                {drafts.diagnosis.map((d, i) => (
                  <div
                    key={d._id || i}
                    className="text-gray-700 whitespace-pre-line pl-3"
                  >
                    {d.type}

                  </div>
                ))}
              </div>
            )}

            {/* Draft Lab */}
            {drafts.labs.length > 0 && (
              <div>
                <div className="font-semibold text-gray-700 mb-1">
                  Lab Testing
                </div>
                {drafts.labs.map((l, i) => (
                  <div
                    key={l._id || i}
                    className="text-gray-700 whitespace-pre-line pl-3"
                  >
                    {l.testName}

                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* EMPTY */}
        {saved.length === 0 &&
          drafts.diagnosis.length === 0 &&
          drafts.labs.length === 0 && (
            <div className="text-gray-400">
              No diagnosis or lab tests added
            </div>
          )}
      </>
    );
  })()}

</div>


    </div>

    {/* RIGHT HALF — Prescription */}
    <div className="col-span-6 pl-4">

      <h4 className="text-sm font-semibold text-gray-800 mb-3">
        Prescription
      </h4>

      <div className="bg-white border border-[#e6eef6] rounded-lg overflow-hidden shadow-sm">
        <table className="min-w-full text-sm text-gray-700">
          <thead className="bg-[#fbfcff]">
            <tr>
              <th className="px-4 py-2 text-center text-xs font-medium text-gray-500">S.No</th>
              <th className="px-4 py-2 text-center text-xs font-medium text-gray-500">Category</th>
              <th className="px-4 py-2 text-center text-xs font-medium text-gray-500">Medicine</th>
              <th className="px-4 py-2 text-center text-xs font-medium text-gray-500">Strength</th>
              <th className="px-4 py-2 text-center text-xs font-medium text-gray-500">Duration</th>
              <th className="px-4 py-2 text-center text-xs font-medium text-gray-500">Routine</th>
            </tr>
          </thead>

<tbody>
  {(() => {
    const { saved, drafts } =
      groupPrescriptionsByTime(combinedPrescriptions);

    let serial = 1;

    return (
      <>
        {/* SAVED BLOCKS */}
        {saved.map((grp) => (
          <React.Fragment key={grp.time}>
            {/* TIME ROW */}
            <tr>
              <td colSpan="6" className="px-4 py-3">
                <div className="flex items-center gap-3">
                  <div className="flex-1 h-px bg-gray-300" />
                  <span className="text-xs text-gray-500 whitespace-nowrap">
                    {formatTime(grp.time)}
                  </span>
                  <div className="flex-1 h-px bg-gray-300" />
                </div>
              </td>
            </tr>

            {/* ROWS */}
            {grp.rows.map((p) => {
              const routineNote = buildDosePattern(p.custom);

              return (
                <tr
                  key={p._id}
                  className="odd:bg-white even:bg-[#fbfdff]"
                >
                  <td className="px-4 py-3 text-center text-xs text-gray-600">
                    {serial++}
                  </td>

<td className="px-4 py-3 text-center">
  <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#eef6ff] text-[#0B74FF]">
    {getCategoryIcon(p.category)}
  </span>
</td>

                  <td className="px-4 py-3 text-center font-medium">
                    {p.medicineName || "-"}
                  </td>

                  <td className="px-4 py-3 text-center">
                    {p.strength || "-"}
                  </td>

                  <td className="px-4 py-3 text-center">
                    {p.duration?.days ? (
                      <>
                        <div className="font-medium">
                          {p.duration.days} Days
                        </div>
                        {p.duration.timing && (
                          <div className="text-xs text-gray-400">
                            {p.duration.timing}
                          </div>
                        )}
                      </>
                    ) : (
                      "-"
                    )}
                  </td>

                  <td className="px-4 py-3 text-center">
                    <div className="font-medium">
                      {p.routine || "-"}
                    </div>
                    {routineNote && (
                      <div className="text-xs text-gray-400 mt-1">
                        {routineNote}
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </React.Fragment>
        ))}

        {/* CURRENT (DRAFT) */}
        {drafts.length > 0 && (
          <>
            <tr>
              <td colSpan="6" className="px-4 py-3">
                <div className="flex items-center gap-3">
                  <div className="flex-1 h-px bg-gray-300" />
                  <span className="text-xs text-orange-500 whitespace-nowrap">
                    Current
                  </span>
                  <div className="flex-1 h-px bg-gray-300" />
                </div>
              </td>
            </tr>

            {drafts.map((p) => {
              const routineNote = buildDosePattern(p.custom);

              return (
                <tr
                  key={p._id || serial}
                  className="bg-[#fffaf5]"
                >
                  <td className="px-4 py-3 text-center text-xs text-gray-600">
                    {serial++}
                  </td>

<td className="px-4 py-3 text-center">
  <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-orange-100 text-orange-600">
    {getCategoryIcon(p.category)}
  </span>
</td>


                  <td className="px-4 py-3 text-center font-medium">
                    {p.medicineName}
                  </td>

                  <td className="px-4 py-3 text-center">
                    {p.strength || "-"}
                  </td>

                  <td className="px-4 py-3 text-center">
                    {p.duration?.days || "-"}
                  </td>

                  <td className="px-4 py-3 text-center">
                    <div className="font-medium">
                      {p.routine || "-"}
                    </div>
                    {routineNote && (
                      <div className="text-xs text-gray-400 mt-1">
                        {routineNote}
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </>
        )}

        {/* EMPTY */}
        {saved.length === 0 && drafts.length === 0 && (
          <tr>
            <td
              colSpan="6"
              className="px-6 py-6 text-center text-gray-400"
            >
              No prescriptions
            </td>
          </tr>
        )}
      </>
    );
  })()}
</tbody>

        </table>
      </div>

    </div>

  </div>
</div>
<br></br>

  {/* ===================== */}
  {/* 2️⃣ TAB BUTTONS */}
  {/* ===================== */}
{currentVisitIndex === 0 && (
  <div className="flex gap-3 mb-4">
    {["Diagnosis", "Lab Testing", "Prescription"].map((tab) => (
      <button
        key={tab}
        onClick={() => setActiveTab(tab)}
        className={`px-5 py-2 rounded-full text-sm border transition-all
          ${activeTab === tab
            ? "bg-blue-600 text-white border-blue-600"
            : "bg-white text-gray-600 border-gray-300 hover:bg-blue-50"
          }`}
      >
        {tab}
      </button>
    ))}
  </div>
)}


  {/* ===================== */}
  {/* 3️⃣ TEXTAREA */}
  {/* ===================== */}
{activeTab && activeTab !== "Prescription" && (
  <>
    <label className="text-sm text-gray-600 block mb-2">
      {activeTab} Notes
    </label>

    <textarea
      value={inputNotes}
      onChange={(e) => setInputNotes(e.target.value)}
      placeholder={`Enter ${activeTab.toLowerCase()} details...`}
      className="w-full min-h-[90px] rounded p-3 text-sm mb-4
                 border border-[#BCE3E8]
                 transition-colors duration-200
                 hover:border-[#0073E6]
                 focus:outline-none focus:border-[#0073E6] focus:ring-1 focus:ring-[#0073E6]/30"
    />

    <div className="flex justify-end">
      <button
onClick={async () => {
  if (!inputNotes) return;

  // -------- DIAGNOSIS --------
  if (activeTab === "Diagnosis") {

    // 🟢 EDIT MODE
    if (editingDiagId && currentVisitIndex !== 0) {
      const updated = diagnosisList.map(d =>
        d._id === editingDiagId ? { ...d, type: inputNotes } : d
      );

      await fetch(`${API}/api/appointments/${appt._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ diagnosis: updated }),
      });

      setDiagnosisList(updated);
    }

    // 🟢 ADD MODE
    else {
setDraftDiagnosis({
  _id: draftDiagnosis?._id || crypto.randomUUID(),
  type: inputNotes,
});


setInputNotes("");
    }

    setEditingDiagId(null);
  }

  // -------- LAB TESTING --------
  if (activeTab === "Lab Testing") {

    if (editingLabId && currentVisitIndex !== 0) {
      const updated = labList.map(l =>
        l._id === editingLabId ? { ...l, testName: inputNotes } : l
      );

      await fetch(`${API}/api/appointments/${appt._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ labTests: updated }),
      });

      setLabList(updated);
    } else {
setDraftLabTests({
  _id: draftLabTests?._id || crypto.randomUUID(),
  testName: inputNotes,
});


setInputNotes("");
    }

    setEditingLabId(null);
  }

  setInputNotes("");
}}

        className="px-8 py-3 bg-blue-600 text-white rounded-full"
      >
        + Add
      </button>
    </div>
  </>
)}


{/* Prescription Box */}
{activeTab === "Prescription" && (
  <div className="col-span-2 bg-white p-5 border border-[#0073E6] rounded-xl">
    <div className="flex items-center gap-3 mb-4">
      <BsPrescription2 className="text-[#007BFF] text-xl" />
      <h3 className="font-semibold text-lg">Prescription</h3>
    </div>

    {/* Category pills */}
{/* Category pills — perfectly centered + smooth switch */}
<div className="w-full flex justify-center">
  <div className="bg-white/60 border border-[#eef6fb] rounded-full px-2 py-1 flex items-center gap-3">

    {[
      { key: "Tablet", Icon: BsCapsule },
      { key: "Syrup", Icon: LuSyringe  },
      { key: "Injection", Icon: TbMedicineSyrup },
    ].map(({ key, Icon }) => {
      const selected = prescCategory === key;

      return (
        <button
          key={key}
          onClick={() => setPrescCategory(key)}
          aria-pressed={selected}
          className={`
            inline-flex items-center gap-2 px-6 py-2 rounded-full text-sm font-medium
            transition-all duration-300 ease-in-out
            ${selected
              ? "bg-white text-gray-900 shadow-sm scale-[1.05]"
              : "text-gray-500 hover:text-gray-700"
            }
          `}
        >
          {/* Icon */}
          <span
            className={`text-[16px] transition-all duration-300 ${
              selected ? "text-[#0B74FF]" : "text-gray-400"
            }`}
          >
            <Icon />
          </span>

          {/* Label */}
          <span>{key}</span>
        </button>
      );
    })}

  </div>
</div>


{/* Medicine / Strength / Duration / Dose Routine */}
{prescCategory === "Injection" ? (
  // Injection: show only Medicine Name + Strength (ml)
  <div className="grid grid-cols-2 gap-4 mt-4">
    <div>
      <label className="block text-xs font-medium text-gray-600 mb-2">Medicine Name</label>
<input
  type="text"
  value={medicineName}
  onChange={(e) => setMedicineName(e.target.value)}
  placeholder="Enter medicine name..."
  className="w-full text-sm px-3 py-2 bg-white input-ui"
/>

    </div>

    <div>
      <label className="block text-xs font-medium text-gray-600 mb-2">Strength (ml)</label>
<input
  type="text"
  value={strength}
  onChange={(e) => setStrength(e.target.value)}
  className="w-full text-sm px-3 py-2 bg-white input-ui"
/>
    </div>
  </div>
) : (
  // Tablet / Syrup: full form (Medicine, Strength, Duration+Timing, Dose Routine)
  <div className="grid grid-cols-2 gap-4 mt-4">
    {/* Medicine Name */}
    <div>
      <label className="block text-xs font-medium text-gray-600 mb-2">Medicine Name</label>
<input
  type="text"
  value={medicineName}
  onChange={(e) => setMedicineName(e.target.value)}
  placeholder="Enter medicine name..."
  className="w-full text-sm px-3 py-2 bg-white input-ui"
/>
    </div>

    {/* Strength */}
    <div>
      <label className="block text-xs font-medium text-gray-600 mb-2">
        Strength <span className="text-xs text-gray-400">({prescCategory === "Syrup" ? "ml" : "mg"})</span>
      </label>
<input
  type="text"
  value={strength}
  onChange={(e) => setStrength(e.target.value)}
  className="w-full text-sm px-3 py-2 bg-white input-ui"
/>

    </div>

    {/* Duration + Timing */}
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div>
        <label className="block text-xs font-medium text-gray-600 mb-2">Duration</label>
<input
  type="text"
  value={durationValue}
  onChange={(e) => setDurationValue(e.target.value)}
  className="w-full text-sm px-3 py-2 bg-white input-ui"
/>

      </div>

<div className="relative" ref={timingDropdownRef}>
  <label className="block text-xs font-medium text-gray-600 mb-2">
    Timing
  </label>

  {/* Button */}
  <button
    type="button"
    onClick={() => setTimingOpen((s) => !s)}
    className={`w-full text-left rounded-md px-3 py-2 flex items-center justify-between
      border border-[#BCE3E8]
      transition-colors duration-200
      hover:border-[#0073E6]
      focus:outline-none focus:border-[#0073E6] focus:ring-1 focus:ring-[#0073E6]/30
      ${!durationUnit ? "text-gray-300" : "text-gray-700"}
    `}
  >
    <span className="text-sm">
      {durationUnit || "Select timing..."}
    </span>
    <IoIosArrowDown className="text-gray-400 text-sm" />
  </button>

  {/* Dropdown */}
  {timingOpen && (
    <div
      className="absolute z-40 mt-1 w-full bg-white rounded shadow
                 border border-[#BCE3E8]"
    >
      {[
        "Before Meals",
        "After Meals",
        "With Meals",
        "Empty Stomach",
        "Bedtime",
      ].map((opt) => (
        <div
          key={opt}
          className="px-3 py-2 text-sm cursor-pointer
                     hover:bg-[#f0f6ff]"
          onClick={() => {
            setDurationUnit(opt);
            setTimingOpen(false);
          }}
        >
          {opt}
        </div>
      ))}
    </div>
  )}
</div>

    </div>

    {/* Dose Routine */}
<div className="relative" ref={doseRoutineDropdownRef}>
  <label className="block text-xs font-medium text-gray-600 mb-2">
    Dose Routine
  </label>

  {/* Button */}
  <button
    type="button"
    onClick={() => setDoseRoutineOpen((s) => !s)}
    className={`w-full text-left px-3 py-2 bg-white rounded-md
      flex items-center justify-between input-ui
      ${!doseRoutine ? "text-gray-300" : "text-gray-700"}
    `}
  >
    <span className="text-sm">
      {doseRoutine || "Select routine..."}
    </span>
    <IoIosArrowDown className="text-gray-400 text-sm" />
  </button>

  {/* Dropdown */}
  {doseRoutineOpen && (
    <div
      className="absolute z-40 mt-1 w-full bg-white rounded-md shadow
                 border border-[#BCE3E8]"
    >
      {[
        "Once Daily",
        "Twice Daily",
        "Thrice Daily",
        "Four Times Daily",
        "As Needed",
      ].map((opt) => (
        <div
          key={opt}
          className="px-3 py-2 text-sm cursor-pointer
                     hover:bg-[#f0f6ff]"
          onClick={() => {
            setDoseRoutine(opt);
            setDoseRoutineOpen(false);
          }}
        >
          {opt}
        </div>
      ))}
    </div>
  )}
</div>


  </div>
)}

{prescCategory !== "Injection" && (
  <>
    {/* Custom switch */}
    <div className="flex items-center gap-3 mt-3">
      {/* Switch + label */}
      <button
        type="button"
        onClick={() => setCustomOn(!customOn)}
        className="flex items-center gap-2 select-none"
      >
        {/* Switch */}
        <span
          className={`relative inline-block h-5 w-10 rounded-full transition-colors duration-200 ${
            customOn ? "bg-blue-500" : "bg-gray-300"
          }`}
        >
          <span
            className={`absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-white shadow transition-all duration-200 ${
              customOn ? "translate-x-5" : ""
            }`}
          />
        </span>

        {/* Label */}
        <span className="text-sm font-medium text-gray-700">Custom</span>
      </button>
{/* Presets */}
  {customOn && (
    <div className="flex items-center gap-3 ml-4">

{[
  "½–½–½",
  "1–1–1",
  "2–2–2",
  "½–½–½–½",
  "1–1–1–1",
  "2–2–2–2",
].map((p) => (
  <button
    key={p}
    onClick={() => applyPresetToDoseFields(p)}
    className={`px-4 py-1.5 rounded-full text-sm font-medium border transition 
      ${customPreset === p
        ? "bg-blue-300 text-white border-blue-600"
        : "bg-[#f4f9ff] text-gray-700 border-[#dce8f7] hover:bg-blue-50"
      }`}
  >
    {p}
  </button>
))}


    </div>
  )}
    </div>

    {/* custom morning/afternoon/evening/night controls */}
{customOn && (
  <div className="grid grid-cols-4 gap-3 mt-3">

    {/* Morning */}
    <div>
      <label className="flex items-center gap-2 text-xs text-gray-600 mb-1">
        <LuSunrise className="text-[#0073E6]" />
        Morning
      </label>
      {/* <select
        value={doseMorning}
        onChange={(e) => setDoseMorning(e.target.value)}
        className="w-full text-sm rounded px-2 py-2 border border-[#EDF0F3] bg-white 
                   focus:outline-none focus:ring-2 focus:ring-[#0073E6]"
      > */}
<select
  value={doseMorning}
  onChange={(e) => {
    setDoseMorning(e.target.value);
    setCustomPreset(""); // 🔥 UNDO preset
  }}
  className="w-full text-sm rounded px-2 py-2 border border-[#EDF0F3] bg-white 
                   focus:outline-none focus:ring-2 focus:ring-[#0073E6]"
>
        {DOSE_OPTIONS.map(opt => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
    </div>

    {/* Afternoon */}
    <div>
      <label className="flex items-center gap-2 text-xs text-gray-600 mb-1">
        <LuSun className="text-[#0073E6]" />
        Afternoon
      </label>
      <select
        value={doseAfternoon}
        onChange={(e) => {
    setDoseAfternoon(e.target.value);
    setCustomPreset(""); // 🔥 UNDO preset
  }}
        className="w-full text-sm rounded px-2 py-2 border border-[#EDF0F3] bg-white 
                   focus:outline-none focus:ring-2 focus:ring-[#0073E6]"
      >
        {DOSE_OPTIONS.map(opt => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
    </div>

    {/* Evening */}
    <div>
      <label className="flex items-center gap-2 text-xs text-gray-600 mb-1">
        <LuSunset className="text-[#0073E6]" />
        Evening
      </label>
      <select
        value={doseEvening}
        onChange={(e) => {
    setDoseEvening(e.target.value);
    setCustomPreset(""); // 🔥 UNDO preset
  }}
        className="w-full text-sm rounded px-2 py-2 border border-[#EDF0F3] bg-white 
                   focus:outline-none focus:ring-2 focus:ring-[#0073E6]"
      >
        {DOSE_OPTIONS.map(opt => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
    </div>

    {/* Night */}
    <div>
      <label className="flex items-center gap-2 text-xs text-gray-600 mb-1">
        <BsCloudMoonFill className="text-[#0073E6]" />
        Night
      </label>
      <select
        value={doseNight}
        onChange={(e) => {
    setDoseNight(e.target.value);
    setCustomPreset(""); // 🔥 UNDO preset
  }}
        className="w-full text-sm rounded px-2 py-2 border border-[#EDF0F3] bg-white 
                   focus:outline-none focus:ring-2 focus:ring-[#0073E6]"
      >
        {DOSE_OPTIONS.map(opt => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
    </div>

  </div>
)}
  </>
)}

    {/* Buttons half/half row */}
    <div className="grid grid-cols-2 gap-4 mt-6">
      <button onClick={addPrescription} className="w-full bg-blue-600 text-white py-3 rounded-full">+ Add</button>
      <button onClick={resetPrescriptionInputs} className="w-full border py-3 rounded-full">Reset</button>
    </div>


  </div>
)}



</div>
</div>



{/* ================= SIDE SHOW ME BUTTON ================= */}
<button
  onClick={() => setPrevVisitsOpen(true)}
  className="
    fixed right-0 top-1/2 -translate-y-1/2
    z-40
    bg-[#0073E6] text-white
    px-3 py-4
    rounded-l-lg
    flex items-center gap-2
    shadow-lg
    hover:bg-[#005bbd]
    transition-all
  "
>
  <FaHistory className="text-lg" />
</button>
{/* ================= PREVIOUS VISITS SLIDE PANEL ================= */}
<div
  ref={prevPanelRef}
  className={`
    fixed right-0 top-1/2 -translate-y-1/2
    h-[70vh] w-[420px]
    bg-white border border-[#0073E6] rounded-l-xl
    shadow-2xl z-50
    transform transition-transform duration-300 ease-in-out
    ${prevVisitsOpen ? "translate-x-0" : "translate-x-full"}
  `}
>
  {/* Header */}
  <div className="flex items-center justify-between p-4 ">
    <div className="flex items-center gap-2">
      <FaHistory className="text-[#0073E6]" />
      <h3 className="font-semibold text-md">Previous Visits</h3>
    </div>

    <button
      onClick={() => setPrevVisitsOpen(false)}
      className="text-sm text-blue-600 hover:underline"
    >
      Close
    </button>
  </div>

  {/* Content (YOUR EXISTING CODE) */}
  <div className="p-4 overflow-y-auto h-[calc(100%-56px)]">
    
    {/* 🔽 PASTE YOUR EXISTING PREVIOUS VISITS JSX HERE 🔽 */}
    <div className="space-y-3">
      {previousVisits.length === 0 ? (
        <div className="text-sm text-gray-500">No previous visits</div>
      ) : (
        previousVisits.map((a) => {
          const d = new Date(a.appointmentDate);
          const day = String(d.getDate()).padStart(2, "0");
          const month = d.toLocaleString("en-US", { month: "short" });
          const year = d.getFullYear();

          const pType =
            a.patient?.patientType && /in/i.test(a.patient.patientType)
              ? "IP"
              : "OP";

          const pTypeColor =
            pType === "OP"
              ? "bg-[#0B74FF] text-white"
              : "bg-white text-gray-800 border border-gray-200";

          const testsCount =
            a.labTests?.length ??
            a.tests?.length ??
            a.diagnosis?.length ??
            0;

          return (
            <div
              key={a._id}
              className="rounded-lg p-3 flex items-center justify-between gap-4 border border-[#0073E6]"
              style={{ backgroundColor: "rgba(163,163,163,0.08)" }}
            >
              <div className="flex items-center gap-4">
                <div className="flex flex-col items-center justify-center w-14 h-14 rounded-lg bg-white/50">
                  <div className="text-lg font-bold -mb-1">{day}</div>
                  <div className="text-xs text-gray-500">{month}</div>
                  <div className="text-xs text-gray-500">{year}</div>
                </div>

<div>
  <div
    className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${pTypeColor}`}
  >
    {pType}
  </div>

  <div className="text-xs text-gray-500 mt-1">
    {testsCount > 0 ? `${testsCount} tests` : ""}
  </div>
</div>
              </div>

<button
  onClick={() => {
    switchToVisit(a, appointments.findIndex(v => v._id === a._id));
    setPrevVisitsOpen(false);
  }}
  className="
    px-4 py-2 text-sm rounded-md
    border border-gray-300
    bg-[#F5FBFF]
    text-gray-700
    hover:bg-[#E9F6FF]
  "
>
  View
</button>

            </div>
          );
        })
      )}
    </div>
  </div>
</div>



      </div>

      {/* Tabs (full row, 5 columns)
      <div className="mt-6">
        <div className="grid grid-cols-5 gap-3">
          {TAB_DEFS.map((t) => (
            <button
              key={t.key}
              onClick={() => setActiveTab(t.key)}
              className={`flex items-center justify-center gap-2 px-4 py-2 rounded-full text-sm border w-full ${
                activeTab === t.key ? "bg-blue-600 text-white border-blue-600 shadow-sm" : "bg-white text-gray-600 border-gray-300 hover:bg-blue-50"
              }`}
            >
              {t.icon}
              <span>{t.label}</span>
            </button>
          ))}
        </div>
      </div> */}

      {/* footer buttons */}
      <div className="flex justify-end gap-3 mt-6">
        <button onClick={() => nav(-1)} className="px-6 py-2 border rounded-md">Cancel</button>
        <button onClick={handleSave} className="px-6 py-2 bg-blue-600 text-white rounded-md">Save</button>
      </div>
      






{/* View All Previous Visits Modal */}
{viewAllOpen && (
  <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 bg-black/40">
    <div className="w-full max-w-3xl bg-white rounded-xl shadow-lg
                    h-[70vh] flex flex-col">

      {/* Header (fixed) */}
      <div className="flex items-center justify-between p-4 ">
        <h3 className="text-lg font-semibold">Previous Visits</h3>
        <button
          onClick={() => setViewAllOpen(false)}
          className="px-4 py-2 text-sm rounded-md bg-[#0073E6] text-white hover:bg-[#005bbd]"
        >
          Close
        </button>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {previousVisits.length === 0 ? (
          <div className="text-center text-gray-500 py-6">
            No previous visits found.
          </div>
        ) : (
          previousVisits.map((a) => {
            const d = new Date(a.appointmentDate);
            const dateLabel = `${d.getDate()} ${d.toLocaleString("en-US", {
              month: "short",
            })} ${d.getFullYear()}`;

            return (
<div
  key={a._id}
  className="flex items-center justify-between gap-4 p-3 border border-[#0073E6] rounded-md bg-[#fafcff]"
>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 flex-wrap">
                    <div className="text-sm font-medium">{dateLabel}</div>
                    <div className="text-xs text-gray-500">• {a.status}</div>
                    <div className="text-xs text-gray-500">
                      Token:{" "}
                      <span className="font-semibold text-gray-700">
                        {a.tokenNo}
                      </span>
                    </div>
                  </div>

                  <div className="text-sm text-gray-600 mt-1">
                    {a.doctor?.doctorName
                      ? `${a.doctor.doctorName} (${a.doctor.department || "—"})`
                      : "Doctor not assigned"}
                  </div>

                  {a.notes && (
                    <div className="text-sm text-gray-500 mt-1 truncate">
                      {a.notes}
                    </div>
                  )}
                </div>

                <div className="flex-shrink-0">
                  <button className="flex items-center gap-2 text-blue-600 text-sm">
                    <FiEye /> View
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  </div>
)}








    </div>
  );
}






