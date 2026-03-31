import React from 'react';
import { Check } from 'lucide-react';

export interface Step {
  id: number;
  title: string;
  description: string;
}

interface StepperProps {
  steps: Step[];
  currentStep: number;
  onStepClick: (stepNumber: number) => void;
}

const Stepper: React.FC<StepperProps> = ({ steps, currentStep, onStepClick }) => {
  return (
    <div className="mb-8">
      <div className="flex items-start xl:items-center justify-between gap-2">
        {steps.map((step, index) => (
          <div key={step.id} className="flex items-center justify-center sm:justify-normal flex-1">
            <div className="flex flex-col xl:flex-row items-center">
              <button
                type="button"
                onClick={() => onStepClick(step.id)}
                className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium transition-colors duration-200 ${currentStep > step.id
                  ? 'bg-green-500 text-white cursor-pointer'
                  : currentStep === step.id
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400 cursor-pointer hover:bg-gray-300 dark:hover:bg-gray-600'
                  }`}
              >
                {currentStep > step.id ? (
                  <Check size={16} />
                ) : (
                  step.id
                )}
              </button>
              <div className="ml-3 hidden sm:block">
                <p className={`text-sm font-medium text-center lg:text-start ${currentStep >= step.id
                  ? 'text-gray-900 dark:text-gray-100'
                  : 'text-gray-500 dark:text-gray-400'
                  }`}>
                  {step.title}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 hidden xl:block text-center xl:text-start">
                  {step.description}
                </p>
              </div>
            </div>
            {/* {index < steps.length - 1 && (
              <div className={`flex-1 h-0.5 mx-4 ${currentStep > step.id
                ? 'bg-green-500'
                : 'bg-gray-200 dark:bg-gray-700'
                }`} />
            )} */}
          </div>
        ))}
      </div>
    </div>
  );
};

export default Stepper;
