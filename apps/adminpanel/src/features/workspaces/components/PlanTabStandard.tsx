import CardContainer from '@rofodio/ui/card-container';

import { UserCog, Calendar, Shield } from 'lucide-react';
import type { Plan } from '../types/workspace';

interface PlanTabStandardProps {
  planData?: Plan;
}

export function PlanTabStandard({ planData }: PlanTabStandardProps) {
  const getPlanTypeIcon = (planType: string) => {
    switch (planType?.toUpperCase()) {
      case 'PREMIUM':
        return <Shield className="w-7 h-7 text-purple-600 dark:text-purple-400" />;
      case 'ENTERPRISE':
        return <UserCog className="w-7 h-7 text-red-600 dark:text-red-400" />;
      default:
        return <UserCog className="w-7 h-7 text-blue-600 dark:text-blue-400" />;
    }
  };

  const getPlanTypeColor = (planType: string) => {
    switch (planType?.toUpperCase()) {
      case 'PREMIUM':
        return 'text-purple-600 dark:text-purple-400';
      case 'ENTERPRISE':
        return 'text-red-600 dark:text-red-400';
      default:
        return 'text-blue-600 dark:text-blue-400';
    }
  };

  const getDefaultDescription = (planType: string) => {
    switch (planType?.toUpperCase()) {
      case 'PREMIUM':
        return 'Advanced features and higher limits for growing teams and businesses.';
      case 'ENTERPRISE':
        return 'Full-featured solution with unlimited access for large organizations.';
      default:
        return 'A balanced option for small to medium teams to manage workspaces and essential services effectively.';
    }
  };

  const planName = planData?.name || 'Plan';
  const planType = planData?.planType || 'STANDARD';
  const description = planData?.description || getDefaultDescription(planType);
  const isActive = planData?.isActive ?? true;
  const status = planData?.status || 'active';

  return (
    <CardContainer>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          {getPlanTypeIcon(planType)}
          <div>
            <span className={`text-2xl font-semibold ${getPlanTypeColor(planType)}`}>{planName}</span>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-sm font-medium text-gray-600 dark:text-gray-400">{planType}</span>
              <span
                className={`px-2 py-1 rounded-full text-xs font-medium ${
                  isActive && status === 'public'
                    ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400'
                    : 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400'
                }`}>
                {isActive ? (status === 'public' ? 'Active' : 'Private') : 'Inactive'}
              </span>
            </div>
          </div>
        </div>

        {planData?.pricing?.paymentFrequency?.[0] && (
          <div className="flex items-center gap-2 text-right">
            <div>
              <span className="text-xl font-bold text-green-600 dark:text-green-400">${planData.pricing.paymentFrequency[0].price}</span>
              <span className="text-sm text-gray-600 dark:text-gray-400 block">
                per {planData.pricing.paymentFrequency[0].interval} {planData.pricing.paymentFrequency[0].durationUnit}
              </span>
            </div>
          </div>
        )}
      </div>

      <p className="text-gray-500 dark:text-gray-400 text-base mt-4">{description}</p>

      {planData?.pricing?.trial && (
        <div className="flex items-center gap-2 mt-3 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
          <Calendar className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          <span className="text-sm text-blue-700 dark:text-blue-300">
            <span className="font-medium">Trial Available:</span> {planData.pricing.trial.duration} {planData.pricing.trial.durationUnit}
          </span>
        </div>
      )}

      <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
        {planData?.config?.global?.limits && (
          <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded-lg">
            <h4 className="font-medium text-gray-900 dark:text-gray-100 mb-2">Global Limits</h4>
            <div className="space-y-1">
              {Object.entries(planData.config.global.limits).map(([key, value]) => (
                <div key={key} className="flex justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400 capitalize">{key}:</span>
                  <span className="font-medium text-gray-900 dark:text-gray-100">{value}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {planData?.modules && planData.modules.length > 0 && (
          <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded-lg">
            <h4 className="font-medium text-gray-900 dark:text-gray-100 mb-2">Modules</h4>
            <div className="space-y-1">
              {planData.modules.slice(0, 3).map(module => (
                <div key={module} className="text-sm text-gray-600 dark:text-gray-400">
                  • {module}
                </div>
              ))}
              {planData.modules.length > 3 && <div className="text-xs text-gray-500 dark:text-gray-500">+{planData.modules.length - 3} more</div>}
            </div>
          </div>
        )}

        {planData?.pricing && (
          <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded-lg">
            <h4 className="font-medium text-gray-900 dark:text-gray-100 mb-2">Payment</h4>
            <div className="space-y-1 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Type:</span>
                <span className="font-medium text-gray-900 dark:text-gray-100 capitalize">{planData.pricing.paymentType}</span>
              </div>
              {planData.createdAt && (
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Created:</span>
                  <span className="font-medium text-gray-900 dark:text-gray-100">{new Date(planData.createdAt).toLocaleDateString()}</span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </CardContainer>
  );
}
