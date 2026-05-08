// D:\WebX-Clinic-Management-Backend\backend\controllers\patientController.js
import Patient from "../models/Patient.js";
import Appointment from "../models/Appointment.js";
import Counter from "../models/Counter.js";

const pad4 = (n) => n.toString().padStart(4, "0");

// Helper: get current seq; if counter missing, initialize it from Patient.count()
async function getOrInitSeq() {
  let c = await Counter.findOne({ key: "patient" });
  if (!c) {
    const count = await Patient.countDocuments(); // e.g. 4
    c = await Counter.findOneAndUpdate(
      { key: "patient" },
      { $set: { seq: count } }, // seq becomes 4
      { upsert: true, new: true }
    );
  }
  return c.seq; // current sequence number (not yet incremented)
}

export const getNextPatientId = async (_req, res) => {
  try {
    const currentSeq = await getOrInitSeq();  // e.g. 4
    const nextSeq = currentSeq + 1;           // -> 5
    const id = `PT${pad4(nextSeq)}`;          // PT0005
    res.json({ nextId: id });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

export const createPatient = async (req, res) => {
  try {
    // 1) Ensure counter exists and is in sync at least with count
    await getOrInitSeq();

    // 2) Now increment to reserve the next number
    const c = await Counter.findOneAndUpdate(
      { key: "patient" },
      { $inc: { seq: 1 } },
      { new: true }
    );
    const patientId = `PT${pad4(c.seq)}`;

    const {
      status,
      patientName,
      dob,
      gender,
      bloodGroup,
      maritalStatus,
      mobile,
      email,
      address,
      patientType,
      doctorId,
      doctorName,
      doctorPhoto,
      department,
      appointmentDate,
      slot,
      discretion,
      reason,
    } = req.body;


    // compute age at save time (keeps list snappy)
    const birth = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;

const p = await Patient.create({
  status,
  patientId,
  patientName,
  dob: birth,
  age,
  gender,
  bloodGroup,
  maritalStatus,
  mobile,
  email,
  address,
  patientType,
  doctorId,
  doctorName,
  doctorPhoto,
  department,
  appointmentDate,
  slot,
  
  reason: reason || [],   // ⭐ MUST BE HERE ⭐
  
  lastVisit: appointmentDate,
  discretion,
});



    res.status(201).json(p);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
};

export const listPatients = async (req, res) => {
  const sort = req.query.sort === "oldest" ? { createdAt: 1 } : { createdAt: -1 };
  const patients = await Patient.find().sort(sort);
  res.json(patients);
};

export const getCounts = async (_req, res) => {
  const count = await Patient.countDocuments();
  res.json({ count });
};

export const getPatient = async (req, res) => {
  const p = await Patient.findById(req.params.id);
  if (!p) return res.status(404).json({ message: "Not found" });
  res.json(p);
  console.log("Doctor Photo:", r.doctorPhoto);
};

export const updatePatient = async (req, res) => {
  try {
    const p = await Patient.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!p) return res.status(404).json({ message: "Not found" });

    // ⭐ NEW: UPDATE all appointments for this patient
await Appointment.updateMany(
  { "patient.patientId": p.patientId },
  {
    $set: {
      "patient.patientName": p.patientName,
      "patient.mobile": p.mobile,
      "patient.patientType": p.patientType,
      reason: req.body.reason || []
    }
  }
);

    res.json(p);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
};


export const deletePatient = async (req, res) => {
  const p = await Patient.findByIdAndDelete(req.params.id);
  if (!p) return res.status(404).json({ message: "Not found" });
  res.json({ ok: true });
};
