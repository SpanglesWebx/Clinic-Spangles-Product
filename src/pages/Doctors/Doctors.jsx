import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { FaEllipsisV } from "react-icons/fa";
import { IoChevronDownOutline } from "react-icons/io5";


import { TbSquareRoundedPlus, TbSortDescending2  } from "react-icons/tb";
import { FiEye, FiEdit } from "react-icons/fi";
import { FaRegTrashAlt } from "react-icons/fa";

const API = import.meta.env.VITE_API_URL;

export default function Doctors(){
  const [sort, setSort] = useState("newest");
  const [rows, setRows] = useState([]);
  const [count, setCount] = useState(0);
  const [openRow, setOpenRow] = useState(null);
  const [openSort, setOpenSort] = useState(false);
  const sortRef = useRef();
  const [search, setSearch] = useState("");

  const filteredRows = rows.filter((r) => {
  const q = search.toLowerCase();

  return (
    r.doctorId.toLowerCase().includes(q) ||
    r.doctorName.toLowerCase().includes(q)
  );
});

  useEffect(()=>{
    const h = (e)=>{ if (sortRef.current && !sortRef.current.contains(e.target)) setOpenSort(false); };
    document.addEventListener("mousedown", h);
    return ()=>document.removeEventListener("mousedown", h);
  },[]);

  const load = async () => {
    const [list, c] = await Promise.all([
      fetch(`${API}/api/doctors?sort=${sort}`).then(r=>r.json()),
      fetch(`${API}/api/doctors/count`).then(r=>r.json()),
    ]);
    setRows(list);
    setCount(c.count || list.length);
  };
  useEffect(()=>{ load(); }, [sort]);

  const handleDelete = async (id) => {
    if(!confirm("Delete this doctor?")) return;
    await fetch(`${API}/api/doctors/${id}`, { method: "DELETE" });
    load();
  };

  const expYears = (exp=[]) => exp.reduce((t,e)=>t+(Number(e.years)||0),0);

  return (
    <div className="bg-[#f7f8fa] min-h-screen px-8 py-6">
      <div className="flex items-center justify-between mb-1">
        <h1 className="text-2xl font-semibold text-gray-800">Doctors</h1>
        <Link to="/doctors/new" className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm px-4 py-2 rounded-md">
          <TbSquareRoundedPlus className="text-lg" /> New Doctor
        </Link>
      </div>

      <div className="text-sm text-gray-500 mb-6">
        <Link to="/" className="hover:text-blue-600">Home</Link> » <span className="text-gray-700 font-medium">Doctors</span>
      </div>

      <div className="bg-white shadow-sm border border-[#d6e4ff] p-5">
        <div className="flex items-center justify-between border-b border-[#d6e4ff] pb-3 mb-4">
          <div className="flex items-center gap-4">
  <h2 className="text-lg font-semibold text-gray-800">
    Total Doctors{" "}
    <span className="ml-2 bg-red-600 text-white text-xs px-2 py-0.5 rounded-full">
      {filteredRows.length}
    </span>
  </h2>

  {/* SEARCH BOX */}
  <input
    type="text"
    placeholder="Search Doctor ID / Name..."
    value={search}
    onChange={(e) => setSearch(e.target.value)}
    className="border border-gray-300 rounded-md px-3 py-2 text-sm w-64 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
  />
</div>


          <div className="relative" ref={sortRef}>
            <button onClick={()=>setOpenSort(!openSort)} className="flex items-center gap-2 border border-gray-300 bg-white text-gray-800 text-sm px-3 py-2 rounded-md hover:border-blue-400">
              <TbSortDescending2 className="text-black text-lg" />
              <span className="font-medium">Sort By : {sort==="newest"?"Newest":"Oldest"}</span>
              <IoChevronDownOutline className="text-gray-500 text-sm" />
            </button>
            {openSort && (
              <div className="absolute right-0 mt-1 w-40 bg-white border border-gray-200 rounded-md shadow-lg z-10">
                {["newest","oldest"].map(s=>(
                  <button key={s} onClick={()=>{setSort(s);setOpenSort(false);}}
                    className={`block w-full text-left px-4 py-2 hover:bg-[#f0f6ff] ${sort===s?"font-semibold text-gray-900":""}`}>
                    {s==="newest"?"Newest":"Oldest"}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full text-sm text-gray-700 border border-[#d6e4ff] border-collapse">
            <thead className="bg-[#f0f6ff]">
              <tr>
                <th className="px-6 py-3 text-left font-semibold">Doctor ID</th>
                <th className="px-6 py-3 text-left font-semibold">Doctor Name</th>
                <th className="px-6 py-3 text-left font-semibold">Department</th>
                <th className="px-6 py-3 text-left font-semibold">Qualification</th>
                <th className="px-6 py-3 text-left font-semibold">Total Experience</th>
                {/* <th className="px-6 py-3 text-left font-semibold">Total Appointments</th> */}
                <th className="px-6 py-3 text-left font-semibold">Status</th>
                <th className="px-3 py-3 text-right"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#d6e4ff]">
              {filteredRows.map(r => (
                <tr key={r._id} className="hover:bg-[#f9fbff]">
                  <td className="px-6 py-3 font-mono">#{r.doctorId}</td>
                  <td className="px-6 py-3 flex items-center gap-3">
{/* <img
  src={r.profileImage ? `${API}/${r.profileImage}` : "/no-image.png"}
  onError={(e) => (e.currentTarget.style.display = "none")}
  alt={r.doctorName}
  className="w-9 h-9 rounded-full object-cover"
/> */}

                    <span className="font-semibold">{r.doctorName}</span>
                  </td>
                  <td className="px-6 py-3">{r.department}</td>
                  <td className="px-6 py-3">
                    {r.education && r.education.length > 0
                      ? r.education.map((e) => e.qualification).filter(Boolean).join(", ")
                      : "-"}
                  </td>
                  <td className="px-6 py-3">{r.totalExperience || "-"}</td>
                  {/* <td className="px-6 py-3"></td> */}
                  <td className="px-6 py-3">
                    <span className={`text-xs px-3 py-1 rounded-full font-medium ${r.status==="Active"?"bg-green-100 text-green-700":"bg-red-100 text-red-700"}`}>
                      {r.status}
                    </span>
                  </td>
<td className="px-3 py-3 text-right relative">

  {/* MENU BUTTON ALWAYS VISIBLE */}
  <button
    onClick={() => setOpenRow(openRow === r._id ? null : r._id)}
    className="p-2 rounded hover:bg-gray-100 text-gray-600"
  >
    <FaEllipsisV />
  </button>

  {/* DROPDOWN */}
  {openRow === r._id && (
    <div className="absolute right-0 mt-2 w-35 rounded-md border border-gray-200 bg-white shadow-md z-10">

      {/* View Details → ALWAYS SHOW */}
      <Link
        to={`/doctors/${r._id}`}
        className="flex items-center gap-3 px-4 py-2 hover:bg-[#f0f6ff] text-gray-700"
      >
        <FiEye className="text-gray-600 text-[15px]" />
        <span>View Details</span>
      </Link>

      {/* Edit → ONLY SHOW IF ACTIVE */}
      {r.status === "Active" && (
        <Link
          to={`/doctors/${r._id}/edit`}
          className="flex items-center gap-3 px-4 py-2 hover:bg-[#f0f6ff] text-gray-700"
        >
          <FiEdit className="text-gray-600 text-[15px]" />
          <span>Edit</span>
        </Link>
      )}

    </div>
  )}
</td>

                </tr>
              ))}
              {!rows.length && (
                <tr><td colSpan={7} className="px-6 py-8 text-center text-gray-500">No doctors found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}




























// import React, { useEffect, useState, useRef } from "react";
// import { Link } from "react-router-dom";
// import { FaEllipsisV, FaUserMd } from "react-icons/fa";
// import { TbSquareRoundedPlus } from "react-icons/hi";
// import { MdOutlineSort } from "react-icons/md";
// import { IoChevronDownOutline } from "react-icons/io5";

// const API = import.meta.env.VITE_API_URL;

// export default function Doctors() {
//   const [sort, setSort] = useState("newest");
//   const [rows, setRows] = useState([]);
//   const [count, setCount] = useState(0);
//   const [openSort, setOpenSort] = useState(false);
//   const [openRow, setOpenRow] = useState(null);
//   const sortRef = useRef();

//   useEffect(() => {
//     const handleClickOutside = (e) => {
//       if (sortRef.current && !sortRef.current.contains(e.target)) {
//         setOpenSort(false);
//       }
//     };
//     document.addEventListener("mousedown", handleClickOutside);
//     return () => document.removeEventListener("mousedown", handleClickOutside);
//   }, []);

//   const load = async () => {
//     const [listRes, countRes] = await Promise.all([
//       fetch(`${API}/api/doctors?sort=${sort}`).then((r) => r.json()),
//       fetch(`${API}/api/doctors/count`).then((r) => r.json()),
//     ]);
//     setRows(listRes);
//     setCount(countRes.count || listRes.length);
//   };

//   useEffect(() => {
//     load();
//   }, [sort]);

//   const handleDelete = async (id) => {
//     if (!confirm("Delete this doctor?")) return;
//     await fetch(`${API}/api/doctors/${id}`, { method: "DELETE" });
//     load();
//   };

//   const fmt = (d) => (d ? new Date(d).toLocaleDateString("en-GB") : "-");

//   return (
//     <div className="bg-[#f7f8fa] min-h-screen px-8 py-6">
//       <div className="flex items-center justify-between mb-1">
//         <h1 className="text-2xl font-semibold text-gray-800">Doctors</h1>
//         <Link
//           to="/doctors/new"
//           className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm px-4 py-2 rounded-md shadow-sm"
//         >
//           <TbSquareRoundedPlus className="text-lg" />
//           Add New Doctor
//         </Link>
//       </div>

//       <div className="text-sm text-gray-500 mb-6">
//         <Link to="/" className="hover:text-blue-600">Home</Link> »{" "}
//         <span className="text-gray-700 font-medium">Doctors</span>
//       </div>

//       <div className="bg-white shadow-sm border border-[#d6e4ff] p-5 min-h-[70vh]">
//         <div className="-mx-5 px-5 flex items-center justify-between border-b border-[#d6e4ff] pb-3 mb-4">
//           <h2 className="text-lg font-semibold text-gray-800">
//             Total Doctors{" "}
//             <span className="ml-2 bg-red-600 text-white text-xs px-2 py-0.5 rounded-full">
//               {count}
//             </span>
//           </h2>

//           <div className="relative" ref={sortRef}>
//             <button
//               onClick={() => setOpenSort(!openSort)}
//               className="flex items-center gap-2 border border-gray-300 bg-white text-gray-800 text-sm px-3 py-2 rounded-md hover:border-blue-400 transition-colors"
//             >
//               <MdOutlineSort className="text-blue-500 text-lg" />
//               <span className="font-medium">
//                 Sort By : {sort === "newest" ? "Newest" : "Oldest"}
//               </span>
//               <IoChevronDownOutline className="text-gray-500 text-sm" />
//             </button>

//             {openSort && (
//               <div className="absolute right-0 mt-1 w-40 bg-white border border-gray-200 rounded-md shadow-lg z-10">
//                 {["newest", "oldest"].map((type) => (
//                   <button
//                     key={type}
//                     onClick={() => {
//                       setSort(type);
//                       setOpenSort(false);
//                     }}
//                     className={`block w-full text-left px-4 py-2 text-gray-700 hover:bg-[#f0f6ff] ${
//                       sort === type ? "font-semibold text-blue-600" : ""
//                     }`}
//                   >
//                     {type === "newest" ? "Newest" : "Oldest"}
//                   </button>
//                 ))}
//               </div>
//             )}
//           </div>
//         </div>

//         {/* Table */}
//         <div className="overflow-x-auto">
//           <table className="min-w-full text-sm text-gray-700 border border-[#d6e4ff] border-collapse">
//             <thead className="bg-[#f0f6ff] text-gray-700 border-b border-[#d6e4ff]">
//               <tr>
//                 <th className="px-6 py-3 text-left font-semibold">Doctor ID</th>
//                 <th className="px-6 py-3 text-left font-semibold">Name</th>
//                 <th className="px-6 py-3 text-left font-semibold">Department</th>
//                 <th className="px-6 py-3 text-left font-semibold">Specialist</th>
//                 <th className="px-6 py-3 text-left font-semibold">Mobile</th>
//                 <th className="px-6 py-3 text-left font-semibold">Status</th>
//                 <th className="px-3 py-3 text-right"></th>
//               </tr>
//             </thead>
//             <tbody className="divide-y divide-[#d6e4ff]">
//               {rows.map((r) => (
//                 <tr key={r._id} className="hover:bg-[#f9fbff] transition-all">
//                   <td className="px-6 py-3 font-mono text-gray-800">#{r.doctorId}</td>
//                   <td className="px-6 py-3 flex items-center gap-3">
//                     {r.image ? (
//                       <img src={`data:${r.image.contentType};base64,${r.image.data}`} alt="" className="w-9 h-9 rounded-full object-cover" />
//                     ) : (
//                       <FaUserMd className="text-gray-400 text-2xl" />
//                     )}
//                     <span className="font-semibold text-gray-800 capitalize">{r.name}</span>
//                   </td>
//                   <td className="px-6 py-3">{r.department}</td>
//                   <td className="px-6 py-3">{r.specialist}</td>
//                   <td className="px-6 py-3">{r.mobile}</td>
//                   <td className="px-6 py-3">
//                     <span className={`text-xs px-3 py-1 rounded-full font-medium ${
//                       r.status === "Working" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
//                     }`}>
//                       {r.status}
//                     </span>
//                   </td>
//                   <td className="px-3 py-3 text-right relative">
//                     <button
//                       onClick={() => setOpenRow(openRow === r._id ? null : r._id)}
//                       className="p-2 rounded hover:bg-gray-100 text-gray-600"
//                     >
//                       <FaEllipsisV />
//                     </button>
//                     {openRow === r._id && (
//                       <div className="absolute right-3 mt-2 w-40 rounded-md border border-gray-100 bg-white shadow-lg z-10">
//                         <Link to={`/doctors/${r._id}`} className="block px-4 py-2 text-center hover:bg-gray-50 text-gray-700">View Details</Link>
//                         <Link to={`/doctors/${r._id}/edit`} className="block px-4 py-2 text-center hover:bg-gray-50 text-gray-700">Edit</Link>
//                         <button onClick={() => handleDelete(r._id)} className="w-full px-4 py-2 text-center hover:bg-gray-50 text-gray-700">Delete</button>
//                       </div>
//                     )}
//                   </td>
//                 </tr>
//               ))}
//               {!rows.length && (
//                 <tr><td className="px-6 py-8 text-center text-gray-500" colSpan={8}>No doctors found.</td></tr>
//               )}
//             </tbody>
//           </table>
//         </div>
//       </div>
//     </div>
//   );
// }
