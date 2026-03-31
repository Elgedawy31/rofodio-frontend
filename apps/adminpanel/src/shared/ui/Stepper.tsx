import { Check } from 'lucide-react';
import { motion } from 'framer-motion';

interface Step {
  id: number;
  title: string;
  description?: string;
}

interface StepperProps {
  steps: Step[];
  currentStep: number;
  className?: string;
}

export const Stepper = ({ steps, currentStep, className = '' }: StepperProps) => {
  return (
    <div className={`w-full  ${className}`}>
      <div className="flex items-center justify-center gap-1 pl-4 pr-2 ">
        {steps.map((step, index) => {
          const stepNumber = index + 1;
          const isActive = stepNumber === currentStep;
          const isCompleted = stepNumber < currentStep;
          const isUpcoming = stepNumber > currentStep;

          return (
            <div key={step.id} className={`flex items-center jusitfy-center ${index < steps.length - 1 ? 'flex-1' : ''}`}>
              {/* Step Circle */}
              <div className="flex flex-col items-center">
                <motion.div
                  className={`
                    relative flex items-center justify-center w-10 h-10 rounded-full border-2 transition-all duration-300
                    ${
                      isCompleted
                        ? 'bg-orange-500 border-orange-500 text-white'
                        : isActive
                          ? 'bg-orange-500 border-orange-500 text-white'
                          : 'bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-gray-400 dark:text-gray-500'
                    }
                  `}
                  initial={false}
                  animate={{
                    scale: isActive ? 1.1 : 1,
                    boxShadow: isActive ? '0 0 0 4px rgba(249, 115, 22, 0.2)' : '0 0 0 0px rgba(249, 115, 22, 0)',
                  }}
                  transition={{ duration: 0.3, ease: 'easeInOut' }}>
                  {isCompleted ? (
                    <motion.div initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.2, delay: 0.1 }}>
                      <Check className="w-5 h-5" />
                    </motion.div>
                  ) : (
                    <motion.span
                      className="text-sm font-semibold"
                      initial={false}
                      animate={{
                        color: isActive ? '#ffffff' : isUpcoming ? '#9ca3af' : '#6b7280',
                      }}
                      transition={{ duration: 0.3 }}>
                      {stepNumber}
                    </motion.span>
                  )}
                </motion.div>

                {/* Step Title */}
                <motion.div
                  className="mt-3 text-center"
                  initial={false}
                  animate={{
                    opacity: isUpcoming ? 0.5 : 1,
                  }}
                  transition={{ duration: 0.3 }}>
                  <p
                    className={`
                      text-sm font-medium transition-colors duration-300
                      ${
                        isActive
                          ? 'text-orange-600 dark:text-orange-400'
                          : isCompleted
                            ? 'text-gray-900 dark:text-white'
                            : 'text-gray-500 dark:text-gray-400'
                      }
                    `}>
                    {step.title}
                  </p>
                  {step.description && <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">{step.description}</p>}
                </motion.div>
              </div>

              {/* Connecting Line */}
              {index < steps.length - 1 && (
                <div className="flex-1 mx-4 mt-[-2rem]">
                  <div className="relative h-0.5 bg-gray-200 dark:bg-gray-700">
                    <motion.div
                      className="absolute top-0 left-0 h-full bg-orange-500"
                      initial={{ width: '0%' }}
                      animate={{
                        width: stepNumber < currentStep ? '100%' : '0%',
                      }}
                      transition={{ duration: 0.5, ease: 'easeInOut' }}
                    />
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
