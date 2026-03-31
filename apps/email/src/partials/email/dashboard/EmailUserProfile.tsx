import { useState } from "react";

import EditUser from "../EditUser";

type TabName = "Edit User";
type TabContent = {
  [key in TabName]: React.ReactNode;
};

const EmailUserProfile = () => {
  const [activeTab, setActiveTab] = useState<TabName>("Edit User");

  // Tab content mapping
  const tabs: TabContent = {
    "Edit User": <EditUser />,
  };

  return (
    <div className="min-h-screen  ">
      {/* Header Tabs */}
      <div className="border-b pb-4 mb-6 p-6 ">
        <ul className="flex space-x-6 text-placeholderText">
          {Object.keys(tabs).map((tab) => (
            <li
              key={tab}
              className={`cursor-pointer pb-2 ${
                activeTab === tab
                  ? "border-b-2 border-blue-500 text-text font-semibold"
                  : ""
              }`}
              onClick={() => setActiveTab(tab as TabName)}
            >
              {tab}
            </li>
          ))}
        </ul>
      </div>

      {/* Active Tab Content */}
      <div className="">{tabs[activeTab]}</div>
    </div>
  );
};

export default EmailUserProfile;
