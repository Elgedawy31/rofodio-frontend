import { useGetPlans } from '@/features/plans/hooks';
import { LoadingSpinner } from '@/shared/ui/LoadingSpinner';
import { Button, Card, CardBody, Modal, ModalBody, ModalContent, ModalFooter, ModalHeader } from '@heroui/react';
import { Check, Cloud, Users, Calendar, DollarSign } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import type { Plan } from '../types';
import type { BillingFrequency } from '../types/billing';
import { getModuleDescription, getModuleIcon } from '../utils';

interface ChangePlanModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentPlan?: Plan;
  currentStripePriceId?: string; // Current workspace's stripe price ID
  onPlanSelect: (planId: string, billingFrequency: BillingFrequency) => void;
  isLoading?: boolean;
  stripeId: string | undefined;
}

export const ChangePlanModal: React.FC<ChangePlanModalProps> = ({
  isOpen,
  onClose,
  currentPlan,
  currentStripePriceId,
  onPlanSelect,
  isLoading = false,
  stripeId,
}) => {
  const [selectedPlan, setSelectedPlan] = useState<string>(currentPlan?._id || '');
  const [selectedBillingFrequency, setSelectedBillingFrequency] = useState<string>('');

  const { data, isPending, isError, error } = useGetPlans();

  const selectedPlanData = data?.plans?.find(p => p._id === selectedPlan);

  const handlePlanSelect = (planId: string) => {
    setSelectedPlan(planId);
    // Reset billing frequency when plan changes
    setSelectedBillingFrequency('');
  };
  const handleBillingFrequencySelect = (frequencyIndex: string) => {
    setSelectedBillingFrequency(frequencyIndex);
  };
  const handleConfirm = () => {
    if (selectedPlan && selectedBillingFrequency && selectedPlanData?.pricing?.paymentFrequency) {
      const frequency = selectedPlanData.pricing.paymentFrequency[parseInt(selectedBillingFrequency)];
      if (frequency) {
        onPlanSelect(selectedPlan, {
          durationUnit: frequency.durationUnit,
          price: frequency.price,
          interval: frequency.interval,
          stripePriceId: frequency.stripePriceId,
        });
        onClose();
      }
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(price);
  };

  const formatBillingCycle = (durationUnit: string, interval: number) => {
    const unit = interval === 1 ? durationUnit : `${interval} ${durationUnit}s`;
    return `per ${unit}`;
  };

  const isConfirmDisabled = !selectedPlan || !selectedBillingFrequency || isLoading;

  useEffect(() => {
    if (isError && error) {
      toast.error(error?.message || 'Failed to load plans');
    }
  }, [isError, error]);

  // Handle modal open: reset selections and auto-select based on stripeId
  useEffect(() => {
    if (isOpen) {
      // Reset billing frequency
      setSelectedBillingFrequency('');

      // Auto-select plan based on stripeId if available
      if (stripeId && data?.plans) {
        const matchingPlan = data.plans.find(plan => plan.pricing?.paymentFrequency?.some(frequency => frequency.stripePriceId === stripeId));

        if (matchingPlan) {
          setSelectedPlan(matchingPlan._id);
          return; // Exit early, don't set currentPlan
        }
      }

      // Fallback to current plan if no stripeId match
      setSelectedPlan(currentPlan?._id || '');
    }
  }, [isOpen, stripeId, data?.plans, currentPlan]);

  // Auto-select billing frequency based on stripeId or currentStripePriceId
  useEffect(() => {
    if (selectedPlan && selectedPlanData?.pricing?.paymentFrequency) {
      // First try to match with stripeId, then fallback to currentStripePriceId
      const targetStripeId = stripeId || currentStripePriceId;

      if (targetStripeId) {
        const matchingFrequencyIndex = selectedPlanData.pricing.paymentFrequency.findIndex(frequency => frequency.stripePriceId === targetStripeId);

        if (matchingFrequencyIndex !== -1) {
          setSelectedBillingFrequency(matchingFrequencyIndex.toString());
        }
      }
    }
  }, [selectedPlan, stripeId, currentStripePriceId, selectedPlanData]);

  // Additional effect to ensure billing frequency is selected when modal opens with auto-selected plan
  useEffect(() => {
    if (isOpen && selectedPlan && stripeId && selectedPlanData?.pricing?.paymentFrequency && !selectedBillingFrequency) {
      const matchingFrequencyIndex = selectedPlanData.pricing.paymentFrequency.findIndex(frequency => frequency.stripePriceId === stripeId);

      if (matchingFrequencyIndex !== -1) {
        setSelectedBillingFrequency(matchingFrequencyIndex.toString());
      }
    }
  }, [isOpen, selectedPlan, stripeId, selectedPlanData, selectedBillingFrequency]);

  // Show loading spinner while data is being fetched
  if (isPending) {
    return (
      <Modal isOpen={isOpen} onClose={onClose} size="5xl">
        <ModalContent>
          <ModalBody>
            <div className="flex justify-center items-center min-h-[400px]">
              <LoadingSpinner size="lg" />
            </div>
          </ModalBody>
        </ModalContent>
      </Modal>
    );
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="5xl"
      scrollBehavior="inside"
      classNames={{
        base: 'max-h-[90vh] bg-gray-100 dark:bg-gray-900',
      }}>
      <ModalContent>
        <ModalHeader className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Change Subscription Plan</h2>
        </ModalHeader>

        <ModalBody className="space-y-8">
          {/* Current Plan Info */}
          {currentPlan && (
            <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
              <h3 className="text-lg font-semibold text-blue-900 dark:text-blue-100 mb-2">Current Plan</h3>
              <div className="flex items-center gap-2">
                <span className="font-medium text-blue-800 dark:text-blue-200">{currentPlan.name}</span>
                <span className="bg-blue-100 dark:bg-blue-800 text-blue-600 dark:text-blue-300 px-2 py-1 rounded text-xs font-medium">
                  {currentPlan.planType}
                </span>
              </div>
              <p className="text-blue-700 dark:text-blue-300 text-sm mt-1">{currentPlan.description}</p>
            </div>
          )}

          {/* Plans Grid */}
          <div className="space-y-6">
            <div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Select New Plan</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {data?.plans
                  ?.filter(plan => plan.isActive)
                  .map(plan => (
                    <Card
                      key={plan._id}
                      className={`relative cursor-pointer bg-gray-100 dark:bg-gray-800 transition-all duration-300 hover:shadow-lg ${
                        selectedPlan === plan._id ? 'ring-2 ring-orange-500 dark:ring-orange-400 shadow-lg scale-[1.02]' : 'hover:scale-[1.01]'
                      } ${plan.name === 'Ultimate' ? 'border-orange-200 dark:border-orange-800' : ''}`}
                      isPressable
                      onPress={() => handlePlanSelect(plan._id)}>
                      {plan.name === 'Ultimate' && (
                        <div className="absolute -top-2 left-1/2 transform -translate-x-1/2">
                          <span className="bg-orange-500 text-white px-4 py-1 rounded-full text-sm font-medium">Most Popular</span>
                        </div>
                      )}

                      <CardBody className="p-6">
                        {/* Plan Header */}
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center gap-3">
                            <h3 className="text-xl font-bold text-gray-900 dark:text-white">{plan.name}</h3>
                            <span className="bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 px-2 py-1 rounded text-xs font-medium">
                              {plan.planType}
                            </span>
                          </div>
                          <div
                            className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-200 ${
                              selectedPlan === plan._id ? 'border-orange-500 bg-orange-500' : 'border-gray-300 dark:border-gray-600'
                            }`}>
                            {selectedPlan === plan._id && <Check className="w-4 h-4 text-white" />}
                          </div>
                        </div>

                        {/* Plan Description */}
                        <p className="text-gray-600 dark:text-gray-400 text-sm mb-6">{plan.description}</p>

                        {/* Features */}
                        <div className="space-y-4 mb-6">
                          <h4 className="text-sm font-semibold text-gray-900 dark:text-white">Access to core services:</h4>
                          <div className="space-y-3">
                            {plan.modules && plan.modules.length > 0 ? (
                              plan.modules.map((module: string, index: number) => (
                                <div key={index} className="flex items-start gap-3">
                                  <div className="flex-shrink-0 p-1 bg-orange-100 dark:bg-orange-900/30 rounded text-orange-600 dark:text-orange-400">
                                    {getModuleIcon(module)}
                                  </div>
                                  <div>
                                    <p className="font-medium text-gray-900 dark:text-white text-sm">{module}</p>
                                    <p className="text-gray-600 dark:text-gray-400 text-xs">{getModuleDescription(module, plan.config)}</p>
                                  </div>
                                </div>
                              ))
                            ) : (
                              <div className="flex items-start gap-3">
                                <div className="flex-shrink-0 p-1 bg-orange-100 dark:bg-orange-900/30 rounded text-orange-600 dark:text-orange-400">
                                  <Cloud className="w-5 h-5" />
                                </div>
                                <div>
                                  <p className="font-medium text-gray-900 dark:text-white text-sm">All Features</p>
                                  <p className="text-gray-600 dark:text-gray-400 text-xs">Full access to all platform features</p>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Pricing Preview */}
                        <div className="flex items-center justify-between pt-4 border-t border-gray-200 dark:border-gray-700">
                          <div className="flex items-center gap-2">
                            <div className="p-1 bg-orange-100 dark:bg-orange-900/30 rounded">
                              <DollarSign className="w-4 h-4 text-orange-600 dark:text-orange-400" />
                            </div>
                            <span className="text-lg font-bold text-gray-900 dark:text-white">
                              {plan.pricing?.paymentFrequency?.[0] ? formatPrice(plan.pricing.paymentFrequency[0].price) : 'Free'}
                            </span>
                            {plan.pricing?.paymentFrequency?.[0] && (
                              <span className="text-gray-600 dark:text-gray-400 text-sm">/{plan.pricing.paymentFrequency[0].durationUnit}</span>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            <div className="p-1 bg-orange-100 dark:bg-orange-900/30 rounded">
                              <Users className="w-4 h-4 text-orange-600 dark:text-orange-400" />
                            </div>
                            <span className="text-lg font-bold text-gray-900 dark:text-white">
                              {plan.config?.global?.limits?.users?.toLocaleString() || 'Unlimited'}
                            </span>
                          </div>
                        </div>
                      </CardBody>
                    </Card>
                  ))}
              </div>
            </div>

            {/* Billing Frequency Selection */}
            {selectedPlan && selectedPlanData?.pricing?.paymentFrequency && (
              <div className="space-y-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-100 dark:bg-blue-900/20 rounded-lg">
                    <Calendar className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white">Choose Billing Frequency</h3>
                    <p className="text-gray-600 dark:text-gray-400 mt-1">Select how often you want to be billed</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {selectedPlanData.pricing.paymentFrequency.map((frequency, index) => (
                    <Card
                      key={index}
                      className={`cursor-pointer transition-all duration-300 hover:shadow-md ${
                        selectedBillingFrequency === index.toString()
                          ? 'ring-2 ring-blue-500 dark:ring-blue-400 shadow-md bg-blue-50 dark:bg-blue-900/10'
                          : 'bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700'
                      }`}
                      isPressable
                      onPress={() => handleBillingFrequencySelect(index.toString())}>
                      <CardBody className="p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div
                              className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all duration-200 ${
                                selectedBillingFrequency === index.toString() ? 'border-blue-500 bg-blue-500' : 'border-gray-300 dark:border-gray-600'
                              }`}>
                              {selectedBillingFrequency === index.toString() && <Check className="w-3 h-3 text-white" />}
                            </div>
                            <div>
                              <p className="font-semibold text-gray-900 dark:text-white">{formatPrice(frequency.price)}</p>
                              <p className="text-sm text-gray-600 dark:text-gray-400">
                                {formatBillingCycle(frequency.durationUnit, frequency.interval)}
                              </p>
                            </div>
                          </div>

                          {frequency.durationUnit === 'year' && (
                            <div className="bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 px-2 py-1 rounded text-xs font-medium">
                              Save 17%
                            </div>
                          )}
                        </div>
                      </CardBody>
                    </Card>
                  ))}
                </div>
              </div>
            )}
          </div>
        </ModalBody>

        <ModalFooter>
          <Button variant="light" onPress={onClose}>
            Cancel
          </Button>
          <Button
            color="primary"
            onPress={handleConfirm}
            isDisabled={isConfirmDisabled}
            isLoading={isLoading}
            className="bg-orange-500 hover:bg-orange-600">
            {isLoading ? 'Updating...' : 'Change Plan'}
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};
