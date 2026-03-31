import React from 'react';
import { Card, CardBody } from '@heroui/react';
import { Building2, AlertTriangle } from 'lucide-react';

interface InvoiceCardProps {
  workspaceName: string;
  planName: string;
  amount: string;
  dueDate: string;
  isOverdue?: boolean;
  className?: string;
}

export const InvoiceCard: React.FC<InvoiceCardProps> = ({ workspaceName, amount, dueDate, isOverdue = false, className = '' }) => {
  return (
    <Card className={`dark:bg-gray-800/50 border dark:border-gray-600 ${isOverdue ? 'border-red-200 dark:border-red-900' : ''} ${className}`}>
      <CardBody className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center ${
                isOverdue ? 'bg-red-100 dark:bg-red-900/20' : 'bg-blue-100 dark:bg-blue-900/20'
              }`}>
              {isOverdue ? (
                <AlertTriangle className={`w-5 h-5 ${isOverdue ? 'text-red-600' : 'text-blue-600'}`} />
              ) : (
                <Building2 className="w-5 h-5 text-blue-600" />
              )}
            </div>
            <div>
              <div className="font-medium text-gray-900 dark:text-white">{workspaceName}</div>
              {/* <div className="text-sm text-gray-500 dark:text-gray-400">{planName}</div> */}
              <div className={`text-sm ${isOverdue ? 'text-red-600 dark:text-red-400' : 'text-gray-400 dark:text-gray-500'}`}>
                {isOverdue ? 'Overdue:' : 'Due:'} {dueDate}
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className="font-semibold text-2xl text-gray-900 dark:text-white">{amount}</div>
          </div>
        </div>
      </CardBody>
    </Card>
  );
};
