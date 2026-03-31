import React from 'react';
import { Card, CardBody, CardHeader } from '@heroui/react';
import { Building2 } from 'lucide-react';
import type { Invoice } from '../types/dashboard';

interface UpcomingInvoicesProps {
  invoices: Invoice[];
  title?: string;
}

export const UpcomingInvoices: React.FC<UpcomingInvoicesProps> = ({ invoices, title = 'Upcoming Invoices' }) => {
  return (
    <Card className="dark:bg-gray-800/50">
      <CardHeader>
        <h2 className="text-2xl font-semibold">{title}</h2>
      </CardHeader>
      <CardBody>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {invoices.map(invoice => (
            <div key={invoice.id} className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-900/20 flex items-center justify-center">
                  <Building2 className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <div className="font-medium text-gray-900 dark:text-white">{invoice.account_name}</div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">{invoice.customer_email}</div>
                </div>
              </div>
              <div className="text-right">
                <div className="font-bold text-gray-900 dark:text-white">{invoice.amount_paid}</div>
              </div>
            </div>
          ))}
        </div>

        {invoices.length === 0 && (
          <div className="text-center py-8">
            <p className="text-gray-500 dark:text-gray-400">No upcoming invoices</p>
          </div>
        )}
      </CardBody>
    </Card>
  );
};
