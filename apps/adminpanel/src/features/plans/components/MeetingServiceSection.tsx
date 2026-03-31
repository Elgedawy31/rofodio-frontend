import { Switch } from '@heroui/react';
import type { ModuleName } from '../types/plan';

interface MeetingServiceSectionProps {
  modules: ModuleName[];
  config: {
    limits: {
      minutes?: number;
      attendants?: number;
    };
  };
  onInputChange: (field: string, value: ModuleName[] | number | undefined) => void;
  errors: Record<string, string>;
}

const handleModuleToggle = (value: boolean, modules: ModuleName[], onInputChange: MeetingServiceSectionProps['onInputChange']) => {
  if (value) {
    onInputChange('modules', [...modules, 'MEETINGS']);
  } else {
    onInputChange(
      'modules',
      modules.filter(m => m !== 'MEETINGS')
    );
  }
};

const handleNumberInputChange = (
  e: React.ChangeEvent<HTMLInputElement>,
  field: string,
  onInputChange: MeetingServiceSectionProps['onInputChange']
) => {
  const value = e.target.value === '' ? undefined : Number(e.target.value);
  onInputChange(field, value);
};

const MeetingServiceSection: React.FC<MeetingServiceSectionProps> = ({ modules, config, onInputChange, errors }) => {
  return (
    <div className="border dark:border-gray-600 rounded-2xl px-4 pt-6 pb-2">
      <div className="flex items-center justify-between mb-4">
        <span className="text-xl font-medium text-gray-900 dark:text-gray-300">Meeting</span>
        <Switch
          isSelected={modules.includes('MEETINGS')}
          onValueChange={value => handleModuleToggle(value, modules, onInputChange)}
          color="secondary"
          size="sm"
        />
      </div>
      {modules.includes('MEETINGS') && (
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">Maximum meeting time (minutes)</label>
            <input
              type="number"
              value={config.limits.minutes ?? undefined}
              onChange={e => handleNumberInputChange(e, 'config.modules.MEETINGS.limits.minutes', onInputChange)}
              placeholder="Enter minutes"
              min="1"
              className={`w-full px-4 py-3 border ${
                errors['config.modules.MEETINGS.limits.minutes'] ? 'border-red-500' : 'border-gray-200 dark:border-gray-600'
              } rounded-lg placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-orange-500 focus:border-orange-500 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm`}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">Maximum attendants</label>
            <input
              type="number"
              value={config.limits.attendants ?? undefined}
              onChange={e => handleNumberInputChange(e, 'config.modules.MEETINGS.limits.attendants', onInputChange)}
              placeholder="Enter max attendants"
              min="1"
              className={`w-full px-4 py-3 border ${
                errors['config.modules.MEETINGS.limits.attendants'] ? 'border-red-500' : 'border-gray-200 dark:border-gray-600'
              } rounded-lg placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-orange-500 focus:border-orange-500 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm`}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default MeetingServiceSection;
