import { useEffect, useState, useCallback } from 'react';
import { useFormContext, Controller } from 'react-hook-form';
import { Card, CardBody } from '@heroui/react';
import { CreditCard, Check, Users, Cloud, Calendar, DollarSign } from 'lucide-react';
import type { CreateWorkspaceFormData } from '../schemas/workspace-schemas';
import { getModuleDescription, getModuleIcon } from '../utils';
import { useGetPlans } from '@/features/plans/hooks';
import toast from 'react-hot-toast';
import { LoadingSpinner } from '@/shared/ui/LoadingSpinner';

export const SubscriptionPlanStep = () => {
  const [selectedBillingFrequency, setSelectedBillingFrequency] = useState<string>('');

  const {
    control,
    formState: { errors },
    setValue,
    watch,
  } = useFormContext<CreateWorkspaceFormData>();

  const selectedPlan = watch('subscriptionPlan.selectedPlan');
  // const billingFrequency = watch('subscriptionPlan.billing.frequency');
  const { data, isPending, isError, error } = useGetPlans();

  const selectedPlanData = data?.plans?.find(p => p._id === selectedPlan);

  const handlePlanSelect = (planId: string) => {
    const plan = data?.plans?.find(p => p._id === planId);
    if (plan) {
      setValue('subscriptionPlan.selectedPlan', planId, { shouldValidate: true });

      // Reset billing frequency when plan changes
      setSelectedBillingFrequency('');
      setValue('subscriptionPlan.billing.frequency', {
        durationUnit: 'month' as 'day' | 'week' | 'month' | 'year',
        price: 0,
        interval: 1,
        stripePriceId: '',
      });
    }
  };

  const handleBillingFrequencySelect = useCallback(
    (frequencyIndex: string) => {
      if (!selectedPlanData?.pricing?.paymentFrequency) return;

      const frequency = selectedPlanData.pricing.paymentFrequency[parseInt(frequencyIndex)];
      if (frequency) {
        setSelectedBillingFrequency(frequencyIndex);
        setValue(
          'subscriptionPlan.billing.frequency',
          {
            durationUnit: frequency.durationUnit,
            price: frequency.price,
            interval: frequency.interval,
            stripePriceId: frequency.stripePriceId || '',
          },
          { shouldValidate: true }
        );
      }
    },
    [selectedPlanData, setValue]
  );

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

  useEffect(() => {
    if (isError && error) {
      toast.error(error?.message || 'Failed to load plans');
    }
  }, [isError, error]);

  useEffect(() => {
    if (selectedPlanData?.pricing?.paymentFrequency?.length && !selectedBillingFrequency) {
      handleBillingFrequencySelect('0');
    }
  }, [selectedPlan, selectedPlanData, handleBillingFrequencySelect, selectedBillingFrequency]);

  // Show loading spinner while data is being fetched
  if (isPending) {
    return (
      <div className="p-6 space-y-6">
        <div className="flex justify-center items-center min-h-[400px]">
          <LoadingSpinner size="lg" />
        </div>
      </div>
    );
  }

  return (
    <div className="w-full space-y-8">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="p-2 bg-purple-100 dark:bg-purple-900/20 rounded-lg">
          <CreditCard className="w-6 h-6 text-purple-600 dark:text-purple-400" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Subscription Plan</h2>
          <p className="text-gray-600 dark:text-gray-400 mt-1">Choose your plan and billing frequency</p>
        </div>
      </div>

      {/* Plans Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {data?.plans
          ?.filter(plan => plan.isActive)
          .map(plan => (
            <Card
              key={plan._id}
              className={`relative cursor-pointer bg-gray-100 dark:bg-gray-800 transition-all duration-300 hover:shadow-lg ${selectedPlan === plan._id ? 'ring-2 ring-orange-500 dark:ring-orange-400 shadow-lg scale-[1.02]' : 'hover:scale-[1.01]'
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
                    className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-200 ${selectedPlan === plan._id ? 'border-orange-500 bg-orange-500' : 'border-gray-300 dark:border-gray-600'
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
                className={`cursor-pointer transition-all duration-300 hover:shadow-md ${selectedBillingFrequency === index.toString()
                    ? 'ring-2 ring-blue-500 dark:ring-blue-400 shadow-md bg-blue-50 dark:bg-blue-900/10'
                    : 'bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700'
                  }`}
                isPressable
                onPress={() => handleBillingFrequencySelect(index.toString())}>
                <CardBody className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all duration-200 ${selectedBillingFrequency === index.toString() ? 'border-blue-500 bg-blue-500' : 'border-gray-300 dark:border-gray-600'
                          }`}>
                        {selectedBillingFrequency === index.toString() && <Check className="w-3 h-3 text-white" />}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900 dark:text-white">{formatPrice(frequency.price)}</p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">{formatBillingCycle(frequency.durationUnit, frequency.interval)}</p>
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

      {/* Error Messages */}
      <div className="space-y-2">
        {errors.subscriptionPlan?.selectedPlan && (
          <div className="text-red-500 text-sm text-center">{errors.subscriptionPlan.selectedPlan.message}</div>
        )}
        {errors.subscriptionPlan?.billing?.frequency && <div className="text-red-500 text-sm text-center">Please select a billing frequency</div>}
      </div>

      {/* Hidden form fields for react-hook-form */}
      <div className="hidden">
        <Controller name="subscriptionPlan.selectedPlan" control={control} render={({ field }) => <input {...field} />} />
        <Controller name="subscriptionPlan.billing.frequency.durationUnit" control={control} render={({ field }) => <input {...field} />} />
        <Controller name="subscriptionPlan.billing.frequency.price" control={control} render={({ field }) => <input {...field} />} />
        <Controller name="subscriptionPlan.billing.frequency.interval" control={control} render={({ field }) => <input {...field} />} />
        <Controller name="subscriptionPlan.billing.frequency.stripePriceId" control={control} render={({ field }) => <input {...field} />} />
      </div>
    </div>
  );
};
