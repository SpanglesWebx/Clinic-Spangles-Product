import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { FaStethoscope } from "react-icons/fa";
import WebxLogo from "../assets/WEBX LOGO.jpg";
import {
  TbCalendarTime,
  TbUsersGroup,
  TbSettings,
} from "react-icons/tb";
import { LuArrowLeftToLine, LuArrowRightFromLine } from "react-icons/lu";
import { MdOutlineLocalPharmacy } from "react-icons/md";
import { FiUsers } from "react-icons/fi";
import {
  IoChevronForwardOutline,
  IoChevronDownOutline,
} from "react-icons/io5";

import DoctorDepartmentModal from "../pages/Settings/DoctorDepartmentModal.jsx";
import { useNavigate } from "react-router-dom";
export default function Sidebar({
  collapsed,
  setCollapsed,
  hover,
  setHover,
}) {
  const [openMenu, setOpenMenu] = useState("");
  const [openDeptModal, setOpenDeptModal] = useState(false);

  const location = useLocation();
  const expanded = hover || !collapsed;
  const navigate = useNavigate();

  const menuGroups = [
    {
      title: "Healthcare",
      items: [
        { path: "/patients", label: "Patients", icon: <FiUsers /> },
        { path: "/doctors", label: "Doctors", icon: <FaStethoscope /> },
        { path: "/opnurse", label: "OP Nurse", icon: <FaStethoscope /> },
        { path: "/opdoctor", label: "OP Doctor", icon: <FaStethoscope /> },
        { path: "/appointments", label: "Appointments", icon: <TbCalendarTime /> },
        {
          label: "Pharmacy",
          icon: <MdOutlineLocalPharmacy />,
          children: [
            {
              label: "Prescriptions",
              onClick: () => navigate("/pharmacy/prescriptions"),
            },
            {
              label: "Sales Bill",
              onClick: () => navigate("/pharmacy/sales-bill"),
            },
            {
              label: "Stocks",
              onClick: () => navigate("/pharmacy/stocks"),
            },
            {
              label: "Non-Bill Stocks",
              onClick: () => navigate("/pharmacy/non-bill-stocks"),
            },
            {
              label: "Suppliers",
              onClick: () => navigate("/pharmacy/suppliers"),
            },
            {
              label: "Purchase",
              onClick: () => navigate("/pharmacy/purchase"),
            },
            {
              label: "Expiry List",
              onClick: () => navigate("/pharmacy/expiry-list"),
            },
          ],
        },
      ],
    },
    {
      title: "Manage",
      items: [
        { path: "/nurses", label: "Nurses", icon: <TbUsersGroup /> },
        {
          label: "Settings",
          icon: <TbSettings />,
          children: [
            {
              label: "Doctor Department",
              onClick: () => setOpenDeptModal(true),
            },
          ],
        },
      ],
    },
  ];

  return (
    <>
      {/* SIDEBAR */}
      <div
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
        className={`${
          expanded ? "w-64" : "w-20"
        } fixed left-0 top-0 h-screen bg-[#0b0b0f] border-r border-gray-800 text-gray-300 transition-all duration-300 flex flex-col z-40`}
      >
        {/* HEADER */}
<div className="p-4 flex items-center justify-center relative">
  
  {/* Logo + Text (CENTERED) */}
  <div className="flex flex-col items-center gap-1">
    <img
      src={WebxLogo}
      alt="WEBX Logo"
      className="w-12 h-12 transition-all duration-300"
    />

    {expanded && (
      <span className="text-white font-semibold text-sm tracking-wide">
        PRODUCT BY WEBX
      </span>
    )}
  </div>

  {/* Collapse Button (RIGHT, BUT CLOSE) */}
  {expanded && (
    <button
      onClick={() => setCollapsed(!collapsed)}
      className="absolute right-4 top-4 bg-white text-black p-1.5 rounded-md"
    >
      {collapsed ? <LuArrowRightFromLine /> : <LuArrowLeftToLine />}
    </button>
  )}
</div>


        {/* MENU */}
        <div
          className={`flex-1 overflow-y-auto ${
            expanded ? "px-4 py-3" : "py-3"
          }`}
        >
          {menuGroups.map((group, i) => (
            <div key={i} className="mb-4">
              {expanded && (
                <p className="text-xs text-gray-500 uppercase mb-2 font-semibold">
                  {group.title}
                </p>
              )}

              <div className="flex flex-col space-y-1">
                {group.items.map((item, idx) => {
                  const isOpen = openMenu === item.label;

                  // SETTINGS WITH CHILDREN
                  if (item.children) {
                    return (
                      <div key={idx}>
                        <button
                          type="button"
                          onClick={() =>
                            setOpenMenu(isOpen ? "" : item.label)
                          }
                          className={`w-full flex items-center gap-3 px-3 py-2 rounded-md transition-all
                          ${
                            isOpen
                              ? "bg-gray-800 text-white"
                              : "hover:bg-gray-800"
                          }
                          ${!expanded ? "justify-center" : ""}`}
                        >
                          {item.icon}
                          {expanded && (
                            <>
                              <span>{item.label}</span>
                              <span className="ml-auto">
                                {isOpen ? (
                                  <IoChevronDownOutline />
                                ) : (
                                  <IoChevronForwardOutline />
                                )}
                              </span>
                            </>
                          )}
                        </button>

                        {expanded && isOpen && (
                          <div className="ml-7 mt-1 flex flex-col space-y-1">
                            {item.children.map((sub, sIdx) => (
                              <button
                                key={sIdx}
                                onClick={sub.onClick}
                                className="text-left text-gray-300 hover:text-blue-400 text-sm"
                              >
                                • {sub.label}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  }

                  // NORMAL LINKS
                  return (
                    <Link
                      key={idx}
                      to={item.path}
                      className={`flex items-center gap-3 px-3 py-2 rounded-md transition-all
                        ${
                          location.pathname === item.path
                            ? "bg-blue-600 text-white"
                            : "hover:bg-gray-800"
                        }
                        ${!expanded ? "justify-center" : ""}`}
                    >
                      {item.icon}
                      {expanded && <span>{item.label}</span>}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* MODAL */}
      <DoctorDepartmentModal
        open={openDeptModal}
        onClose={() => setOpenDeptModal(false)}
      />
    </>
  );
}
