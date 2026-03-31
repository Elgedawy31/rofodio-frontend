import React from 'react';
import { Button, Card, CardBody } from '@heroui/react';
import type { Workspace } from '../types/workspace';

interface WorkspaceOverviewTabProps {
  workspaceData: Workspace;
}

export const WorkspaceOverviewTab: React.FC<WorkspaceOverviewTabProps> = ({ workspaceData }) => {
  return (
    <div className="space-y-6 ">
      {/* Workspace Info Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 border-1 p-4  border-[#52525324] rounded-2xl">
        <div className="space-y-6">
          <div>
            <label className="text-sm font-medium text-gray-600 dark:text-gray-400">Workspace Name</label>
            <p className="text-base font-medium text-gray-900 dark:text-white mt-1">{workspaceData.name}</p>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-600 dark:text-gray-400">Domains</label>
            <p className="text-base font-medium text-gray-900 dark:text-white mt-1">{workspaceData.domains?.join(', ') || 'No domains'}</p>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-600 dark:text-gray-400">Created date</label>
            <p className="text-base font-medium text-gray-900 dark:text-white mt-1">{new Date(workspaceData.createdAt).toLocaleDateString()}</p>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-600 dark:text-gray-400">City</label>
            <p className="text-base font-medium text-gray-900 dark:text-white mt-1">{workspaceData.city}</p>
          </div>
        </div>

        <div className="space-y-6">
          <div>
            <label className="text-sm font-medium text-gray-600 dark:text-gray-400">Workspace Owner</label>
            <p className="text-base font-medium text-gray-900 dark:text-white mt-1">{workspaceData.admin?.fullName || 'No admin assigned'}</p>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-600 dark:text-gray-400">Admin Email</label>
            <p className="text-base font-medium text-gray-900 dark:text-white mt-1">{workspaceData.admin?.email || 'No email'}</p>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-600 dark:text-gray-400">Country</label>
            <p className="text-base font-medium text-gray-900 dark:text-white mt-1">{workspaceData.country}</p>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-600 dark:text-gray-400">Postal Code</label>
            <p className="text-base font-medium text-gray-900 dark:text-white mt-1">{workspaceData.postalCode}</p>
          </div>
        </div>
      </div>

      {/* Current Plan */}
      <Card className="bg-purple-50 dark:bg-purple-900/20 border-l-4 border-l-[#872AFF]  ">
        <CardBody className="p-6">
          <div className="flex justify-between items-start mb-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Current plan ({workspaceData.plan?.name || 'No plan assigned'})</h3>
            <div className="flex items-center gap-2">
              <Button size="sm" color="secondary" variant="flat">
                Annual
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
            <div>
              <span className="text-gray-600 dark:text-gray-400">Status:</span>
              <span className="ml-2 font-medium text-gray-900 dark:text-white">{workspaceData.isActive ? 'Active' : 'Inactive'}</span>
            </div>
            <div>
              <span className="text-gray-600 dark:text-gray-400">Created:</span>
              <span className="ml-2 font-medium text-gray-900 dark:text-white">{new Date(workspaceData.createdAt).toLocaleDateString()}</span>
            </div>
            <div>
              <span className="text-gray-600 dark:text-gray-400">Last Updated:</span>
              <span className="ml-2 font-medium text-gray-900 dark:text-white">{new Date(workspaceData.updatedAt).toLocaleDateString()}</span>
            </div>
          </div>
        </CardBody>
      </Card>

      {/* Workspace Members */}
      <Card className="bg-blue-50 dark:bg-blue-900/20 border-l-4 border-l-[#B4D4FF]">
        <CardBody className="p-6">
          <div className="flex justify-between items-start mb-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Workspace Members ({workspaceData.members?.length || 0})</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
            <div>
              <span className="text-gray-600 dark:text-gray-400">Total Members:</span>
              <span className="ml-2 font-medium text-gray-900 dark:text-white">{workspaceData.members?.length || 0}</span>
            </div>
            <div>
              <span className="text-gray-600 dark:text-gray-400">Admin Members:</span>
              <span className="ml-2 font-medium text-gray-900 dark:text-white">
                {workspaceData.members?.filter(member => member.isWorkspaceAdmin).length || 0}
              </span>
            </div>
            <div>
              <span className="text-gray-600 dark:text-gray-400">Email Accounts:</span>
              <span className="ml-2 font-medium text-gray-900 dark:text-white">{workspaceData.emails?.length || 0}</span>
            </div>
          </div>
        </CardBody>
      </Card>
    </div>
  );
};
