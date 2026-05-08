import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import Layout from "./components/Layout";

import Dashboard from "./pages/Dashboard/Dashboard.jsx";

import Patients from "./pages/Patients/Patients.jsx";
import AddPatient from "./pages/Patients/AddPatient.jsx";
import ViewPatient from "./pages/Patients/ViewPatient";
import EditPatient from "./pages/Patients/EditPatient";

import Doctors from "./pages/Doctors/Doctors.jsx";
import AddDoctor from "./pages/Doctors/AddDoctor.jsx";
import ViewDoctor from "./pages/Doctors/ViewDoctor.jsx";
import EditDoctor from "./pages/Doctors/EditDoctor.jsx";


import Nurses from "./pages/nurses/nurses.jsx";
import Addnurse from "./pages/nurses/Addnurse.jsx";
import Editnurse from "./pages/Nurses/EditNurse.jsx";
import ViewNurse from "./pages/Nurses/ViewNurse.jsx";


import Appointments from "./pages/Appointments/Appointments.jsx";
import AddAppointment from "./pages/Appointments/AddAppointment.jsx";
import EditAppointment from "./pages/Appointments/EditAppointment.jsx";
import ViewAppointment from "./pages/Appointments/ViewAppointment.jsx";


import OPNurse from "./pages/OPNurse/OPNurse.jsx";
import AddOPNurse from "./pages/OPNurse/AddOPNurse.jsx";
import ViewOPNurse from "./pages/OPNurse/ViewOPNurse.jsx";

import OPDoctor from "./pages/OPDoctor/OPDoctor.jsx";
import ViewOPDoctor from "./pages/OPDoctor/ViewOPDoctor.jsx";
import VisitReport from "./pages/OPDoctor/VisitReport";

import DoctorDepartmentModal from "./pages/Settings/DoctorDepartmentModal.jsx";

import PharmacyStocks from "./pharmacy/Stocks/stocks.jsx";
import AddStock from "./pharmacy/Stocks/AddStock.jsx";
import ViewStock from "./pharmacy/Stocks/ViewStock";
import EditStock from "./pharmacy/Stocks/EditStock";

import NonBillStocks from "./pharmacy/Non-BillStocks/NonBillStocks";
import AddNonBillStock from "./pharmacy/Non-BillStocks/AddNonBillStock";
import ViewNonBillStock from "./pharmacy/Non-BillStocks/ViewNonBillStock";

import Suppliers from "./pharmacy/Suppliers/Suppliers";
import AddSupplier from "./pharmacy/Suppliers/AddSupplier";
import ViewSupplier from "./pharmacy/Suppliers/ViewSupplier";
import EditSupplier from "./pharmacy/Suppliers/EditSupplier";

import Purchase from "./pharmacy/Purchase/Purchase";
import AddPurchase from "./pharmacy/Purchase/AddPurchase";





function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Dashboard />} />

        <Route path="/patients" element={<Patients />} />
        <Route path="/patients/new" element={<AddPatient />} />
        <Route path="/patients/:id" element={<ViewPatient />} />
        <Route path="/patients/:id/edit" element={<EditPatient />} />


        <Route path="/Doctors" element={<Doctors />} />
        <Route path="/Doctors/new" element={<AddDoctor />} />
        <Route path="/Doctors/:id" element={<ViewDoctor />} />
        <Route path="/Doctors/:id/edit" element={<EditDoctor />} />


        <Route path="/nurses" element={<Nurses />} />
        <Route path="/nurses/new" element={<Addnurse />} />
        <Route path="/nurses/:id" element={<ViewNurse />} />
        <Route path="/nurses/:id/edit" element={<Editnurse />} />


        <Route path="/Appointments" element={<Appointments />} />
        <Route path="/Appointments/new" element={<AddAppointment />} />
        <Route path="/Appointments/:id" element={<ViewAppointment />} />
        <Route path="/Appointments/:id/edit" element={<EditAppointment />} />

        <Route path="/opnurse" element={<OPNurse />} />
        <Route path="/opnurse/new" element={<AddOPNurse />} />
        <Route path="/opnurse/:id" element={<ViewOPNurse />} />

        <Route path="/opdoctor" element={<OPDoctor />} />
        <Route path="/opdoctor/:id" element={<ViewOPDoctor />} />
        <Route path="/opdoctor/report/:appointmentId" element={<VisitReport />} />

        <Route path="/DoctorDepartmentModal/:id" element={<DoctorDepartmentModal />} />

        <Route path="/pharmacy/stocks" element={<PharmacyStocks />} />
        <Route path="/pharmacy/stocks/add" element={<AddStock />} />
        <Route path="/pharmacy/stocks/:id" element={<ViewStock />} />
        <Route path="/pharmacy/stocks/edit/:id" element={<EditStock />} />

        <Route path="/pharmacy/non-bill-stocks" element={<NonBillStocks />} />
        <Route path="/pharmacy/non-bill-stocks/add" element={<AddNonBillStock />} />
        <Route path="/pharmacy/non-bill-stocks/view/:id" element={<ViewNonBillStock />} />

        <Route path="/pharmacy/suppliers" element={<Suppliers />} />
        <Route path="/pharmacy/suppliers/add" element={<AddSupplier />} />
        <Route path="/pharmacy/suppliers/:id" element={<ViewSupplier />} />
        <Route path="/pharmacy/suppliers/edit/:id" element={<EditSupplier />} />

        <Route path="/pharmacy/purchase" element={<Purchase />} />
        <Route path="/pharmacy/purchase/add" element={<AddPurchase />} />


        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}

export default App;
