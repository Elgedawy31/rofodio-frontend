import React from 'react';
import { Cuboid } from 'lucide-react';
import type { PlanServicesStepProps } from '../types/plan';
import { CommunicationServiceSection } from './index';
import { EmailServiceSection } from './index';
import { CRMServiceSection } from './index';
import { VaultServiceSection } from './index';
import { MessengerServiceSection } from './index';
import { MeetingServiceSection } from './index';
import { SolaresServiceSection } from './index';

const PlanServicesStep: React.FC<PlanServicesStepProps> = ({ formData, onInputChange, errors }) => {
  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-3">
        <Cuboid className="h-6 w-6 text-gray-600 dark:text-gray-400" />
        <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">Services</h3>
      </div>

      <CommunicationServiceSection
        modules={formData.modules}
        config={formData.config.modules.COMMUNICATION || {}}
        onInputChange={onInputChange}
        errors={errors}
      />

      <EmailServiceSection modules={formData.modules} config={formData.config.modules.EMAILS || {}} onInputChange={onInputChange} errors={errors} />

      <CRMServiceSection modules={formData.modules} config={formData.config.modules.CRM || {}} onInputChange={onInputChange} errors={errors} />

      <VaultServiceSection modules={formData.modules} config={formData.config.modules.VAULT || {}} onInputChange={onInputChange} errors={errors} />

      <MessengerServiceSection
        modules={formData.modules}
        config={formData.config.modules.MESSENGER || {}}
        onInputChange={onInputChange}
        errors={errors}
      />

      <MeetingServiceSection
        modules={formData.modules}
        config={formData.config.modules.MEETINGS || {}}
        onInputChange={onInputChange}
        errors={errors}
      />

      <SolaresServiceSection
        modules={formData.modules}
        config={formData.config.modules.SOLARIS || {}}
        onInputChange={onInputChange}
        errors={errors}
      />
    </div>
  );
};

export default PlanServicesStep;
