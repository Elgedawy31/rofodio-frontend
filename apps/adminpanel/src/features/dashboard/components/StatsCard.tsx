import React from 'react';
import { Card, CardBody } from '@heroui/react';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface StatsCardProps {
  title: string;
  value: string | number;
  icon?: React.ReactNode;
  trend?: {
    value: string;
    isPositive: boolean;
  };
  secondaryValue?: string;
  color?: 'default' | 'primary' | 'secondary' | 'success' | 'warning' | 'danger';
  className?: string;
  isWide?: boolean;
}

export const StatsCard: React.FC<StatsCardProps> = ({ title, value, icon, trend, secondaryValue, color = 'default', className = '' }) => {
  return (
    <Card className={`bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-sm ${className}`}>
      <CardBody className="p-6">
        {/* Top row: Title and Trend/Secondary Value */}
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-base font-[600] text-gray-700 dark:text-gray-300">{title}</h3>
          <div className="flex items-center gap-2">
            {trend && (
              <div
                className={`flex items-center gap-1 px-2 py-1 rounded-full ${
                  trend.isPositive ? 'bg-[#E7F8F2] dark:bg-green-900/20 text-green-600' : 'bg-red-50 dark:bg-red-900/20 text-red-600'
                }`}>
                {trend.isPositive ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                <span className="text-sm font-[500]">{trend.value}</span>
              </div>
            )}
            {secondaryValue && (
              <span className="text-sm font-[500] text-green-600 bg-[#E7F8F2] dark:bg-green-900/20 px-2 py-1 rounded-full">{secondaryValue}</span>
            )}
          </div>
        </div>

        {/* Bottom row: Icon and Value */}
        <div className="flex items-center  gap-6">
          {icon && (
            <div
              className={`p-2.5 rounded-full ${
                color === 'success'
                  ? 'bg-green-100 dark:bg-green-900/20 text-green-600'
                  : color === 'primary'
                    ? 'bg-blue-100 dark:bg-blue-900/20 text-blue-600'
                    : color === 'danger'
                      ? 'bg-red-100 dark:bg-red-900/20 text-red-600'
                      : 'bg-blue-100 dark:bg-blue-900/20 text-blue-600'
              }`}>
              {icon}
            </div>
          )}
          <div className="text-4xl font-bold text-gray-900 dark:text-white">{value}</div>
        </div>
      </CardBody>
    </Card>
  );
};
