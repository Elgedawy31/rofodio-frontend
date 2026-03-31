import { Switch } from '@heroui/react';
import type { ModuleName } from '../types/plan';

interface VaultServiceSectionProps {
  modules: ModuleName[];
  config: {
    limits: {
      storageQouta?: number;
      maxFileSize?: number;
    };
  };
  onInputChange: (field: string, value: ModuleName[] | number | undefined) => void;
  errors: Record<string, string>;
}

const handleModuleToggle = (value: boolean, modules: ModuleName[], onInputChange: VaultServiceSectionProps['onInputChange']) => {
  if (value) {
    onInputChange('modules', [...modules, 'VAULT']);
  } else {
    onInputChange(
      'modules',
      modules.filter(m => m !== 'VAULT')
    );
  }
};

const handleNumberInputChange = (e: React.ChangeEvent<HTMLInputElement>, field: string, onInputChange: VaultServiceSectionProps['onInputChange']) => {
  const value = e.target.value === '' ? undefined : Number(e.target.value);
  onInputChange(field, value);
};

const VaultServiceSection: React.FC<VaultServiceSectionProps> = ({ modules, config, onInputChange, errors }) => {
  return (
    <div className="border dark:border-gray-600 rounded-2xl px-4 pt-6 pb-2">
      <div className="flex items-center justify-between mb-4">
        <span className="text-xl font-medium text-gray-900 dark:text-gray-300">Vault</span>
        <Switch
          isSelected={modules.includes('VAULT')}
          onValueChange={value => handleModuleToggle(value, modules, onInputChange)}
          color="secondary"
          size="sm"
        />
      </div>
      {modules.includes('VAULT') && (
        <>
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="relative">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Storage quota (GB)</label>
              <input
                type="number"
                value={config.limits.storageQouta ?? undefined}
                onChange={e => handleNumberInputChange(e, 'config.modules.VAULT.limits.storageQouta', onInputChange)}
                placeholder="Enter storage quota (GB)"
                min="1"
                className={`w-full px-4 py-3 border ${
                  errors['config.modules.VAULT.limits.storageQouta'] ? 'border-red-500' : 'border-gray-200 dark:border-gray-600'
                } rounded-lg placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-orange-500 focus:border-orange-500 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm`}
              />
            </div>
            <div className="relative">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Maximum uploads</label>
              <input
                type="number"
                value={config.limits.maxFileSize ?? undefined}
                onChange={e => handleNumberInputChange(e, 'config.modules.VAULT.limits.maxFileSize', onInputChange)}
                placeholder="Enter max uploads"
                min="1"
                className={`w-full px-4 py-3 border ${
                  errors['config.modules.VAULT.limits.maxFileSize'] ? 'border-red-500' : 'border-gray-200 dark:border-gray-600'
                } rounded-lg placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-orange-500 focus:border-orange-500 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm`}
              />
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default VaultServiceSection;
