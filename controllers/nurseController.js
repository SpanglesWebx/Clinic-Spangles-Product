import Nurse from "../models/Nurse.js";
import Counter from "../models/Counter.js";

const pad4 = (n) => n.toString().padStart(4, "0");

async function getOrInitSeq() {
  let c = await Counter.findOne({ key: "nurse" });
  if (!c) {
    const count = await Nurse.countDocuments();
    c = await Counter.findOneAndUpdate(
      { key: "nurse" },
      { $set: { seq: count } },
      { upsert: true, new: true }
    );
  }
  return c.seq;
}

export const getNextNurseId = async (_req, res) => {
  try {
    const current = await getOrInitSeq();
    res.json({ nextId: `NR${pad4(current + 1)}` });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

const calcAge = (dob) => {
  const birth = new Date(dob);
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
  return age;
};

function parseMaybeJSON(val, fallback) {
  if (val == null) return fallback;
  try {
    return typeof val === "string" ? JSON.parse(val) : val;
  } catch {
    return fallback;
  }
}

// ===== CREATE =====
export const createNurse = async (req, res) => {
  try {
    await getOrInitSeq();
    const c = await Counter.findOneAndUpdate(
      { key: "nurse" },
      { $inc: { seq: 1 } },
      { new: true }
    );
    const nurseId = `NR${pad4(c.seq)}`;

    const b = req.body;
    const doc = {
      nurseId,
      nurseName: b.nurseName,
      dob: new Date(b.dob),
      age: calcAge(b.dob),
      gender: b.gender,
      maritalStatus: b.maritalStatus,
      registrationNo: b.registrationNo,
      designation: b.designation,
      joiningDate: new Date(b.joiningDate),
      staffType: b.staffType,
      jobType: b.jobType,
      mobile: b.mobile,
      email: b.email,
      address: b.address,
      workingTimings: parseMaybeJSON(b.workingTimings, []),
      education: parseMaybeJSON(b.education, []),
      experience: parseMaybeJSON(b.experience, []),
      totalExperience: b.totalExperience,
      status: b.status || "Active",
    };

    if (req.file) {
      doc.profileImage = `uploads/NurseImages/${req.file.filename}`;
    }

    const created = await Nurse.create(doc);
    res.status(201).json(created);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
};

// ===== LIST =====
export const listNurses = async (req, res) => {
  const sort = req.query.sort === "oldest" ? { createdAt: 1 } : { createdAt: -1 };
  const rows = await Nurse.find().sort(sort).select("-profileImage.data");
  res.json(rows);
};

// ===== COUNT =====
export const getCounts = async (_req, res) => {
  const count = await Nurse.countDocuments();
  res.json({ count });
};

// ===== GET ONE =====
export const getNurse = async (req, res) => {
  const n = await Nurse.findById(req.params.id);
  if (!n) return res.status(404).json({ message: "Not found" });
  res.json(n);
};

// ===== UPDATE =====
export const updateNurse = async (req, res) => {
  try {
    const b = req.body;
    const updates = {
      nurseName: b.nurseName,
      dob: b.dob ? new Date(b.dob) : undefined,
      gender: b.gender,
      maritalStatus: b.maritalStatus,
      registrationNo: b.registrationNo,
      designation: b.designation,
      joiningDate: b.joiningDate ? new Date(b.joiningDate) : undefined,
      staffType: b.staffType,
      jobType: b.jobType,
      mobile: b.mobile,
      email: b.email,
      address: b.address,
      workingTimings: parseMaybeJSON(b.workingTimings, undefined),
      education: parseMaybeJSON(b.education, undefined),
      experience: parseMaybeJSON(b.experience, undefined),
      totalExperience: b.totalExperience,
      status: b.status,
    };

    if (updates.dob) updates.age = calcAge(updates.dob);

    if (req.file) {
      updates.profileImage = `uploads/NurseImages/${req.file.filename}`;
    } else if (b.removeImage === "true") {
      await Nurse.findByIdAndUpdate(req.params.id, { $unset: { profileImage: 1 } }, { new: true });
      const fresh = await Nurse.findById(req.params.id);
      return res.json(fresh);
    }

    Object.keys(updates).forEach((k) => updates[k] === undefined && delete updates[k]);
    const n = await Nurse.findByIdAndUpdate(req.params.id, updates, { new: true });
    if (!n) return res.status(404).json({ message: "Not found" });
    res.json(n);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
};

// ===== DELETE =====
export const deleteNurse = async (req, res) => {
  const n = await Nurse.findByIdAndDelete(req.params.id);
  if (!n) return res.status(404).json({ message: "Not found" });
  res.json({ ok: true });
};
