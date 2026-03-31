import { Switch } from '@heroui/react';
import type { ModuleName } from '../types/plan';

interface CommunicationServiceSectionProps {
  modules: ModuleName[];
  config: {
    limits: {
      maxSystemNumbers?: number;
      callMinutes?: number;
      sms?: number;
      mms?: number;
    };
    features?: {
      calls?: boolean;
      callRecording?: boolean;
      sms?: boolean;
      mms?: boolean;
    };
  };
  onInputChange: (
    field: string,
    value:
      | ModuleName[]
      | number
      | undefined
      | {
          calls?: boolean;
          callRecording?: boolean;
          sms?: boolean;
          mms?: boolean;
        }
  ) => void;
  errors: Record<string, string>;
}

const handleModuleToggle = (value: boolean, modules: ModuleName[], onInputChange: CommunicationServiceSectionProps['onInputChange']) => {
  if (value) {
    onInputChange('modules', [...modules, 'COMMUNICATION']);
  } else {
    onInputChange(
      'modules',
      modules.filter(m => m !== 'COMMUNICATION')
    );
  }
};

const handleNumberInputChange = (
  e: React.ChangeEvent<HTMLInputElement>,
  field: string,
  onInputChange: CommunicationServiceSectionProps['onInputChange']
) => {
  const value = e.target.value === '' ? undefined : Number(e.target.value);
  onInputChange(field, value);
};

const handleSelectChange = (
  e: React.ChangeEvent<HTMLSelectElement>,
  field: string,
  onInputChange: CommunicationServiceSectionProps['onInputChange']
) => {
  const value = e.target.value === '' ? undefined : Number(e.target.value);
  onInputChange(field, value);
};

const handleFeatureToggle = (
  feature: keyof NonNullable<CommunicationServiceSectionProps['config']['features']>,
  value: boolean,
  currentFeatures: CommunicationServiceSectionProps['config']['features'],
  onInputChange: CommunicationServiceSectionProps['onInputChange']
) => {
  const updatedFeatures = {
    ...(currentFeatures || {}),
    [feature]: value,
  };
  onInputChange('config.modules.COMMUNICATION.features', updatedFeatures);
};

