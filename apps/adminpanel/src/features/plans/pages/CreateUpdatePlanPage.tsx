import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useParams, useLocation } from 'react-router-dom';
import { ChevronRight, User } from 'lucide-react';

import { useCreatePlan, useUpdatePlan } from '../hooks';
import { Stepper } from '../../../shared/ui/Stepper';
import { LoadingSpinner } from '../../../shared/ui/LoadingSpinner';
import { PlanDetailsStep } from '../components';
import { PlanServicesStep } from '../components';
import { PlanBillingStep } from '../components';
import { PlanReviewStep } from '../components';
import { validatePlanStep } from '../utils/validationHelpers';
import type { ModuleConfig, ModuleFeatures, ModuleLimits, ModuleName, PlanFormData } from '../types/plan';
import { mergeModules } from '../../../shared/utils/mergeModules';

const initialFormDataValue: PlanFormData = {
  name: '',
  description: '',
  modules: [],
  isActive: true,
  status: 'public',
  planType: 'STANDARD',
  config: {
    global: {
      limits: {
        users: undefined,
        domains: undefined,
        websites: undefined,
      },
    },
    modules: {
      MESSENGER: { limits: { retention: undefined, interval: undefined } },
      EMAILS: { limits: { maxEmails: undefined, storageQouta: undefined } },
      MEETINGS: { limits: { minutes: undefined, attendants: undefined } },
      CRM: { limits: { contacts: undefined, projects: undefined } },
      VAULT: { limits: { storageQouta: undefined, maxFileSize: undefined } },
      COMMUNICATION: {
        limits: { maxSystemNumbers: undefined, callMinutes: undefined, sms: undefined, mms: undefined },
        features: {
          calls: true,
          callRecording: true,
          sms: true,
          mms: true,
        },
      },
      SOLARIS: { limits: { tokens: undefined } },
    } as Record<ModuleName, { limits: ModuleLimits; features?: ModuleFeatures }>,
  },
  pricing: {
    trial: {
      duration: 7,
      durationUnit: 'days',
    },
    paymentType: 'prepaid',
    paymentFrequency: [
      {
        durationUnit: 'month',
        price: undefined,
        interval: undefined,
      },
    ],
  },
};

