import React from "react";

interface PageHeaderProps {
    isFromTemplate?: boolean;
    children: React.ReactNode;
}

const PageHeader = ({ isFromTemplate = false, children }: PageHeaderProps) => {
    return (
        <div className={`mb-6 p-4 border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 flex items-center justify-between px-4 rounded-3xl ${isFromTemplate ? 'py-6' : 'py-5'}`}>
            {children}
        </div>
    );
};

export default PageHeader
