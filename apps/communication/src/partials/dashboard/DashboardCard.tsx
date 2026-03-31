import React from 'react';

const DashboardCard = ({ children,
  className = ""
}: {
  children: React.ReactNode;
  section: string;
  title: string;
  count: number;
  icon: string;
  description: string;
  className?: string;
}) => {

  return (
    <div
      className={`bg-[#FCFCFD] dark:bg-[#1F2937] rounded-xl   group transition-all duration-200  ${className}`}
    > {children}
    </div>
  );
};

export default DashboardCard;