export const CreateUpdatePlanPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id?: string }>();
  const location = useLocation();
  const isEditMode = !!id;

  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState<PlanFormData>(location.state?.plan || initialFormDataValue);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (isEditMode && !location.state?.plan) {
      // TODO: Fetch plan data if not passed via location.state
    } else if (isEditMode && location.state?.plan) {
      // Deep merge existing plan data with initial values

      const mergedData = {
        ...initialFormDataValue,
        ...location.state.plan,
        config: {
          ...initialFormDataValue.config,
          ...location.state.plan.config,
          modules: mergeModules(initialFormDataValue.config?.modules, location.state.plan?.config?.modules),
        },
      };
      setFormData(mergedData);
    }
  }, [id, isEditMode, location.state]);

  const updateNestedState = (prevState: PlanFormData, field: string, value: unknown): PlanFormData => {
    // Handle pricing updates
    if (field.startsWith('pricing.trial.')) {
      const trialField = field.split('.')[2] as keyof typeof prevState.pricing.trial;
      return {
        ...prevState,
        pricing: {
          ...prevState.pricing,
          trial: {
            ...prevState.pricing.trial,
            [trialField]: value,
          },
        },
      };
    } else if (field.startsWith('pricing.')) {
      const pricingField = field.split('.')[1] as keyof typeof prevState.pricing;
      return {
        ...prevState,
        pricing: {
          ...prevState.pricing,
          [pricingField]: value,
        },
      };
    }
    // Handle nested paths like 'config.modules.COMMUNICATION.limits.maxSystemNumbers'
    else if (field.includes('.')) {
      const path = field.split('.');
      const newData = { ...prevState };
      let current = newData as Record<string, any>;

      for (let i = 0; i < path.length - 1; i++) {
        if (!current[path[i]]) {
          current[path[i]] = {};
        }
        current = current[path[i]];
      }

      current[path[path.length - 1]] = value;
      return newData;
    } else {
      return {
        ...prevState,
        [field]: value,
      };
    }
  };

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => updateNestedState(prev, field, value));
  };

  const validateStep = (step: number): boolean => {
    const { isValid, errors: validationErrors } = validatePlanStep(isEditMode, step, formData);
    setErrors(validationErrors);
    return isValid;
  };

  const handleNext = () => {
    if (currentStep < 4 && validateStep(currentStep)) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleCancel = () => {
    navigate('/plans');
  };

  const handlePaymentFrequencyChange = (index: number, field: string, value: string | number) => {
    setFormData(prev => {
      const newFrequencies = [...prev.pricing.paymentFrequency];
      newFrequencies[index] = {
        ...newFrequencies[index],
        [field]: value,
      };
      return {
        ...prev,
        pricing: {
          ...prev.pricing,
          paymentFrequency: newFrequencies,
        },
      };
    });
  };

  const handleAddMoreFrequency = () => {
    setFormData(prev => ({
      ...prev,
      pricing: {
        ...prev.pricing,
        paymentFrequency: [
          ...prev.pricing.paymentFrequency,
          {
            durationUnit: 'month',
            price: 0,
            interval: 1,
          },
        ],
      },
    }));
  };

  const handleRemoveFrequency = (index: number) => {
    setFormData(prev => ({
      ...prev,
      pricing: {
        ...prev.pricing,
        paymentFrequency: prev.pricing.paymentFrequency.filter((_, i) => i !== index),
      },
    }));
  };

  const steps = [
    { id: 1, title: 'Details' },
    { id: 2, title: 'Services' },
    { id: 3, title: 'Billing' },
    { id: 4, title: 'Review & Submit' },
  ];

  const prepareApiData = (formData: PlanFormData) => {
    return {
      name: formData.name,
      description: formData.description,
      modules: formData.modules,
      isActive: formData.isActive,
      status: formData.status,
      planType: formData.planType,
      config: {
        global: {
          limits: {
            users: formData.config.global.limits.users,
            domains: formData.config.global.limits.domains,
            websites: formData.config.global.limits.websites,
          },
        },
        modules: Object.fromEntries(
          formData.modules.map(moduleName => [
            moduleName,
            {
              limits: formData.config.modules[moduleName]?.limits || {},
              ...(moduleName === 'COMMUNICATION'
                ? {
                    features: {
                      calls: formData.config.modules.COMMUNICATION?.features?.calls ?? true,
                      callRecording: formData.config.modules.COMMUNICATION?.features?.callRecording ?? true,
                      sms: formData.config.modules.COMMUNICATION?.features?.sms ?? true,
                      mms: formData.config.modules.COMMUNICATION?.features?.mms ?? true,
                    },
                  }
                : formData.config.modules[moduleName]?.features
                  ? { features: formData.config.modules[moduleName]?.features }
                  : {}),
            },
          ])
        ) as Record<ModuleName, ModuleConfig>,
      },
      pricing: {
        trial: {
          duration: formData.pricing.trial.duration,
          durationUnit: formData.pricing.trial.durationUnit,
        },
        paymentType: formData.pricing.paymentType,
        paymentFrequency: formData.pricing.paymentFrequency.map(freq => ({
          durationUnit: freq.durationUnit,
          price: freq.price,
          interval: freq.interval,
        })),
      },
    };
  };

  const createPlanMutation = useCreatePlan();
  const updatePlanMutation = useUpdatePlan();

  const submitPlan = async () => {
    try {
      setIsSubmitting(true);
      const apiData = prepareApiData(formData);
      // console.log({ apiData });
      if (isEditMode && id) {
        await updatePlanMutation.mutateAsync({ id, planData: apiData });
      } else {
        await createPlanMutation.mutateAsync(apiData);
      }
      navigate('/plans');
    } catch (error: any) {
      console.error('Error:', error);
      // Error toast is handled by the hooks
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen py-8">
      <div className=" mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav className="flex items-center space-x-2 text-sm text-gray-500 mb-8">
          <Link to="/plans" className="hover:text-gray-700">
            Plan
          </Link>
          <ChevronRight className="h-4 w-4" />
          <span>{isEditMode ? 'Edit Plan' : 'New Plan'}</span>
        </nav>

        {/* Header */}
        <div className="flex items-center space-x-3 mb-8">
          <div className="flex items-center justify-center w-10 h-10 ">
            <User className="h-6 w-6 text-gray-600 dark:text-gray-300" />
          </div>
          <h1 className="text-2xl font-semibold dark:text-gray-300">{isEditMode ? 'Edit Plan' : 'New Plan'}</h1>
        </div>

        {/* Step Navigation */}
        <div className="mb-8">
          <Stepper steps={steps} currentStep={currentStep} />
        </div>

        <div className="border dark:border-gray-600 rounded-3xl p-6 bg-gray-50 dark:bg-gray-800">
          {/* Form */}
          <div>
            {currentStep === 1 && (
              <PlanDetailsStep
                formData={{
                  name: formData.name,
                  description: formData.description,
                  isActive: formData.isActive,
                  status: formData.status,
                  config: formData.config,
                }}
                onInputChange={handleInputChange}
                errors={errors}
              />
            )}

            {currentStep === 2 && (
              <PlanServicesStep
                formData={{
                  modules: formData.modules,
                  config: {
                    modules: formData.config.modules,
                  },
                }}
                onInputChange={handleInputChange}
                errors={errors}
              />
            )}

            {currentStep === 3 && (
              <PlanBillingStep
                formData={{
                  pricing: formData.pricing,
                }}
                onInputChange={handleInputChange}
                onPaymentFrequencyChange={handlePaymentFrequencyChange}
                onAddMoreFrequency={handleAddMoreFrequency}
                onRemoveFrequency={handleRemoveFrequency}
                errors={errors}
              />
            )}

            {currentStep === 4 && <PlanReviewStep formData={formData} />}
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end gap-4 mt-8 pt-6">
            {currentStep === 1 ? (
              <button
                type="button"
                onClick={handleCancel}
                className="px-10 py-2 border border-gray-300 rounded-xl text-sm font-medium text-gray-700 dark:text-gray-400 bg-white dark:bg-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 dark:border-transparent">
                Cancel
              </button>
            ) : (
              <button
                type="button"
                onClick={handleBack}
                className="px-10 py-2 border border-gray-300 rounded-xl text-sm font-medium text-gray-700 dark:text-gray-400 bg-white dark:bg-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 dark:border-transparent">
                Back
              </button>
            )}
            <button
              type="button"
              onClick={currentStep === 4 ? submitPlan : handleNext}
              disabled={isSubmitting}
              className="px-10 py-2 bg-gray-800 dark:bg-gray-600 border border-transparent rounded-xl text-sm font-medium text-white hover:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2">
              {currentStep === 4 ? (
                isSubmitting ? (
                  <>
                    <LoadingSpinner size="sm" />
                    Submitting...
                  </>
                ) : (
                  'Submit'
                )
              ) : (
                'Next'
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
