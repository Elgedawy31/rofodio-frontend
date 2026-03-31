import { Switch } from '@heroui/react';
import type { ModuleName } from '../types/plan';

interface CRMServiceSectionProps {
  modules: ModuleName[];
  config: {
    limits: {
      contacts?: number;
      projects?: number;
    };
  };
  onInputChange: (field: string, value: ModuleName[] | number | undefined) => void;
  errors: Record<string, string>;
}

const handleModuleToggle = (value: boolean, modules: ModuleName[], onInputChange: CRMServiceSectionProps['onInputChange']) => {
  if (value) {
    onInputChange('modules', [...modules, 'CRM']);
  } else {
    onInputChange(
      'modules',
      modules.filter(m => m !== 'CRM')
    );
  }
};

const handleNumberInputChange = (e: React.ChangeEvent<HTMLInputElement>, field: string, onInputChange: CRMServiceSectionProps['onInputChange']) => {
  const value = e.target.value === '' ? undefined : Number(e.target.value);
  onInputChange(field, value);
};

const CRMServiceSection: React.FC<CRMServiceSectionProps> = ({ modules, config, onInputChange, errors }) => {
  return (
    <div className="border dark:border-gray-600 rounded-2xl px-4 pt-6 pb-2">
      <div className="flex items-center justify-between mb-4">
        <span className="text-xl font-medium text-gray-900 dark:text-gray-300">CRM</span>
        <Switch
          isSelected={modules.includes('CRM')}
          onValueChange={value => handleModuleToggle(value, modules, onInputChange)}
          color="secondary"
          size="sm"
        />
      </div>
      {modules.includes('CRM') && (
        <>
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="relative">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Maximum allowed contacts</label>
              <input
                type="number"
                value={config.limits.contacts ?? undefined}
                onChange={e => handleNumberInputChange(e, 'config.modules.CRM.limits.contacts', onInputChange)}
                placeholder="Enter max contacts"
                className={`w-full px-4 py-3 border ${
                  errors['config.modules.CRM.limits.contacts'] ? 'border-red-500' : 'border-gray-200 dark:border-gray-600'
                } rounded-lg placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-orange-500 focus:border-orange-500 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm`}
              />
              {errors['config.modules.CRM.limits.contacts'] && (
                <p className="mt-1 text-sm text-red-500">{errors['config.modules.CRM.limits.contacts']}</p>
              )}
            </div>
            <div className="relative">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Maximum allowed projects</label>
              <input
                type="number"
                value={config.limits.projects ?? undefined}
                onChange={e => handleNumberInputChange(e, 'config.modules.CRM.limits.projects', onInputChange)}
                placeholder="Enter max projects"
                className={`w-full px-4 py-3 border ${
                  errors['config.modules.CRM.limits.projects'] ? 'border-red-500' : 'border-gray-200 dark:border-gray-600'
                } rounded-lg placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-orange-500 focus:border-orange-500 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm`}
              />
              {errors['config.modules.CRM.limits.projects'] && (
                <p className="mt-1 text-sm text-red-500">{errors['config.modules.CRM.limits.projects']}</p>
              )}
            </div>
          </div>
          <div className="col-span-2">
            <span className="text-sm text-gray-600 dark:text-gray-400 ml-3">0 Unlimited</span>
          </div>
        </>
      )}
    </div>
  );
};

export default CRMServiceSection;
