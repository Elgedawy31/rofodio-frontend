import CardContainer from '@rofodio/ui/card-container';

import { ClipboardList, CheckCircle } from 'lucide-react';
import type { Plan } from '../types';

interface PlanTabDetailsProps {
  planData?: Plan;
}

export function PlanTabDetails({ planData }: PlanTabDetailsProps) {
  return (
    <CardContainer className="">
      <div className="flex items-center gap-3 mb-4">
        <ClipboardList className="w-7 h-7 text-gray-700 dark:text-gray-200" />
        <span className="text-2xl font-semibold text-gray-900 dark:text-gray-100">Details</span>
      </div>
      <ul className="space-y-4 text-gray-700 dark:text-gray-300 text-base">
        {/* Display global limits if available */}
        {planData?.config?.global?.limits &&
          Object.entries(planData.config.global.limits).map(([key, value]) => (
            <li key={key} className="list-disc ml-5">
              {key.charAt(0).toUpperCase() + key.slice(1)}: {value}
            </li>
          ))}

        {/* Display modules */}
        {planData?.modules && planData.modules.length > 0 && (
          <li className="list-disc ml-5">
            Access to modules:
            <ul className="mt-3 space-y-3">
              {planData.modules.map(module => {
                const moduleConfig = planData.config?.modules?.[module];
                return (
                  <li key={module} className="flex items-start gap-2">
                    <CheckCircle className="w-5 h-5 mt-0.5 text-orange-500" />
                    <div>
                      <span className="font-semibold text-gray-900 dark:text-gray-100">
                        {module.charAt(0).toUpperCase() + module.slice(1).toLowerCase()}
                      </span>
                      {moduleConfig?.limits && (
                        <div className="text-gray-500 dark:text-gray-400 text-sm">
                          {Object.entries(moduleConfig.limits).map(([limitKey, limitValue]) => (
                            <div key={limitKey}>
                              {limitKey}: {limitValue}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </li>
        )}

        {/* Display payment information */}
        {planData?.pricing && (
          <>
            <li className="list-disc ml-5">Payment Type: {planData.pricing.paymentType}</li>
            {planData.pricing.trial && (
              <li className="list-disc ml-5">
                Trial Period: {planData.pricing.trial.duration} {planData.pricing.trial.durationUnit}
              </li>
            )}
            {planData.pricing.paymentFrequency && planData.pricing.paymentFrequency.length > 0 && (
              <li className="list-disc ml-5">
                Payment Options:
                <ul className="mt-2 space-y-1">
                  {planData.pricing.paymentFrequency.map((freq, index) => (
                    <li key={index} className="text-sm text-gray-600 dark:text-gray-400 ml-4">
                      ${freq.price} per {freq.interval} {freq.durationUnit}
                    </li>
                  ))}
                </ul>
              </li>
            )}
          </>
        )}

        {/* Fallback message if no plan data */}
        {!planData && <li className="list-disc ml-5 text-gray-500 dark:text-gray-400">No plan details available</li>}
      </ul>
    </CardContainer>
  );
}
