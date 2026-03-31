import React, { useEffect, useState } from 'react';
import { Control, useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { Building2, ChevronLeft, ChevronRight } from 'lucide-react';
import PageHeader from '../../components/ui/PageHeader';
import Stepper from '../../components/ui/Stepper';
import { mainSchema, FormData } from '../../types/smsGuard.schema';
import BusinessInformationSection from './BusinessInformationSection';
import AuthorizedRepresentativeSection from './AuthorizedRepresentativeSection';
import BusinessAddressSection from './BusinessAddressSection';
import USMessagingProfileSection from './USMessagingProfileSection';
import FormDataModal from './FormDataModal';
import axios, { AxiosError } from 'axios';
import { getAuthHeaders } from '@rofodio/utils/utils';
import showToast from '@rofodio/utils/show-toast';
import LoadingSpinner from '@rofodio/ui/loading-spinner';
import OnHold from './OnHold';

const steps = [
  { id: 1, title: "Business Information", description: "Company details and information" },
  { id: 2, title: "Authorized Representative", description: "Representative contact details" },
  { id: 3, title: "Business Address", description: "Company address information" },
  { id: 4, title: "US Messaging Profile", description: "Messaging profile configuration" },
];

const getStepFields = (step: number): (keyof FormData)[] => {
  switch (step) {
    case 1:
      return ['businessName', 'businessInformation'];
    case 2:
      return ['authorizedRep'];
    case 3:
      return ['businessAddress'];
    case 4:
      return ['usMessagingProfileInformation'];
    default:
      return [];
  }
};

const SmsGuardForm: React.FC = () => {
  const [isLoadingData, setIsLoadingData] = useState(true)
  const [currentStep, setCurrentStep] = useState(1);
  const [isValidating, setIsValidating] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [submittedData, setSubmittedData] = useState<FormData | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
    trigger,
    reset
  } = useForm<FormData>({
    resolver: yupResolver(mainSchema),
    defaultValues: {
      businessInformation: {
        attributes: {
          business_type: "Limited Liability Corporation",
          business_identity: "direct_customer",
          business_regions_of_operation: "USA_AND_CANADA",
          business_industry: "TECHNOLOGY",
          business_registration_identifier: "EIN"
        },
      },
      authorizedRep: {
        attributes: {
          job_position: "Director",
        }
      },

      businessAddress: {
        isoCountry: "US",
      },
      usMessagingProfileInformation: {
        company_type: "private",
      }
    },
  });

  const validateStep = async (step: number): Promise<boolean> => {
    const fields = getStepFields(step);
    const result = await trigger(fields);
    return result;
  };

  const handleNext = async (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setIsValidating(true);
    try {
      const isValid = await validateStep(currentStep);
      if (isValid && currentStep < 4) {
        setCurrentStep(currentStep + 1);
      }
    } finally {
      setIsValidating(false);
    }
  };

  const handlePrev = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleStepClick = async (stepNumber: number) => {
    if (stepNumber < currentStep) {
      setCurrentStep(stepNumber);
    } else if (stepNumber === currentStep + 1) {
      const isValid = await validateStep(currentStep);
      if (isValid) {
        setCurrentStep(stepNumber);
      }
    }
  };

  const onSubmit = async (data: FormData) => {
    // Only allow submission on the final step
    if (currentStep !== 4) {
      return;
    }

    try {
      const response = await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}/v2/phone/a2p/registration`,
        data,
        getAuthHeaders()
      );
      showToast("Form created successfully!", "success");

      // Store the submitted data and show modal
      setSubmittedData(data);
      setIsModalOpen(true);
    } catch (error) {
      const axiosError = error as AxiosError;
      if (axiosError.response?.data) {
        const errorData = axiosError.response.data as { message?: string, error?: string };
        const errorMessage =
          errorData.message || errorData?.error || "something went wrong";
        showToast(errorMessage, "error");
      }
    }
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
  };

  const handleCreateButtonClick = () => {
    if (submittedData) {
      // If form was already submitted, reopen the modal
      setIsModalOpen(true);
    } else {
      // If form hasn't been submitted, submit it
      handleSubmit(onSubmit)();
    }
  };

  const getFormData = async () => {
    try {
      setIsLoadingData(true)
      const response = await axios.get<{
        data
        : FormData
      }>(
        `${import.meta.env.VITE_API_BASE_URL}/v2/phone/a2p/registration`,
        getAuthHeaders()
      );
      const submittedData = {
        ...response.data.data,
        businessInformation: {
          ...response.data.data.businessInformation,
          attributes: {
            ...response.data.data.businessInformation.attributes,
            social_media_profile_urls:
              response.data.data.businessInformation.attributes?.social_media_profile_urls ?? ""
          }
        }
      };

      setSubmittedData(submittedData);
      reset(submittedData)
    } catch (error) {
      const axiosError = error as AxiosError;
      if (axiosError.response?.data) {
        const errorData = axiosError.response.data as { message?: string, error?: string };
        const errorMessage =
          errorData.message || errorData?.error || "something went wrong";
        showToast(errorMessage, "error");
      }
    } finally {
      setIsLoadingData(false)
    }
  }

  useEffect(() => {
    getFormData()
  }, [isSubmitted])

  if (submittedData?.submittedAt) return <div className='h-[90vh] flex justify-center items-center'><OnHold /></div>
  if (isLoadingData) <LoadingSpinner />
  return (
    <div className="px-4 sm:px-6 lg:px-8 py-8 w-full max-w-9xl mx-auto">
      {/* Header */}
      <PageHeader>
        <div className="flex items-center gap-3 py-2.5">
          <Building2 size={35} className="text-gray-900 dark:text-gray-300" />
          <div>
            <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-200">
              Sms Guard Form
            </h2>
            <span className="text-sm text-gray-500 dark:text-gray-400">
              Complete information for Sms registration
            </span>
          </div>
        </div>
      </PageHeader>

      {/* Stepper */}
      <Stepper
        steps={steps}
        currentStep={currentStep}
        onStepClick={handleStepClick}
      />

      {/* Step Content */}
      <div className="min-h-[400px] mb-8">
        {currentStep === 1 && (
          <BusinessInformationSection control={control} errors={errors} />
        )}
        {currentStep === 2 && (
          <AuthorizedRepresentativeSection control={control} errors={errors} />
        )}
        {currentStep === 3 && (
          <BusinessAddressSection control={control} errors={errors} />
        )}
        {currentStep === 4 && (
          <USMessagingProfileSection control={control} errors={errors} />
        )}
      </div>

      {/* Navigation Buttons - Outside Form */}
      <div className="flex justify-between items-center pt-6 border-t border-gray-200 dark:border-gray-700">
        <div>
          {currentStep > 1 && (
            <button
              type="button"
              onClick={handlePrev}
              disabled={isValidating}
              className="px-6 py-3 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg font-medium transition-colors duration-200 flex items-center gap-2 disabled:opacity-50"
            >
              <ChevronLeft size={16} />
              Previous
            </button>
          )}
        </div>

        <div>
          {currentStep < 4 ? (
            <button
              type="button"
              onClick={handleNext}
              disabled={isValidating}
              className="px-6 py-3 bg-primary-600 hover:bg-primary-700 disabled:bg-primary-400 text-white rounded-lg font-medium transition-colors duration-200 flex items-center gap-2"
            >
              {isValidating ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  Validating...
                </>
              ) : (
                <>
                  Next
                  <ChevronRight size={16} />
                </>
              )}
            </button>
          ) : (
            <button
              type="button"
              onClick={handleCreateButtonClick}
              disabled={isSubmitting}
              className="px-8 py-3 bg-primary-600 hover:bg-primary-700 disabled:bg-primary-400 text-white rounded-lg font-medium transition-colors duration-200 flex items-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  Creating...
                </>
              ) : submittedData ? (
                'View Form'
              ) : (
                'Create Form'
              )}
            </button>
          )}
        </div>
      </div>

      {/* Form Data Modal */}
      {submittedData && isModalOpen && (
        <FormDataModal
          isOpen={isModalOpen}
          onClose={handleModalClose}
          formData={submittedData}
          setIsSubmitted={setIsSubmitted}
        />
      )}
    </div>
  );
};

export default SmsGuardForm;
