import React, { useState } from 'react';
import { Button, Checkbox } from '@heroui/react';
import { X, FileText } from 'lucide-react';

import type { Invoice } from '../types/billing';

interface BillingSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  invoice: Invoice | null;
  onSubmit: (invoiceId: string, markAsPaid: boolean) => void;
}

const BillingSidebar: React.FC<BillingSidebarProps> = ({ isOpen, onClose, invoice, onSubmit }) => {
  const [markAsPaid, setMarkAsPaid] = useState(false);

  if (!invoice) return null;

  // Calculate payment details based on the amount
  const baseAmount = invoice.amount_due / 100;
  const tax = Math.round(baseAmount * 0.4);
  const serviceFee = Math.round(baseAmount * 0.3);

  const handleSubmit = () => {
    onSubmit(invoice.id, markAsPaid);
    onClose();
    setMarkAsPaid(false);
  };

  const handleClose = () => {
    onClose();
    setMarkAsPaid(false);
  };

  return (
    <>
      {/* Backdrop */}
      {isOpen && <div className="fixed inset-0 bg-black bg-opacity-50 z-40 transition-opacity duration-300" onClick={handleClose} />}

      {/* Sidebar */}
      <div
        className={`fixed top-0 right-0 h-full w-96 bg-white dark:bg-gray-800 shadow-2xl z-50 transform transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}>
        <div className="flex flex-col h-full pt-6">
          {/* Header */}
          <div className="flex items-center justify-between p-6">
            <div className="flex items-center gap-3">
              <FileText className="w-7 h-7 text-gray-600 dark:text-gray-400" />
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Details</h2>
            </div>
            <Button
              isIconOnly
              variant="light"
              onPress={handleClose}
              size="sm"
              className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200">
              <X className="w-5 h-5" />
            </Button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6 pt-0 space-y-6">
            {/* Invoice Number */}
            <div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">Invoice #{invoice.number}</h3>
            </div>

            {/* Invoice Details */}
            <div className="space-y-4 border rounded-2xl p-3 bg-gray-50 dark:bg-gray-700 dark:border-gray-600">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Plan</h4>
                  <p className="text-base font-medium text-gray-900 dark:text-white">{invoice.lines.data[0]?.product?.name || 'Unknown'}</p>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Workspace</h4>
                  <p className="text-base font-medium text-gray-900 dark:text-white">
                    {invoice.customer_name || invoice.customer_email || 'Unknown'}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Invoice Date</h4>
                  <p className="text-base font-medium text-gray-900 dark:text-white">{new Date(invoice.created * 1000).toLocaleDateString()}</p>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Invoice Time</h4>
                  <p className="text-base font-medium text-gray-900 dark:text-white">{new Date(invoice.created * 1000).toLocaleTimeString()}</p>
                </div>
              </div>
            </div>

            {/* Payment Section */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white">Payment</h3>
                <div className="flex items-center gap-2">
                  <Checkbox isSelected={markAsPaid} onValueChange={setMarkAsPaid} color="primary" size="sm" />
                  <span className="text-sm text-gray-600 dark:text-gray-400">Mark as paid</span>
                </div>
              </div>

              <div className="space-y-4 border rounded-2xl p-3 bg-gray-50 dark:bg-gray-700 dark:border-gray-600">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Amount</h4>
                    <p className="text-base font-semibold text-gray-900 dark:text-white">${baseAmount}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Tax</h4>
                    <p className="text-base font-semibold text-gray-900 dark:text-white">${tax}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Service Fee</h4>
                    <p className="text-base font-semibold text-gray-900 dark:text-white">${serviceFee}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Status</h4>
                    <p
                      className={`text-base font-medium ${
                        invoice.status === 'void' ? 'text-red-600 dark:text-red-400' : 'text-gray-900 dark:text-white'
                      }`}>
                      {invoice.status === 'paid'
                        ? 'Completed'
                        : invoice.status === 'open'
                          ? 'Pending'
                          : invoice.status === 'void'
                            ? 'Failed'
                            : 'In Progress'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="p-6 border-t border-gray-200 dark:border-gray-700">
            <Button onPress={handleSubmit} className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-3 rounded-lg" size="lg">
              Submit
            </Button>
          </div>
        </div>
      </div>
    </>
  );
};

export default BillingSidebar;
