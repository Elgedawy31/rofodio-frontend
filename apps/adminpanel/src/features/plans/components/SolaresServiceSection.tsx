import { Switch } from '@heroui/react';
import type { ModuleName } from '../types/plan';

interface SolaresServiceSectionProps {
  modules: ModuleName[];
  config: {
    limits: {
      tokens?: number;
    };
  };
  onInputChange: (field: string, value: ModuleName[] | number | undefined) => void;
  errors: Record<string, string>;
}

const handleModuleToggle = (value: boolean, modules: ModuleName[], onInputChange: SolaresServiceSectionProps['onInputChange']) => {
  if (value) {
    onInputChange('modules', [...modules, 'SOLARIS']);
  } else {
    onInputChange(
      'modules',
      modules.filter(m => m !== 'SOLARIS')
    );
  }
};

const handleNumberInputChange = (
  e: React.ChangeEvent<HTMLInputElement>,
  field: string,
  onInputChange: SolaresServiceSectionProps['onInputChange']
) => {
  const value = e.target.value === '' ? undefined : Number(e.target.value);
  onInputChange(field, value);
};

const SolaresServiceSection: React.FC<SolaresServiceSectionProps> = ({ modules, config, onInputChange, errors }) => {
  return (
    <div className="border dark:border-gray-600 rounded-2xl px-4 pt-6 pb-2">
      <div className="flex items-center justify-between mb-4">
        <span className="text-xl font-medium text-gray-900 dark:text-gray-300">Solares</span>
        <Switch
          isSelected={modules.includes('SOLARIS')}
          onValueChange={value => handleModuleToggle(value, modules, onInputChange)}
          color="secondary"
          size="sm"
        />
      </div>
      {modules.includes('SOLARIS') && (
        <div className="grid grid-cols-1 gap-4 mb-4">
          <div className="relative">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Token limit</label>
            <input
              type="number"
              value={config.limits.tokens ?? undefined}
              onChange={e => handleNumberInputChange(e, 'config.modules.SOLARIS.limits.tokens', onInputChange)}
              placeholder="Enter token limit"
              min="1"
              className={`w-full px-4 py-3 border ${
                errors['config.modules.SOLARIS.limits.tokens'] ? 'border-red-500' : 'border-gray-200 dark:border-gray-600'
              } rounded-lg placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-orange-500 focus:border-orange-500 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm`}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default SolaresServiceSection;
