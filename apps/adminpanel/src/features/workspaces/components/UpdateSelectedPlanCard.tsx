import React, { useState } from 'react';
import { Button } from '@heroui/react';
import { CreditCard } from 'lucide-react';
import CardContainer from '@rofodio/ui/card-container';

import { PlanTabDetails } from './PlanTabDetails';
import { ChangePlanModal } from './ChangePlanModal';
import type { Plan } from '../types';
import type { BillingFrequency } from '../types/billing';

interface UpdateSelectedPlanCardProps {
  onChangePlan: (planId: string, billingFrequency: BillingFrequency) => void;
  planData?: Plan;
  isUpdating?: boolean;
  stripeId?: string;
}

export const UpdateSelectedPlanCard: React.FC<UpdateSelectedPlanCardProps> = ({ onChangePlan, planData, isUpdating = false, stripeId }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleOpenModal = () => {
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  const handlePlanSelect = (planId: string, billingFrequency: BillingFrequency) => {
    onChangePlan(planId, billingFrequency);
    setIsModalOpen(false);
  };
  return (
    <CardContainer className="relative">
      {/* Card Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-green-100 dark:bg-green-900/20 rounded-lg">
            <CreditCard className="w-6 h-6 text-green-600 dark:text-green-400" />
          </div>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Selected plan</h2>
        </div>

        {/* Change Button */}
        <Button
          onPress={handleOpenModal}
          className="bg-[#14004A] dark:bg-[#6B5CA9] text-white hover:bg-[#14004A]/90 dark:hover:bg-[#6B5CA9]/90 px-6 py-2 font-medium">
          change
        </Button>
      </div>

      {/* Plan Title and Description */}
      <div className="mb-6">
        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
          {planData?.name || 'No Plan Selected'}
          {planData?.planType && (
            <span className="text-sm font-medium text-orange-500 bg-orange-100 dark:bg-orange-900/20 px-2 py-1 rounded-md ml-2">
              {planData.planType.toLowerCase()}
            </span>
          )}
        </h3>
        <p className="text-gray-600 dark:text-gray-400 text-base">{planData?.description || 'No description available'}</p>
      </div>

      {/* Plan Details - Using existing component */}
      <div className="space-y-4">
        <PlanTabDetails planData={planData} />
      </div>

      {/* Change Plan Modal */}
      <ChangePlanModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        currentPlan={planData}
        onPlanSelect={handlePlanSelect}
        isLoading={isUpdating}
        stripeId={stripeId}
      />
    </CardContainer>
  );
};
