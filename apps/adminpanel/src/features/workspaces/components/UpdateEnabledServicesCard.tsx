import React from 'react';
import { Button } from '@heroui/react';
import { Settings, Users, Database, Calendar } from 'lucide-react';
import CardContainer from '@rofodio/ui/card-container';

import { ServicesTabCard } from './ServicesTabCard';

interface UpdateEnabledServicesCardProps {
  onManageServices: () => void;
}

export const UpdateEnabledServicesCard: React.FC<UpdateEnabledServicesCardProps> = ({ onManageServices }) => {
  // Mock enabled services data - only showing enabled services
  const enabledServicesData = [
    {
      id: '1',
      title: 'CRM',
      description: 'Customer Management',
      icon: Users,
      iconBgColor: 'bg-purple-100 dark:bg-purple-900/20',
      iconColor: 'text-purple-600 dark:text-purple-400',
      isEnabled: true,
      currentUsage: 1245,
      maxUsage: 5000,
      progressColor: 'bg-gradient-to-r from-purple-500 to-purple-600',
      progressBgColor: 'bg-gray-100 dark:bg-gray-700',
    },
    {
      id: '2',
      title: 'Vault',
      description: 'Secure storage',
      icon: Database,
      iconBgColor: 'bg-pink-100 dark:bg-pink-900/20',
      iconColor: 'text-pink-600 dark:text-pink-400',
      isEnabled: true,
      currentUsage: 1245,
      maxUsage: 5000,
      progressColor: 'bg-gradient-to-r from-pink-500 to-pink-600',
      progressBgColor: 'bg-gray-100 dark:bg-gray-700',
    },
    {
      id: '3',
      title: 'Automation',
      description: 'Task Streamlining',
      icon: Settings,
      iconBgColor: 'bg-orange-100 dark:bg-orange-900/20',
      iconColor: 'text-orange-600 dark:text-orange-400',
      isEnabled: true,
      currentUsage: 1245,
      maxUsage: 5000,
      progressColor: 'bg-gradient-to-r from-orange-500 to-orange-600',
      progressBgColor: 'bg-gray-100 dark:bg-gray-700',
    },
    {
      id: '4',
      title: 'Communication System',
      description: 'Performance Metrics',
      icon: Calendar,
      iconBgColor: 'bg-blue-100 dark:bg-blue-900/20',
      iconColor: 'text-blue-600 dark:text-blue-400',
      isEnabled: true,
      currentUsage: 1245,
      maxUsage: 5000,
      progressColor: 'bg-gradient-to-r from-blue-500 to-blue-600',
      progressBgColor: 'bg-gray-100 dark:bg-gray-700',
    },
  ];

  const handleToggleService = (serviceId: string, enabled: boolean) => {
    console.log(`Service ${serviceId} toggled to ${enabled}`);
    // Handle service toggle logic here
  };

  const handleManageService = (serviceId: string) => {
    console.log(`Managing service ${serviceId}`);
    // Handle individual service management logic here
  };

  return (
    <CardContainer className="relative">
      {/* Card Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-100 dark:bg-blue-900/20 rounded-lg">
            <Settings className="w-6 h-6 text-blue-600 dark:text-blue-400" />
          </div>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Enabled services</h2>
        </div>

        {/* Manage Button */}
        <Button
          onPress={onManageServices}
          className="bg-[#14004A] dark:bg-[#6B5CA9] text-white hover:bg-[#14004A]/90 dark:hover:bg-[#6B5CA9]/90 px-6 py-2 font-medium">
          Manage
        </Button>
      </div>

      {/* Services Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {enabledServicesData.map(service => (
          <ServicesTabCard
            key={service.id}
            title={service.title}
            description={service.description}
            icon={service.icon}
            iconBgColor={service.iconBgColor}
            iconColor={service.iconColor}
            isEnabled={service.isEnabled}
            onToggle={enabled => handleToggleService(service.id, enabled)}
            currentUsage={service.currentUsage}
            maxUsage={service.maxUsage}
            progressColor={service.progressColor}
            progressBgColor={service.progressBgColor}
            onButtonClick={() => handleManageService(service.id)}
          />
        ))}
      </div>
    </CardContainer>
  );
};
