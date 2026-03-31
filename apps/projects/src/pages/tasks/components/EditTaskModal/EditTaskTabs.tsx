import React from 'react';
import { motion } from "framer-motion";

export interface TabItem {
    id: string;
    label: string;
    icon?: React.ReactNode;
}

interface EditTaskTabsProps {
    tabs: TabItem[];
    activeTab: string;
    onTabChange: (tabId: string) => void;
}

const EditTaskTabs: React.FC<EditTaskTabsProps> = ({
    tabs,
    activeTab,
    onTabChange
}) => {
    return (
        <div className="mb-6">
            <div className="flex items-center gap-1 p-1 bg-gray-100/70 dark:bg-gray-800/50 rounded-lg relative">
                {/* Animated background for active tab */}
                <motion.div
                    className="absolute h-[calc(100%-8px)] top-1 rounded-md bg-white dark:bg-gray-700 shadow-sm z-0"
                    initial={false}
                    animate={{
                        width: `calc(100% / ${tabs.length} - 4px)`,
                        left: `calc((100% / ${tabs.length}) * ${tabs.findIndex(tab => tab.id === activeTab)} + 2px)`,
                    }}
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                />

                {/* Tab buttons */}
                {tabs.map((tab) => (
                    <button
                        key={tab.id}
                        className={`relative z-10 flex-1 px-4 py-2.5 text-sm font-medium rounded-md transition-colors duration-200 ${activeTab === tab.id
                                ? 'text-blue-600 dark:text-blue-400'
                                : 'text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-gray-100'
                            }`}
                        onClick={() => onTabChange(tab.id)}
                    >
                        <div className="flex items-center justify-center gap-2">
                            {tab.icon}
                            {tab.label}
                        </div>
                    </button>
                ))}
            </div>
        </div>
    );
};

export default EditTaskTabs;