const CommunicationServiceSection: React.FC<CommunicationServiceSectionProps> = ({ modules, config, onInputChange, errors }) => {
  return (
    <div className="border dark:border-gray-600 rounded-2xl px-4 pt-6 pb-2">
      <div className="flex items-center justify-between mb-4">
        <span className="text-xl font-medium text-gray-900 dark:text-gray-300">Communication System</span>
        <Switch
          isSelected={modules.includes('COMMUNICATION')}
          onValueChange={value => handleModuleToggle(value, modules, onInputChange)}
          color="secondary"
          size="sm"
        />
      </div>
      {modules.includes('COMMUNICATION') && (
        <div className="space-y-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">Maximum system phone numbers</label>
            <input
              type="number"
              value={config.limits.maxSystemNumbers || ''}
              onChange={e => handleNumberInputChange(e, 'config.modules.COMMUNICATION.limits.maxSystemNumbers', onInputChange)}
              placeholder="At least one"
              min="1"
              className={`w-full px-4 py-3 border ${
                errors['config.modules.COMMUNICATION.limits.maxSystemNumbers'] ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
              } rounded-lg placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-orange-500 focus:border-orange-500 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm`}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-3">Calls</label>
            <div className="space-y-3">
              <div className="flex items-center justify-between border px-[18px] py-[9px] bg-white dark:bg-transparent border-gray-300 dark:border-gray-600 rounded-lg w-full">
                <span className="text-sm text-gray-600 dark:text-gray-400">Call Enabled</span>
                <Switch
                  isSelected={config.features?.calls ?? true}
                  onValueChange={value => handleFeatureToggle('calls', value, config.features, onInputChange)}
                  color="secondary"
                  size="sm"
                />
              </div>
              <div className="flex space-x-3 w-full">
                <div
                  className={`flex items-center justify-between border px-[18px] py-[9px] h-11 ${
                    !config.features?.calls ? 'bg-gray-100 dark:bg-gray-700' : 'bg-white dark:bg-transparent'
                  } border-gray-300 dark:border-gray-600 rounded-lg w-full`}>
                  <span className={`text-sm ${!config.features?.calls ? 'text-gray-400 dark:text-gray-500' : 'text-gray-600 dark:text-gray-400'}`}>
                    Call Recording Enabled
                  </span>
                  <Switch
                    isSelected={config.features?.callRecording ?? true}
                    onValueChange={value => handleFeatureToggle('callRecording', value, config.features, onInputChange)}
                    color="secondary"
                    size="sm"
                    isDisabled={!config.features?.calls}
                  />
                </div>
                <div className="relative w-full">
                  <select
                    value={config.limits.callMinutes ?? undefined}
                    onChange={e => handleSelectChange(e, 'config.modules.COMMUNICATION.limits.callMinutes', onInputChange)}
                    disabled={!config.features?.calls}
                    className={`w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm text-sm ${
                      !config.features?.calls ? 'text-gray-400 dark:text-gray-500' : 'text-gray-500 dark:text-gray-100'
                    } focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 ${
                      !config.features?.calls ? 'bg-gray-100 dark:bg-gray-700' : 'bg-white dark:bg-gray-800'
                    }`}>
                    <option value="">Call Limit (Minutes/Month)</option>
                    <option value="1000">1000 minutes</option>
                    <option value="5000">5000 minutes</option>
                    <option value="10000">10000 minutes</option>
                    <option value="50000">50000 minutes</option>
                  </select>
                  {errors['config.modules.COMMUNICATION.limits.callMinutes'] && (
                    <p className="mt-1 text-sm text-red-500">{errors['config.modules.COMMUNICATION.limits.callMinutes']}</p>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-3">SMS</label>
            <div className="space-y-3">
              <div className="flex items-center justify-between border px-4 py-3 bg-white dark:bg-transparent border-gray-300 dark:border-gray-600 rounded-lg">
                <span className="text-sm text-gray-600 dark:text-gray-400">SMS Allowed</span>
                <Switch
                  isSelected={config.features?.sms ?? true}
                  onValueChange={value => handleFeatureToggle('sms', value, config.features, onInputChange)}
                  color="secondary"
                  size="sm"
                />
              </div>
              <div className="relative">
                <select
                  value={config.limits.sms ?? undefined}
                  onChange={e => handleSelectChange(e, 'config.modules.COMMUNICATION.limits.sms', onInputChange)}
                  disabled={!config.features?.sms}
                  className={`w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm text-sm ${
                    !config.features?.sms ? 'text-gray-400 dark:text-gray-500' : 'text-gray-500 dark:text-gray-100'
                  } focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 ${
                    !config.features?.sms ? 'bg-gray-100 dark:bg-gray-700' : 'bg-white dark:bg-gray-800'
                  }`}>
                  <option value="">SMS Limit (Messages/Month)</option>
                  {/* <option value="unlimited">Unlimited</option> */}
                  <option value="1000">1000 messages</option>
                  <option value="5000">5000 messages</option>
                </select>
                {errors['config.modules.COMMUNICATION.limits.sms'] && (
                  <p className="mt-1 text-sm text-red-500">{errors['config.modules.COMMUNICATION.limits.sms']}</p>
                )}
              </div>
            </div>
          </div>

          <div className="flex space-x-3 w-full">
            <div className="flex items-center justify-between border px-[18px] py-[9px] bg-white dark:bg-transparent border-gray-300 dark:border-gray-600 rounded-lg w-full h-11">
              <span className="text-sm text-gray-600 dark:text-gray-400">MMS Allowed</span>
              <Switch
                isSelected={config.features?.mms ?? true}
                onValueChange={value => handleFeatureToggle('mms', value, config.features, onInputChange)}
                color="secondary"
                size="sm"
              />
            </div>
            <div className="relative w-full">
              <select
                value={config.limits.mms ?? undefined}
                onChange={e => handleSelectChange(e, 'config.modules.COMMUNICATION.limits.mms', onInputChange)}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm text-sm text-gray-500 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 bg-white dark:bg-gray-800">
                <option value="">MMS Limit (Messages/Month)</option>
                {/* <option value="unlimited">Unlimited</option> */}
                <option value="500">500 messages</option>
                <option value="1000">1000 messages</option>
              </select>
              {errors['config.modules.COMMUNICATION.limits.mms'] && (
                <p className="mt-1 text-sm text-red-500">{errors['config.modules.COMMUNICATION.limits.mms']}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CommunicationServiceSection;
