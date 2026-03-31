import { Switch } from '@heroui/react';
import type { ModuleName } from '../types/plan';

interface MessengerServiceSectionProps {
  modules: ModuleName[];
  config: {
    limits: {
      retention?: number;
      interval?: string;
    };
  };
  onInputChange: (field: string, value: ModuleName[] | number | string | undefined) => void;
  errors: Record<string, string>;
}

const handleModuleToggle = (value: boolean, modules: ModuleName[], onInputChange: MessengerServiceSectionProps['onInputChange']) => {
  if (value) {
    onInputChange('modules', [...modules, 'MESSENGER']);
  } else {
    onInputChange(
      'modules',
      modules.filter(m => m !== 'MESSENGER')
    );
  }
};

const handleNumberInputChange = (
  e: React.ChangeEvent<HTMLInputElement>,
  field: string,
  onInputChange: MessengerServiceSectionProps['onInputChange']
) => {
  const value = e.target.value === '' ? undefined : Number(e.target.value);
  onInputChange(field, value);
};

const handleInputChange = (
  e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  field: string,
  onInputChange: MessengerServiceSectionProps['onInputChange']
) => {
  const value = e.target.value === '' ? undefined : e.target.value;
  onInputChange(field, value);
};

const MessengerServiceSection: React.FC<MessengerServiceSectionProps> = ({ modules, config, onInputChange, errors }) => {
  return (
    <div className="border dark:border-gray-600 rounded-2xl px-4 pt-6 pb-2">
      <div className="flex items-center justify-between mb-4">
        <span className="text-xl font-medium text-gray-900 dark:text-gray-300">Messenger</span>
        <Switch
          isSelected={modules.includes('MESSENGER')}
          onValueChange={value => handleModuleToggle(value, modules, onInputChange)}
          color="secondary"
          size="sm"
        />
      </div>
      {modules.includes('MESSENGER') && (
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="relative">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Retention days</label>
            <input
              type="number"
              value={config.limits.retention ?? undefined}
              onChange={e => handleNumberInputChange(e, 'config.modules.MESSENGER.limits.retention', onInputChange)}
              placeholder="Enter retention days"
              min="1"
              className={`w-full px-4 py-3 border ${
                errors['config.modules.MESSENGER.limits.retention'] ? 'border-red-500' : 'border-gray-200 dark:border-gray-600'
              } rounded-lg placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-orange-500 focus:border-orange-500 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm`}
            />
          </div>
          <div className="relative w-full">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Interval</label>
            <select
              value={config.limits.interval ?? undefined}
              onChange={e => handleInputChange(e, 'config.modules.MESSENGER.limits.interval', onInputChange)}
              className={`w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm text-sm text-gray-500 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 bg-white dark:bg-gray-800 ${
                errors['config.modules.MESSENGER.limits.interval'] ? 'border-red-500' : 'border-gray-200 dark:border-gray-600'
              }`}>
              <option value="">Select Interval</option>
              <option value="day">Day</option>
              <option value="week">Week</option>
              <option value="month">Month</option>
              <option value="year">Year</option>
            </select>
            {errors['config.modules.MESSENGER.limits.interval'] && (
              <p className="mt-1 text-sm text-red-500">{errors['config.modules.MESSENGER.limits.interval']}</p>
            )}
          </div>
        </div>
      )}
      {modules.includes('MESSENGER') && (
        <div className="col-span-2">
          <span className="text-sm text-gray-600 dark:text-gray-400 ml-3">0 Unlimited</span>
        </div>
      )}
    </div>
  );
};

export default MessengerServiceSection;
