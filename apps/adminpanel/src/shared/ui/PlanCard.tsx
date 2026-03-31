import React from 'react';
import { Card, CardBody, Button, Chip } from '@heroui/react';

interface PlanCardProps {
  name: string;
  price: string;
  period: string;
  description: string;
  isActive?: boolean;
  onUpgrade?: () => void;
  className?: string;
}

export const PlanCard: React.FC<PlanCardProps> = ({ name, price, period, description, isActive = false, onUpgrade, className = '' }) => {
  return (
    <Card className={`dark:bg-gray-800/50 ${className}`}>
      <CardBody className="p-6">
        <div className="space-y-4">
          {/* Plan Name and Status */}
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{name}</h3>
            {isActive && (
              <Chip color="success" variant="flat" size="sm">
                Active plan
              </Chip>
            )}
          </div>

          {/* Price */}
          <div>
            <div className="text-3xl font-bold text-gray-900 dark:text-white">{price}</div>
            <div className="text-sm text-gray-500 dark:text-gray-400">{period}</div>
          </div>

          {/* Description */}
          <p className="text-sm text-gray-600 dark:text-gray-400">{description}</p>

          {/* Action Button */}
          <Button color={isActive ? 'default' : 'secondary'} variant={isActive ? 'flat' : 'solid'} className="w-full" onClick={onUpgrade}>
            {isActive ? 'Current plan' : 'Upgrade plan'}
          </Button>
        </div>
      </CardBody>
    </Card>
  );
};
