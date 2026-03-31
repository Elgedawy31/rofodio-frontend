import { useState, useMemo } from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Breadcrumb } from '@/shared/ui/Breadcrumb';
import { Stepper } from '@/shared/ui/Stepper';
import { Button } from '@heroui/react';
import { WorkspaceInfoStep } from '../components/WorkspaceInfoStep';
import { AdminInfoStep } from '../components/AdminInfoStep';
import { SubscriptionPlanStep } from '../components/SubscriptionPlanStep';
import { ReviewSubmitStep } from '../components/ReviewSubmitStep';
import { createWorkspaceSchema, type CreateWorkspaceFormData } from '../schemas/workspace-schemas';
import useUploadFile from '@/shared/hooks/useUploadFile';
import useCreateWorkspace from '../hooks/useCreateWorkspace';

export function CreateWorkspace() {
  const [currentStep, setCurrentStep] = useState(1);

  // Initialize upload file hook
  const { mutateAsync: uploadFile, isPending: isUploading } = useUploadFile();
  // Initialize create workspace hook
  const { mutate: createWorkspace, isPending: isCreating } = useCreateWorkspace();

  // Memoize default values to prevent form recreation
  const defaultValues = useMemo(
    () => ({
      workspaceInfo: {
        workspaceName: '',
        domain: '',
        phoneNumber: '',
        country: '',
        cityState: '',
        postalCode: '',
        isActive: true,
        logo: [],
      },
      adminInfo: {
        ownerName: '',
        email: '',
        role: 'Admin' as const,
        phoneNumber: '',
        country: '',
        cityState: '',
      },
      subscriptionPlan: {
        selectedPlan: '',
        billing: {
          frequency: {
            durationUnit: 'month' as 'day' | 'week' | 'month' | 'year',
            price: 0,
            interval: 1,
            stripePriceId: '',
          },
        },
      },
    }),
    []
  );

  // Initialize React Hook Form with Zod validation
  const methods = useForm<CreateWorkspaceFormData>({
    resolver: zodResolver(createWorkspaceSchema),
    defaultValues,
    mode: 'onChange', // Validate on change for better UX
  });

  const { handleSubmit, trigger } = methods;

  const breadcrumbItems = useMemo(
    () => [
      {
        label: 'Workspaces',
        href: '/workspaces',
      },
      {
        label: 'Create Workspace',
        isActive: true,
      },
    ],
    []
  );

  const steps = useMemo(
    () => [
      {
        id: 1,
        title: 'Workspace info',
      },
      {
        id: 2,
        title: 'Admin info',
      },
      {
        id: 3,
        title: 'Subscription plan',
      },

      {
        id: 4,
        title: 'Review &Submit',
      },
    ],
    []
  );

  const handleNext = async () => {
    let isStepValid = false;

    // Validate current step before proceeding
    switch (currentStep) {
      case 1:
        isStepValid = await trigger('workspaceInfo');
        break;
      case 2:
        isStepValid = await trigger('adminInfo');
        break;
      case 3:
        isStepValid = await trigger('subscriptionPlan');
        break;
      case 4:
        // Step 4 is the review step, no validation needed but don't proceed further
        return;
      default:
        isStepValid = true;
    }

    if (isStepValid && currentStep < steps.length) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleEditStep = (step: number) => {
    setCurrentStep(step);
  };

  const onSubmit = async (data: CreateWorkspaceFormData) => {
    let logoPath = '';

    // Handle logo upload if a logo file is selected
    if (data.workspaceInfo.logo && data.workspaceInfo.logo.length > 0) {
      const logoFile = data.workspaceInfo.logo[0];

      try {
        // Upload the logo file
        const uploadResult = await uploadFile(logoFile);
        logoPath = uploadResult?.name || '';
      } catch (error) {
        console.error('Logo upload failed:', error);
        // The error handling is already done in the hook
        return; // Stop form submission if logo upload fails
      }
    }

    const workspaceData: any = {
      name: data.workspaceInfo.workspaceName,
      phoneNumber: data.workspaceInfo.phoneNumber,
      country: data.workspaceInfo.country,
      city: data.workspaceInfo.cityState,
      state: data.workspaceInfo.cityState,
      postalCode: data.workspaceInfo.postalCode,
      domains: [data.workspaceInfo.domain],
      workspaceAdmin: {
        fullName: data.adminInfo.ownerName,
        email: data.adminInfo.email,
        password: data.adminInfo.password,
        phoneNumber: data.adminInfo.phoneNumber,
        country: data.adminInfo.country,
        city: data.adminInfo.cityState,
      },
      plan: data.subscriptionPlan.selectedPlan,
      billing: {
        frequency: data.subscriptionPlan.billing.frequency,
      },
      isActive: data.workspaceInfo.isActive,
    };

    // Only include logo field if a logo was actually uploaded
    if (logoPath) {
      workspaceData.logo = logoPath;
    }

    createWorkspace(workspaceData);
  };
  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return <WorkspaceInfoStep />;
      case 2:
        return <AdminInfoStep />;
      case 3:
        return <SubscriptionPlanStep />;
      case 4:
        return <ReviewSubmitStep onEditStep={handleEditStep} />;
      default:
        return null;
    }
  };
  return (
    <FormProvider {...methods}>
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="p-6 space-y-8">
          {/* Breadcrumb Navigation */}
          <Breadcrumb items={breadcrumbItems} />

          {/* Main Heading */}
          <div className="pt-4">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Create New Workspace</h1>
          </div>

          {/* Stepper Component */}
          <div className="px-4 py-2">
            <Stepper steps={steps} currentStep={currentStep} />
          </div>

          {/* Step Content Area */}
          <div className="space-y-6">
            {renderStepContent()}

            {/* Navigation Buttons */}
            <div className="flex justify-between items-center bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
              <div onClick={handlePrevious} className="px-8 py-2 cursor-pointer">
                Previous
              </div>
              {currentStep === steps.length ? (
                <Button
                  type="submit"
                  isLoading={isUploading || isCreating}
                  isDisabled={isUploading || isCreating}
                  className="bg-[#14004A] dark:bg-[#6B5CA9] hover:bg-[#14004A]/90 dark:hover:bg-[#6B5CA9]/90 text-white px-8 py-2">
                  {isUploading ? 'Uploading Logo...' : isCreating ? 'Creating Workspace...' : 'Submit'}
                </Button>
              ) : (
                <div
                  className="bg-[#14004A] dark:bg-[#6B5CA9] hover:bg-[#14004A]/90 dark:hover:bg-[#6B5CA9]/90 text-white px-8 py-2 rounded-xl cursor-pointer"
                  onClick={handleNext}>
                  Next
                </div>
              )}
            </div>
          </div>
        </div>
      </form>
    </FormProvider>
  );
}
