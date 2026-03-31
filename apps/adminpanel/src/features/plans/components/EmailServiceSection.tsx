import { Switch } from '@heroui/react';
import type { ModuleName } from '../types/plan';

interface EmailServiceSectionProps {
  modules: ModuleName[];
  config: {
    limits: {
      maxEmails?: number;
      storageQouta?: number;
    };
  };
  onInputChange: (field: string, value: ModuleName[] | number | undefined) => void;
  errors: Record<string, string>;
}

const handleModuleToggle = (value: boolean, modules: ModuleName[], onInputChange: EmailServiceSectionProps['onInputChange']) => {
  if (value) {
    onInputChange('modules', [...modules, 'EMAILS']);
  } else {
    onInputChange(
      'modules',
      modules.filter(m => m !== 'EMAILS')
    );
  }
};

const handleNumberInputChange = (e: React.ChangeEvent<HTMLInputElement>, field: string, onInputChange: EmailServiceSectionProps['onInputChange']) => {
  const value = e.target.value === '' ? undefined : Number(e.target.value);
  onInputChange(field, value);
};

const EmailServiceSection: React.FC<EmailServiceSectionProps> = ({ modules, config, onInputChange, errors }) => {
  return (
    <div className="border dark:border-gray-600 rounded-2xl px-4 pt-6 pb-2">
      <div className="flex items-center justify-between mb-4">
        <span className="text-xl font-medium text-gray-900 dark:text-gray-300">Email</span>
        <Switch
          isSelected={modules.includes('EMAILS')}
          onValueChange={value => handleModuleToggle(value, modules, onInputChange)}
          color="secondary"
          size="sm"
        />
      </div>
      {modules.includes('EMAILS') && (
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="relative">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Maximum email accounts</label>
            <input
              type="number"
              value={config.limits.maxEmails ?? undefined}
              onChange={e => handleNumberInputChange(e, 'config.modules.EMAILS.limits.maxEmails', onInputChange)}
              placeholder="Enter max email accounts"
              className={`w-full px-4 py-3 border ${
                errors['config.modules.EMAILS.limits.maxEmails'] ? 'border-red-500' : 'border-gray-200 dark:border-gray-600'
              } rounded-lg placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-orange-500 focus:border-orange-500 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm`}
            />
            {errors['config.modules.EMAILS.limits.maxEmails'] && (
              <p className="mt-1 text-sm text-red-500">{errors['config.modules.EMAILS.limits.maxEmails']}</p>
            )}
          </div>
          <div className="relative">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Storage quota (GB)</label>
            <input
              type="number"
              value={config.limits.storageQouta ?? undefined}
              onChange={e => handleNumberInputChange(e, 'config.modules.EMAILS.limits.storageQouta', onInputChange)}
              placeholder="Enter storage quota (GB)"
              className={`w-full px-4 py-3 border ${
                errors['config.modules.EMAILS.limits.storageQouta'] ? 'border-red-500' : 'border-gray-200 dark:border-gray-600'
              } rounded-lg placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-orange-500 focus:border-orange-500 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm`}
            />
            {errors['config.modules.EMAILS.limits.storageQouta'] && (
              <p className="mt-1 text-sm text-red-500">{errors['config.modules.EMAILS.limits.storageQouta']}</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default EmailServiceSection;
