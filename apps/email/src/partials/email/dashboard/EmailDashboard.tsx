import React from "react";

interface StatisticItemProps {
  label: string;
  value: string;
  valueColor?: string;
}

interface DashboardCardProps {
  title: string;
  stats: StatisticItemProps[];
}
interface DashboardData {
  title: string;
  stats: StatisticItemProps[];
}

const StatisticItem: React.FC<StatisticItemProps> = ({ label, value, valueColor = "text-blue-600" }) => (
  <div className="flex justify-between items-center py-2">
    <span className="text-gray-600 dark:text-gray-400">{label}</span>
    <span className={`font-medium ${valueColor}`}>{value}</span>
  </div>
);

const DashboardCard: React.FC<DashboardCardProps> = ({ title, stats }) => (
  <div className="rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-sm">
    <div className="border-b border-gray-200 dark:border-gray-700 p-4">
      <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">
        {title}
      </h3>
    </div>
    <div className="p-4 space-y-2">
      {stats.map((stat, index) => (
        <StatisticItem
          key={index}
          label={stat.label}
          value={stat.value}
          valueColor={stat.valueColor}
        />
      ))}
    </div>
  </div>
);

const EmailDashboard: React.FC = () => {
  const dashboardData: DashboardData[] = [
    {
      title: "Email Statistics",
      stats: [
        { label: "Total Sent", value: "1,234" },
        { label: "Total Received", value: "2,567" },
        { label: "Spam Detected", value: "123" },
      ]
    },
    {
      title: "System Status",
      stats: [
        { label: "Server Status", value: "Online", valueColor: "text-green-500" },
        { label: "CPU Usage", value: "45%" },
        { label: "Memory Usage", value: "60%" },
      ]
    },
    {
      title: "User Activity",
      stats: [
        { label: "Active Users", value: "45" },
        { label: "New Users (Today)", value: "5" },
        { label: "Total Users", value: "150" },
      ]
    }
  ];

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
        Dashboard
      </h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {dashboardData.map((card, index) => (
          <DashboardCard
            key={index}
            title={card.title}
            stats={card.stats}
          />
        ))}
      </div>
    </div>
  );
};

export default EmailDashboard;