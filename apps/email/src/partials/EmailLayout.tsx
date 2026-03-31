import React, { useState } from "react";
import { Outlet } from "react-router-dom";
import EmailSidebar from "./email/EmailSidebar";
import EmailHeader from "./email/EmailHeader";

const EmailLayout = () => {
  const [emailSidebarOpen, setEmailSidebarOpen] = useState(true);

  return (
    <div className="flex bg-gray-50 dark:bg-slate-900 h-[94vh]"
    >
      <EmailSidebar
        emailSidebarOpen={emailSidebarOpen}
        setEmailSidebarOpen={setEmailSidebarOpen}
      />
      <div className="flex-1 flex flex-col overflow-hidden">
        <EmailHeader />
        <main className="flex-1 overflow-y-auto p-4">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default EmailLayout;
