import React from 'react';
import { Settings, CheckCircle } from 'lucide-react';
import { formatDurationUnit } from '../utils/durationHelpers';
import type { PlanReviewStepProps } from '../types/plan';

const PlanReviewStep: React.FC<PlanReviewStepProps> = ({ formData }) => {
  const getTrialPeriodText = (trial: { duration: number | undefined; durationUnit: string }) => {
    if (!trial.duration) return 'No trial period';
    return `${trial.duration} ${trial.durationUnit} free trial`;
  };

  const getEnabledServices = () => {
    const services = [];
    if (formData.modules.includes('EMAILS')) {
      services.push({
        name: 'Email Service',
        description: `Up to ${formData.config.modules.EMAILS?.limits.maxEmails || 100000} emails/month - ${formData.config.modules.EMAILS?.limits.storageQouta || 1000} GB Storage`,
      });
    }
    if (formData.modules.includes('CRM')) {
      services.push({
        name: 'CRM',
        description: `Store up to ${formData.config.modules.CRM?.limits.contacts || 100000} contacts`,
      });
    }
    if (formData.modules.includes('MESSENGER')) {
      services.push({
        name: 'Messenger',
        description: `Message retention: ${formData.config.modules.MESSENGER?.limits.retention || 365} days`,
      });
    }
    if (formData.modules.includes('VAULT')) {
      services.push({
        name: 'Vault',
        description: `${formData.config.modules.VAULT?.limits.storageQouta || 1000} GB of secure storage`,
      });
    }
    if (formData.modules.includes('COMMUNICATION')) {
      services.push({
        name: 'Communication System',
        description: `Voice calls (${formData.config.modules.COMMUNICATION?.limits.callMinutes || 50000} mins), SMS (${formData.config.modules.COMMUNICATION?.limits.sms || 100000})`,
      });
    }
    if (formData.modules.includes('MEETINGS')) {
      services.push({
        name: 'Meeting',
        description: `Up to ${formData.config.modules.MEETINGS?.limits.minutes || 50000} meeting minutes`,
      });
    }
    if (formData.modules.includes('SOLARIS')) {
      services.push({
        name: 'Solares',
        description: `${formData.config.modules.SOLARIS?.limits.tokens || 5000000} tokens`,
      });
    }
    return services;
  };

  const enabledServices = getEnabledServices();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-3">
        <Settings className="h-5 w-5 text-gray-600 dark:text-gray-400" />
        <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">Review & Submit</h3>
      </div>

      {/* Standard Plan Section */}
      <div className="bg-white dark:bg-gray-700 rounded-2xl p-6 border border-gray-200 dark:border-gray-600">
        <div className="flex items-center space-x-3 mb-4">
          <Settings className="h-5 w-5 text-gray-600 dark:text-gray-400" />
          <h4 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{formData.name || 'Standard Plan'}</h4>
        </div>

        <p className="text-gray-600 dark:text-gray-400 mb-2">
          {formData.description || 'A balanced option for small to medium teams to manage workspaces and essential services effectively.'}
        </p>

        <div className="text-sm text-gray-600 dark:text-gray-400">
          <span className="font-medium">Best For:</span> Small teams that need essential tools with clear usage limits.
        </div>
      </div>

      {/* Service Details Section */}
      {enabledServices.length > 0 && (
        <div className="bg-white dark:bg-gray-700 rounded-2xl p-6 border border-gray-200 dark:border-gray-600">
          <div className="flex items-center space-x-3 mb-4">
            <Settings className="h-5 w-5 text-gray-600 dark:text-gray-400" />
            <h4 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Service Details</h4>
          </div>

          <div className="space-y-4">
            <div className="text-sm text-gray-600 dark:text-gray-400 mb-4">• {formData.config.global.limits.users?.toString() || '100'} Users</div>

            <div className="text-sm text-gray-600 dark:text-gray-400 mb-4">• Access to core services:</div>

            <div className="space-y-3 ml-4">
              {enabledServices.map((service, index) => (
                <div key={index} className="flex items-start space-x-3">
                  <CheckCircle className="h-5 w-5 text-orange-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <div className="font-medium text-gray-900 dark:text-gray-100">{service.name}</div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">{service.description}</div>
                  </div>
                </div>
              ))}
            </div>

            <div className="text-sm text-gray-600 dark:text-gray-400 mt-4">
              • {formData.config.global.limits.domains?.toString() || '1'} custom domain per company
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">• Role-based user management</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">• Email & chat support</div>
          </div>
        </div>
      )}

      {/* Billing Details Section */}
      <div className="bg-white dark:bg-gray-700 rounded-2xl p-6 border border-gray-200 dark:border-gray-600">
        <div className="flex items-center space-x-3 mb-4">
          <Settings className="h-5 w-5 text-gray-600 dark:text-gray-400" />
          <h4 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Billing Details</h4>
        </div>

        <div className="space-y-4">
          <div className="text-sm text-gray-600 dark:text-gray-400">{getTrialPeriodText(formData.pricing.trial)}</div>

          <div className="space-y-3">
            {formData.pricing.paymentFrequency.map((frequency, index) => (
              <div key={index} className="flex items-start space-x-3">
                <CheckCircle className="h-5 w-5 text-orange-500 mt-0.5 flex-shrink-0" />
                <div>
                  <span className="text-xl font-bold text-gray-900 dark:text-gray-100">${frequency.price}</span>
                  <span className="text-sm text-gray-600 dark:text-gray-400 ml-2">
                    per {frequency.interval} {formatDurationUnit(frequency.interval, frequency.durationUnit)}
                  </span>
                </div>
              </div>
            ))}

            <div className="text-sm text-gray-600 dark:text-gray-400">Payment type: {formData.pricing.paymentType}</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PlanReviewStep;
