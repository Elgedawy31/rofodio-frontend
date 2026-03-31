import { CreditCard, SquarePlus } from 'lucide-react';
import React from 'react';
import type { PlanBillingStepProps } from '../types/plan';

const handleTrialDurationChange = (e: React.ChangeEvent<HTMLInputElement>, onInputChange: PlanBillingStepProps['onInputChange']) => {
  const value = parseInt(e.target.value);
  onInputChange('pricing.trial.duration', value);
};

const handleTrialUnitChange = (e: React.ChangeEvent<HTMLSelectElement>, onInputChange: PlanBillingStepProps['onInputChange']) => {
  const value = e.target.value;
  onInputChange('pricing.trial.durationUnit', value);
};

const handlePaymentTypeChange = (e: React.ChangeEvent<HTMLSelectElement>, onInputChange: PlanBillingStepProps['onInputChange']) => {
  onInputChange('pricing.paymentType', e.target.value);
};

const handleFrequencyUnitChange = (
  e: React.ChangeEvent<HTMLSelectElement>,
  index: number,
  onPaymentFrequencyChange: PlanBillingStepProps['onPaymentFrequencyChange']
) => {
  onPaymentFrequencyChange(index, 'durationUnit', e.target.value);
};

const handleFrequencyPriceChange = (
  e: React.ChangeEvent<HTMLInputElement>,
  index: number,
  onPaymentFrequencyChange: PlanBillingStepProps['onPaymentFrequencyChange']
) => {
  onPaymentFrequencyChange(index, 'price', parseFloat(e.target.value));
};

const handleFrequencyIntervalChange = (
  e: React.ChangeEvent<HTMLInputElement>,
  index: number,
  onPaymentFrequencyChange: PlanBillingStepProps['onPaymentFrequencyChange']
) => {
  onPaymentFrequencyChange(index, 'interval', parseInt(e.target.value));
};

const PlanBillingStep: React.FC<PlanBillingStepProps> = ({
  formData,
  onInputChange,
  onPaymentFrequencyChange,
  onAddMoreFrequency,
  onRemoveFrequency,
  errors,
}) => {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3 mb-8">
        <CreditCard className="w-6 h-6 text-gray-600 dark:text-gray-400" />
        <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">Payment Details</h2>
      </div>

      {/* Trial Period Section */}
      <div className="mb-8">
        <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">Trial period</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Duration Value */}
          <div>
            <label className="block text-sm font-medium text-gray-500 dark:text-gray-100 mb-2">Duration Value</label>
            <div className="relative">
              <input
                type="number"
                value={formData.pricing.trial.duration}
                onChange={e => handleTrialDurationChange(e, onInputChange)}
                className={`w-full px-4 py-3 border ${
                  errors['pricing.trial.duration'] ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
                } rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-blue-500`}
                placeholder="Enter duration"
                min="1"
              />
              {errors['pricing.trial.duration'] && <p className="mt-1 text-sm text-red-600">{errors['pricing.trial.duration']}</p>}
            </div>
          </div>

          {/* Duration Unit */}
          <div>
            <label className="block text-sm font-medium text-gray-500 dark:text-gray-100 mb-2">Duration Unit</label>
            <div className="relative">
              <select
                value={formData.pricing.trial.durationUnit}
                onChange={e => handleTrialUnitChange(e, onInputChange)}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 appearance-none cursor-pointer">
                <option value="days">Days</option>
                <option value="weeks">Weeks</option>
                <option value="months">Months</option>
                <option value="years">Years</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Payment Type Section */}
      <div className="mb-8">
        <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">Payment Type</h3>
        <div className="relative">
          <select
            value={formData.pricing.paymentType}
            onChange={e => handlePaymentTypeChange(e, onInputChange)}
            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 appearance-none cursor-pointer">
            <option value="prepaid">Prepaid</option>
            <option value="postpaid">Postpaid</option>
            <option value="loc">LOC (line of credit)</option>
          </select>
        </div>
      </div>

      {/* Payment Frequency Section */}
      <div className="mb-8">
        <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">Payment Frequency</h3>
        {formData.pricing.paymentFrequency.map((frequency, index) => (
          <div key={index} className="space-y-4 border dark:border-gray-500 rounded-2xl py-6 px-4 mb-4 relative">
            {index > 0 && (
              <button
                type="button"
                onClick={() => onRemoveFrequency(index)}
                className="absolute top-2 right-2 text-gray-400 hover:text-red-500 transition-colors"
                aria-label="Remove payment frequency">
                ×
              </button>
            )}
            {/* Duration Unit */}
            <div>
              <label className="block text-sm font-medium text-gray-500 dark:text-gray-100 mb-2">Duration Unit</label>
              <div className="relative">
                <select
                  value={frequency.durationUnit}
                  onChange={e => handleFrequencyUnitChange(e, index, onPaymentFrequencyChange)}
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 appearance-none cursor-pointer">
                  <option value="day">Daily</option>
                  <option value="week">Weekly</option>
                  <option value="month">Monthly</option>
                  <option value="year">Yearly</option>
                </select>
              </div>
            </div>

            {/* Price */}
            <div>
              <label className="block text-sm font-medium text-gray-500 dark:text-gray-100 mb-2">Price</label>
              <div className="relative">
                <input
                  value={frequency.price}
                  onChange={e => handleFrequencyPriceChange(e, index, onPaymentFrequencyChange)}
                  type="number"
                  className={`w-full px-4 py-3 border ${
                    errors[`pricing.paymentFrequency.${index}.price`] ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
                  } rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-blue-500`}
                  placeholder="Enter price"
                  min="1"
                />
                {errors[`pricing.paymentFrequency.${index}.price`] && (
                  <p className="mt-1 text-sm text-red-600">{errors[`pricing.paymentFrequency.${index}.price`]}</p>
                )}
              </div>
            </div>

            {/* Interval */}
            <div>
              <label className="block text-sm font-medium text-gray-500 dark:text-gray-100 mb-2">Interval</label>
              <div className="relative">
                <input
                  value={frequency.interval}
                  onChange={e => handleFrequencyIntervalChange(e, index, onPaymentFrequencyChange)}
                  type="number"
                  className={`w-full px-4 py-3 border ${
                    errors[`pricing.paymentFrequency.${index}.interval`] ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
                  } rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-blue-500`}
                  placeholder="Enter interval"
                  min="1"
                />
                {errors[`pricing.paymentFrequency.${index}.interval`] && (
                  <p className="mt-1 text-sm text-red-600">{errors[`pricing.paymentFrequency.${index}.interval`]}</p>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add More Button */}
      <div className="mb-12">
        <button
          type="button"
          onClick={onAddMoreFrequency}
          className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-300 transition-colors">
          <SquarePlus className="w-5 h-5" />
          <span className="font-medium">Add More</span>
        </button>
      </div>
    </div>
  );
};

export default PlanBillingStep;
