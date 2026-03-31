import { Chip } from '@heroui/react';
import CardContainer from '@rofodio/ui/card-container';

import { Calendar, CreditCard, DollarSign, Receipt } from 'lucide-react';
import React from 'react';

interface BillingData {
  setupFee?: {
    amount: number;
    currency: string;
    paid: boolean;
  };
  frequency: {
    stripePriceId: string;
    durationUnit?: string;
    price?: number;
    interval?: number;
  };
  stripeSubscriptionId?: string;
}

interface WorkspaceBillingTabProps {
  billingData?: BillingData;
}

export const WorkspaceBillingTab: React.FC<WorkspaceBillingTabProps> = ({ billingData }) => {
  const formatDurationUnit = (unit: string) => {
    return unit === 'month' ? 'Monthly' : unit === 'year' ? 'Yearly' : unit;
  };

  const getNextBillingDate = () => {
    const today = new Date();
    const nextMonth = new Date(today.getFullYear(), today.getMonth() + 1, 15);
    return nextMonth.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  if (!billingData) {
    return (
      <div className="space-y-6">
        <CardContainer className="border-slate-100 dark:border-slate-700/60">
          <div className="text-center py-12">
            <Receipt className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">No Billing Information</h3>
            <p className="text-gray-600 dark:text-gray-400">Billing information is not available for this workspace.</p>
          </div>
        </CardContainer>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Current Subscription - Only show if there's pricing or duration data */}
      {(billingData.frequency.price || billingData.frequency.durationUnit) && (
        <CardContainer className="border-slate-100 dark:border-slate-700/60">
          <div className="flex items-center gap-4 mb-6">
            <div className="bg-blue-100 dark:bg-blue-900/30 p-3 rounded-xl">
              <CreditCard className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">Current Subscription</h2>
              <p className="text-gray-600 dark:text-gray-400">Active billing plan</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {billingData.frequency.price && (
                <div className="text-center">
                  <div className="flex items-center justify-center gap-2 mb-2">
                    <DollarSign className="w-5 h-5 text-green-600 dark:text-green-400" />
                    <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Price</span>
                  </div>
                  <div className="text-3xl font-bold text-gray-900 dark:text-gray-100">
                    ${billingData.frequency.price}
                    {billingData.frequency.durationUnit && (
                      <span className="text-lg font-normal text-gray-500 dark:text-gray-400">/{billingData.frequency.durationUnit}</span>
                    )}
                  </div>
                </div>
              )}

              {billingData.frequency.durationUnit && (
                <div className="text-center">
                  <div className="flex items-center justify-center gap-2 mb-2">
                    <Calendar className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                    <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Billing Cycle</span>
                  </div>
                  <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">{formatDurationUnit(billingData.frequency.durationUnit)}</div>
                  {billingData.frequency.interval && (
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Every {billingData.frequency.interval} {billingData.frequency.durationUnit}(s)
                    </p>
                  )}
                </div>
              )}

              {(billingData.frequency.price || billingData.frequency.durationUnit) && (
                <div className="text-center">
                  <div className="flex items-center justify-center gap-2 mb-2">
                    <Receipt className="w-5 h-5 text-orange-600 dark:text-orange-400" />
                    <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Next Billing</span>
                  </div>
                  <div className="text-lg font-semibold text-gray-900 dark:text-gray-100">{getNextBillingDate()}</div>
                </div>
              )}
            </div>
          </div>
        </CardContainer>
      )}

      {/* Setup Fee - Only show if setup fee data exists */}
      {billingData.setupFee && (
        <CardContainer className="border-slate-100 dark:border-slate-700/60">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Setup Fee</h3>

          <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="bg-gradient-to-r from-green-600 to-emerald-600 p-2 rounded-lg">
                  <DollarSign className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="font-semibold text-gray-900 dark:text-gray-100">
                    ${billingData.setupFee.amount} {billingData.setupFee.currency.toUpperCase()}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">One-time setup fee</p>
                </div>
              </div>
              <Chip color={billingData.setupFee.paid ? 'success' : 'warning'} variant="flat" size="sm">
                {billingData.setupFee.paid ? 'Paid' : 'Pending'}
              </Chip>
            </div>
          </div>
        </CardContainer>
      )}

      {/* Payment Method - Only show if stripe data exists */}
      {(billingData.frequency.stripePriceId || billingData.stripeSubscriptionId) && (
        <CardContainer className="border-slate-100 dark:border-slate-700/60">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Payment Method</h3>

          {billingData.frequency.stripePriceId && (
            <div className="p-4 mb-4">
              <div className="flex items-center gap-4">
                <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-2 rounded-lg">
                  <CreditCard className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-gray-900 dark:text-gray-100">Stripe Payment</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Price ID: {billingData.frequency.stripePriceId}</p>
                </div>
                <Chip color="success" variant="flat" size="sm">
                  Active
                </Chip>
              </div>
            </div>
          )}

          {billingData.stripeSubscriptionId && (
            <div className=" rounded-xl p-4">
              <div className="flex items-center gap-4">
                <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-2 rounded-lg">
                  <Receipt className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="font-medium text-gray-900 dark:text-gray-100">Subscription ID</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400 font-mono">{billingData.stripeSubscriptionId}</p>
                </div>
              </div>
            </div>
          )}
        </CardContainer>
      )}
    </div>
  );
};
