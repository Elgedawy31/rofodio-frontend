import React from 'react';
import { Card, CardBody, CardHeader } from '@heroui/react';
import DateRangeSelector from '../../../shared/ui/DateRangeSelector';
import { FileText, AlertTriangle, CheckCircle, Clock } from 'lucide-react';

export interface BillingStat {
  id: string;
  label: string;
  value: number;
  type: 'invoices' | 'pending' | 'overdue' | 'paid';
}

interface BillingSummaryProps {
  stats: BillingStat[];
  title?: string;
  showDateFilter?: boolean;
  handleRangeChange?: (range: { startDate: string; endDate: string }) => void;
}

export const BillingSummary: React.FC<BillingSummaryProps> = ({ stats, title = 'Billing Summary', showDateFilter = true, handleRangeChange }) => {
  const getStatIcon = (type: string) => {
    switch (type) {
      case 'invoices':
        return (
          <div className="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-900/20 flex items-center justify-center">
            <FileText className="w-5 h-5 text-blue-600" />
          </div>
        );
      case 'pending':
        return (
          <div className="w-10 h-10 rounded-lg bg-yellow-100 dark:bg-yellow-900/20 flex items-center justify-center">
            <Clock className="w-5 h-5 text-yellow-600" />
          </div>
        );
      case 'overdue':
        return (
          <div className="w-10 h-10 rounded-lg bg-red-100 dark:bg-red-900/20 flex items-center justify-center">
            <AlertTriangle className="w-5 h-5 text-red-600" />
          </div>
        );
      case 'paid':
        return (
          <div className="w-10 h-10 rounded-lg bg-green-100 dark:bg-green-900/20 flex items-center justify-center">
            <CheckCircle className="w-5 h-5 text-green-600" />
          </div>
        );
      default:
        return (
          <div className="w-10 h-10 rounded-lg bg-gray-100 dark:bg-gray-900/20 flex items-center justify-center">
            <FileText className="w-5 h-5 text-gray-600" />
          </div>
        );
    }
  };

  return (
    <Card className="dark:bg-gray-800/50">
      <CardHeader className="flex justify-between items-center">
        <h2 className="text-2xl font-semibold">{title}</h2>
        {showDateFilter && <DateRangeSelector onChange={handleRangeChange} />}
      </CardHeader>
      <CardBody>
        <div className="grid grid-cols-2 gap-4">
          {stats.map(stat => (
            <div key={stat.id} className="flex items-center gap-4 p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
              {getStatIcon(stat.type)}
              <div className="">
                <div className="text-2xl font-bold text-gray-900 dark:text-white">{stat.value}</div>
                <div className="text-sm text-gray-500 dark:text-gray-400">{stat.label}</div>
              </div>
            </div>
          ))}
        </div>

        {stats.length === 0 && (
          <div className="text-center py-8">
            <p className="text-gray-500 dark:text-gray-400">No billing data available</p>
          </div>
        )}
      </CardBody>
    </Card>
  );
};
