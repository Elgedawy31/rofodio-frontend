import type React from 'react';

interface CustomTabsProps {
  tabs: any;
  activeTab: string;
  onChange: (id: string) => void;
  children: React.ReactNode;
}

function CustomTabs({ tabs, activeTab, onChange, children }: CustomTabsProps) {
  return (
    <div className="w-full rounded-lg ">
      <div className="">
        <div className="flex relative  mb-10">
          {tabs.map((tab: any) => (
            <div
              key={tab.id}
              onClick={() => onChange(tab?.id)}
              className={`relative bg-transparent cursor-pointer px-6 py-4 text-sm font-medium transition-all duration-300 ease-in-out
                ${activeTab === tab.id ? 'text-orange-600' : 'dark:text-gray-100 text-gray-800 hover:dark:text-gray-200 hover:text-gray-700'}
              `}>
              {tab.label}
              <div
                className={`absolute bottom-0 left-0 w-full h-0.5 transform transition-all duration-300 ease-in-out
                  ${activeTab === tab.id ? 'bg-orange-600 scale-x-100 opacity-100' : 'scale-x-0 opacity-0'}
                `}
              />
            </div>
          ))}
        </div>
      </div>
      <div className="animate-fadeIn">{children}</div>
    </div>
  );
}

export default CustomTabs;
