import mongoose from "mongoose";

const supplierSchema = new mongoose.Schema(
  {
    supplierCode: {
      type: String,
      unique: true,
      required: true,
    },

    supplierName: {
      type: String,
      required: true,
    },

    dlNumber: String,
    tinNumber: String,
    gstNumber: String,
    panNumber: String,

    phone: {
      type: String,
      required: true,
    },
    email: String,

    address: String,
  },
  { timestamps: true }
);

export default mongoose.model("Supplier", supplierSchema);
