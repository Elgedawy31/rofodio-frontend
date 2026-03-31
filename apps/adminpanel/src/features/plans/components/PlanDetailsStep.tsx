import React from 'react';
import { Switch } from '@heroui/react';
import { Settings } from 'lucide-react';
import type { PlanDetailsStepProps } from '../types/plan';

const PlanDetailsStep: React.FC<PlanDetailsStepProps> = ({ formData, onInputChange, errors }) => {
  return (
    <div className="space-y-5">
      {/* Details Header with Active Toggle */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <Settings className="h-6 w-6 text-gray-600 dark:text-gray-400" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">Details</h3>
        </div>
        <div className="flex items-center space-x-2">
          <span className="text-sm text-gray-600 dark:text-gray-400">Active</span>
          <Switch isSelected={formData.isActive} onValueChange={isActive => onInputChange('isActive', isActive)} color="secondary" size="sm" />
        </div>
      </div>

      {/* Plan Name */}
      <div>
        <label htmlFor="planName" className="block text-sm font-medium text-gray-900 dark:text-gray-100 mb-2">
          Plan Name
        </label>
        <input
          type="text"
          id="name"
          placeholder="Enter Plan Name"
          value={formData.name}
          onChange={e => onInputChange('name', e.target.value)}
          className={`w-full px-4 py-3 border ${
            errors.name ? 'border-red-500' : 'border-gray-200 dark:border-gray-600'
          } rounded-lg placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-orange-500 focus:border-orange-500 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm`}
        />
        {errors.name && <p className="mt-1 text-sm text-red-500">{errors.name}</p>}
      </div>

      {/* Description */}
      <div>
        <label htmlFor="description" className="block text-sm font-medium text-gray-900 dark:text-gray-100 mb-2">
          Description
        </label>
        <textarea
          id="description"
          rows={3}
          placeholder="Write Description"
          value={formData.description}
          onChange={e => onInputChange('description', e.target.value)}
          className={`w-full px-4 py-3 border ${
            errors.description ? 'border-red-500' : 'border-gray-200 dark:border-gray-600'
          } rounded-lg placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-orange-500 focus:border-orange-500 resize-none bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm`}
        />
        {errors.description && <p className="mt-1 text-sm text-red-500">{errors.description}</p>}
      </div>

      {/* Max Users */}
      <div>
        <label htmlFor="maxUsers" className="block text-sm font-medium text-gray-900 dark:text-gray-100 mb-2">
          Max Users
        </label>
        <div className="relative">
          <input
            type="number"
            id="maxUsers"
            placeholder="Enter Max Users"
            value={formData.config?.global?.limits?.users ?? undefined}
            onChange={e => onInputChange('config.global.limits.users', Number(e.target.value))}
            min="1"
            className={`w-full px-4 py-3 pr-10 border ${
              errors['config.global.limits.users'] ? 'border-red-500' : 'border-gray-200 dark:border-gray-600'
            } rounded-lg placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-orange-500 focus:border-orange-500 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm`}
          />
          {errors['config.global.limits.users'] && <p className="mt-1 text-sm text-red-600">{errors['config.global.limits.users']}</p>}
        </div>
        <div className="flex items-center mt-1">
          <span className="text-xs text-gray-500 dark:text-gray-400">0 Unlimited</span>
        </div>
      </div>

      {/* Max Domains */}
      <div>
        <label htmlFor="maxDomains" className="block text-sm font-medium text-gray-900 dark:text-gray-100 mb-2">
          Max Domains
        </label>
        <div className="relative">
          <input
            type="number"
            id="maxDomains"
            placeholder="Enter Max Domains"
            value={formData.config?.global?.limits?.domains ?? undefined}
            onChange={e => onInputChange('config.global.limits.domains', Number(e.target.value))}
            min="1"
            className={`w-full px-4 py-3 pr-10 border ${
              errors['config.global.limits.domains'] ? 'border-red-500' : 'border-gray-200 dark:border-gray-600'
            } rounded-lg placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-orange-500 focus:border-orange-500 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm`}
          />
          {errors['config.global.limits.domains'] && <p className="mt-1 text-sm text-red-600">{errors['config.global.limits.domains']}</p>}
        </div>
      </div>

      {/* Max Websites */}
      <div>
        <label htmlFor="maxWebsites" className="block text-sm font-medium text-gray-900 dark:text-gray-100 mb-2">
          Max Websites
        </label>
        <div className="relative">
          <input
            type="number"
            id="maxWebsites"
            placeholder="Enter Max Websites"
            value={formData.config?.global?.limits?.websites ?? undefined}
            onChange={e => onInputChange('config.global.limits.websites', Number(e.target.value))}
            min="1"
            className={`w-full px-4 py-3 pr-10 border ${
              errors['config.global.limits.websites'] ? 'border-red-500' : 'border-gray-200 dark:border-gray-600'
            } rounded-lg placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-orange-500 focus:border-orange-500 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm`}
          />
          {errors['config.global.limits.websites'] && <p className="mt-1 text-sm text-red-600">{errors['config.global.limits.websites']}</p>}
        </div>
      </div>

      <div>
        <label htmlFor="status" className="block text-sm font-medium text-gray-900 dark:text-gray-100 mb-2">
          Status
        </label>
        <select
          id="status"
          value={formData.status}
          onChange={e => onInputChange('status', e.target.value)}
          className={`w-full px-4 py-3 border ${
            errors.status ? 'border-red-500' : 'border-gray-200 dark:border-gray-600'
          } rounded-lg focus:outline-none focus:ring-1 focus:ring-orange-500 focus:border-orange-500 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm`}>
          <option value="public">Public</option>
          <option value="private">Private</option>
        </select>
        {errors.status && <p className="mt-1 text-sm text-red-500">{errors.status}</p>}
      </div>
    </div>
  );
};

export default PlanDetailsStep;
