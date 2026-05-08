import React from "react";
import { TbBellCheck } from "react-icons/tb";
<link
  href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap"
  rel="stylesheet"
/>

function Header() {
  return (
    <header className="flex items-center justify-end px-6 py-3 bg-white shadow-md sticky top-0 z-10 border-b border-gray-200">

      {/* Right side icons */}
      <div className="flex items-center gap-4">
        {/* Notification Bell */}
        <button
          className="bg-white p-2 rounded-md border border-gray-200 hover:bg-blue-50 hover:border-blue-100 transition shadow-sm"
          title="Notifications"
        >
          <TbBellCheck className=" text-lg transition" />
        </button>

        {/* Profile */}
        <div className="flex items-center">
          <img
            
            alt="Profile"
            className="w-9 h-9 rounded-full border border-gray-300 dark:border-gray-700 cursor-pointer hover:ring-2 hover:ring-blue-400 transition"
          />
        </div>
      </div>
    </header>
  );
}

export default Header;
