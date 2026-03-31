import { useFormContext } from 'react-hook-form';
import { Card, CardBody, Button } from '@heroui/react';
import { Building2, UserCheck, CreditCard, Edit, CheckCircle } from 'lucide-react';
import type { CreateWorkspaceFormData } from '../schemas/workspace-schemas';

interface ReviewSubmitStepProps {
  onEditStep: (step: number) => void;
}

export const ReviewSubmitStep = ({ onEditStep }: ReviewSubmitStepProps) => {
  const { watch } = useFormContext<CreateWorkspaceFormData>();

  const formData = watch();

  return (
    <div className="w-full space-y-8">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="p-2 bg-emerald-100 dark:bg-emerald-900/20 rounded-lg">
          <CheckCircle className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Review & Submit</h2>
          <p className="text-gray-600 dark:text-gray-400 mt-1">Review your workspace configuration before submitting</p>
        </div>
      </div>

      {/* Review Cards */}
      <div className="space-y-6">
        {/* Workspace Information Card */}
        <Card className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
          <CardBody className="p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-orange-100 dark:bg-orange-900/20 rounded-lg">
                  <Building2 className="w-5 h-5 text-orange-600 dark:text-orange-400" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">Workspace Information</h3>
              </div>
              <Button
                type="button"
                variant="solid"
                className="bg-slate-700 dark:bg-slate-600 hover:bg-slate-800 dark:hover:bg-slate-700 text-white"
                startContent={<Edit className="w-4 h-4" />}
                onPress={() => onEditStep(1)}>
                Edit
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">Workspace Name</p>
                <p className="text-lg font-semibold text-gray-900 dark:text-white">{formData.workspaceInfo?.workspaceName || 'Not specified'}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">Domain</p>
                <p className="text-lg font-semibold text-gray-900 dark:text-white">{formData.workspaceInfo?.domain || 'Not specified'}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">Phone Number</p>
                <p className="text-lg font-semibold text-gray-900 dark:text-white">{formData.workspaceInfo?.phoneNumber || 'Not specified'}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">Country</p>
                <p className="text-lg font-semibold text-gray-900 dark:text-white">{formData.workspaceInfo?.country || 'Not specified'}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">City / State</p>
                <p className="text-lg font-semibold text-gray-900 dark:text-white">{formData.workspaceInfo?.cityState || 'Not specified'}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">Workspace Logo</p>
                <div className="flex items-center gap-3">
                  {formData.workspaceInfo?.logo && formData.workspaceInfo.logo.length > 0 ? (
                    // Show actual logo when available
                    <div className="relative">
                      <img
                        src={URL.createObjectURL(formData.workspaceInfo.logo[0])}
                        alt="Workspace Logo"
                        className="w-12 h-12 rounded-lg object-cover border-2 border-gray-200 dark:border-gray-600 shadow-sm"
                        onError={e => {
                          // Fallback if image fails to load
                          const target = e.currentTarget;
                          const fallback = target.nextElementSibling as HTMLElement;
                          if (fallback) {
                            target.style.display = 'none';
                            fallback.style.display = 'flex';
                          }
                        }}
                      />
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center shadow-sm hidden">
                        <span className="text-white text-lg font-bold">{formData.workspaceInfo?.workspaceName?.charAt(0)?.toUpperCase() || 'C'}</span>
                      </div>
                    </div>
                  ) : (
                    // Show fallback design when no logo
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center shadow-sm border border-blue-400">
                      <span className="text-white text-lg font-bold">{formData.workspaceInfo?.workspaceName?.charAt(0)?.toUpperCase() || 'C'}</span>
                    </div>
                  )}
                  <div className="flex flex-col">
                    <span className="text-lg font-semibold text-gray-900 dark:text-white leading-tight">
                      {formData.workspaceInfo?.workspaceName || 'Company Name'}
                    </span>
                    {formData.workspaceInfo?.logo && formData.workspaceInfo.logo.length > 0 ? (
                      <span className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Custom logo uploaded</span>
                    ) : (
                      <span className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Default logo</span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </CardBody>
        </Card>

        {/* Admin Information Card */}
        <Card className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
          <CardBody className="p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 dark:bg-blue-900/20 rounded-lg">
                  <UserCheck className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">Admin Information</h3>
              </div>
              <Button
                type="button"
                variant="solid"
                className="bg-slate-700 dark:bg-slate-600 hover:bg-slate-800 dark:hover:bg-slate-700 text-white"
                startContent={<Edit className="w-4 h-4" />}
                onPress={() => onEditStep(2)}>
                Edit
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">Workspace Owner Name</p>
                <p className="text-lg font-semibold text-gray-900 dark:text-white">{formData.adminInfo?.ownerName || 'Not specified'}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">Admin Email</p>
                <p className="text-lg font-semibold text-gray-900 dark:text-white">{formData.adminInfo?.email || 'Not specified'}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">Phone Number</p>
                <p className="text-lg font-semibold text-gray-900 dark:text-white">{formData.adminInfo?.phoneNumber || 'Not specified'}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">Country</p>
                <p className="text-lg font-semibold text-gray-900 dark:text-white">{formData.adminInfo?.country || 'Not specified'}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">City / State</p>
                <p className="text-lg font-semibold text-gray-900 dark:text-white">{formData.adminInfo?.cityState || 'Not specified'}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">Password</p>
                <p className="text-lg font-semibold text-gray-900 dark:text-white">{formData.adminInfo?.password || 'Not specified'}</p>
              </div>
            </div>
          </CardBody>
        </Card>

        {/* Subscription Plan Card */}
        <Card className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
          <CardBody className="p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-purple-100 dark:bg-purple-900/20 rounded-lg">
                  <CreditCard className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">Subscription Plan</h3>
              </div>
              <Button
                type="button"
                variant="solid"
                className="bg-slate-700 dark:bg-slate-600 hover:bg-slate-800 dark:hover:bg-slate-700 text-white"
                startContent={<Edit className="w-4 h-4" />}
                onPress={() => onEditStep(3)}>
                Edit
              </Button>
            </div>

            {formData?.subscriptionPlan ? (
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-lg font-semibold text-gray-900 dark:text-white mb-2">{formData?.subscriptionPlan.selectedPlan}</p>
                </div>
              </div>
            ) : (
              <p className="text-gray-600 dark:text-gray-400">No plan selected</p>
            )}
          </CardBody>
        </Card>
      </div>

      {/* Summary */}
      <Card className="bg-emerald-50 dark:bg-emerald-900/10 border border-emerald-200 dark:border-emerald-800">
        <CardBody className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <CheckCircle className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Ready to Submit</h3>
          </div>
          <p className="text-gray-600 dark:text-gray-400">
            Please review all the information above. Once you submit, your workspace will be created with the selected configuration. You can always
            modify these settings later from your workspace dashboard.
          </p>
        </CardBody>
      </Card>
    </div>
  );
};
