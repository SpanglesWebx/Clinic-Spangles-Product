// D:\WebX-Clinic-Management-Backend\backend\server.js
import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import mongoose from "mongoose";
import patientRoutes from "./routes/patientRoutes.js";
import doctorRoutes from "./routes/doctorRoutes.js";
import nurseRoutes from "./routes/nurseRoutes.js";
import appointmentRoutes from "./routes/appointmentRoutes.js";
import opnurseRoutes from "./routes/opnurseRoutes.js";
import opdoctorRoutes from "./routes/opdoctorRoutes.js"
import doctorDepartmentRoutes from "./routes/doctorDepartmentRoutes.js";
import stockRoutes from "./routes/stockRoutes.js";
// import stockCategoryRoutes from "./routes/stockCategoryRoutes.js";
import stockMasterRoutes from "./routes/stockMasterRoutes.js";
import nonBillStockRoutes from "./routes/nonBillStockRoutes.js";
import supplierRoutes from "./routes/supplierRoutes.js";
import purchaseRoutes from "./routes/purchaseRoutes.js";


dotenv.config();
const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use("/uploads", express.static("uploads"));
// app.use("/uploads", express.static("backend/uploads"));

mongoose
  .connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.log(err));

app.get("/", (_req, res) => res.send("WebX Backend Running!"));
app.use("/api/patients", patientRoutes);
app.use("/api/doctors", doctorRoutes);
app.use("/api/nurses", nurseRoutes);
app.use("/api/appointments", appointmentRoutes);
app.use("/api/opnurses", opnurseRoutes);
app.use("/api/opdoctor", opdoctorRoutes);
app.use("/api/doctor-departments", doctorDepartmentRoutes);
app.use("/api/stocks", stockRoutes);
// app.use("/api/stock-categories", stockCategoryRoutes);
app.use("/api/stock-master", stockMasterRoutes);
app.use("/api/non-bill-stocks", nonBillStockRoutes);
app.use("/api/suppliers", supplierRoutes);
app.use("/api/purchases", purchaseRoutes);



app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
