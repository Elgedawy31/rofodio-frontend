import React from 'react';
import { Button, Switch } from '@heroui/react';
import type { LucideIcon } from 'lucide-react';
import CardContainer from '@rofodio/ui/card-container';

interface ServicesTabCardProps {
  // Service info
  title: string;
  description: string;
  icon: LucideIcon;
  iconBgColor?: string;
  iconColor?: string;

  // Toggle functionality
  isEnabled?: boolean;
  onToggle?: (enabled: boolean) => void;

  // Usage/Progress
  currentUsage?: number;
  maxUsage?: number;
  usageLabel?: string;
  progressColor?: string;
  progressBgColor?: string;

  // Button
  buttonText?: string;
  onButtonClick?: () => void;
  buttonDisabled?: boolean;

  // Card styling
  className?: string;
}

export function ServicesTabCard({
  title,
  description,
  icon: Icon,
  iconBgColor = 'bg-purple-100 dark:bg-purple-900/20',
  iconColor = 'text-purple-600 dark:text-purple-400',
  isEnabled = false,
  onToggle,
  currentUsage = 0,
  maxUsage = 100,
  usageLabel = 'Usage',
  progressColor = 'bg-gradient-to-r from-purple-500 to-purple-600',
  progressBgColor = 'bg-gray-100 dark:bg-gray-700',
  buttonText = 'Manage',
  onButtonClick,
  buttonDisabled = false,
  className = '',
}: ServicesTabCardProps) {
  const [switchEnabled, setSwitchEnabled] = React.useState(isEnabled);

  const progressPercentage = maxUsage > 0 ? (currentUsage / maxUsage) * 100 : 0;

  const formatUsageNumber = (num: number) => {
    if (num >= 1000) {
      return (num / 1000).toFixed(num % 1000 === 0 ? 0 : 3).replace(/\.?0+$/, '') + 'K';
    }
    return num.toString();
  };

  const handleToggle = (enabled: boolean) => {
    setSwitchEnabled(enabled);
    onToggle?.(enabled);
  };

  // Update internal state when prop changes
  React.useEffect(() => {
    setSwitchEnabled(isEnabled);
  }, [isEnabled]);

  return (
    <CardContainer className={`space-y-6 ${className}`}>
      {/* Header Section */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4">
          {/* Icon */}
          <div className={`min-w-14 h-14 rounded-2xl flex items-center justify-center ${iconBgColor}`}>
            <Icon className={`w-6 h-6 ${iconColor}`} />
          </div>

          {/* Title and Description */}
          <div className="space-y-1">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{title}</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">{description}</p>
          </div>
        </div>

        {/* Toggle Switch */}
        <Switch
          isSelected={switchEnabled}
          onValueChange={handleToggle}
          classNames={{
            base: `inline-flex flex-row-reverse w-full max-w-md bg-transparent hover:bg-transparent items-center justify-between cursor-pointer rounded-lg gap-2 p-0 border-0`,
            wrapper: `p-0 h-6 overflow-visible ${switchEnabled ? iconBgColor : ''}`,
            thumb: [
              'w-5 h-5 border-2 shadow-lg',
              'group-data-[hover=true]:border-primary',
              'group-data-[selected=true]:ml-6',
              'group-data-[pressed=true]:w-6',
              'group-data-[selected]:group-data-[pressed]:ml-5',
            ],
          }}
        />
      </div>

      {/* Usage Section */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{usageLabel}</span>
          <span className="text-sm font-medium text-gray-900 dark:text-white">
            {formatUsageNumber(currentUsage)}/{formatUsageNumber(maxUsage)}
          </span>
        </div>

        {/* Custom Progress Bar */}
        <div className="w-full">
          <div className={`w-full h-2 rounded-full border border-gray-200 dark:border-gray-600 ${progressBgColor} overflow-hidden`}>
            <div
              className={`h-full rounded-full transition-all duration-300 ease-out ${progressColor}`}
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
        </div>
      </div>

      {/* Manage Button */}
      <Button
        onClick={onButtonClick}
        disabled={buttonDisabled}
        className="w-full h-12 bg-transparent border-2 border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 hover:border-gray-300 dark:hover:border-gray-500 font-medium rounded-xl transition-colors duration-200"
        variant="bordered">
        {buttonText}
      </Button>
    </CardContainer>
  );
}
