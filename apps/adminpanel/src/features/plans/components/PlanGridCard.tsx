import { Button, Card, CardBody, CardHeader, Chip, Switch } from '@heroui/react';
import React from 'react';

interface PlanGridCardProps {
  id: string;
  name: string;
  badge?: string;
  description: string;
  price: string;
  users: number;
  status: 'Active' | 'Inactive';
  onToggleStatus: (params: { id: string; isActive: boolean }) => void;
  onManage: (id: string) => void;
  isToggling: boolean;
}

const PlanGridCard: React.FC<PlanGridCardProps> = ({ id, name, badge, description, price, users, status, onToggleStatus, onManage, isToggling }) => {
  return (
    <Card className="hover:shadow-md transition-shadow dark:bg-gray-800/50">
      <CardHeader>
        <div className="flex items-start justify-between w-full">
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-semibold ">{name}</h3>
            {badge && (
              <Chip color={badge === 'POPULAR' ? 'primary' : 'default'} variant="flat" size="sm">
                {badge}
              </Chip>
            )}
          </div>
          <Switch
            isSelected={status === 'Active'}
            onValueChange={() => onToggleStatus({ id, isActive: status !== 'Active' })}
            color={status === 'Active' ? 'secondary' : 'default'}
            size="sm"
            isDisabled={isToggling}
          />
        </div>
      </CardHeader>
      <CardBody>
        {/* Description */}
        <p className="text-sm  mb-6 leading-relaxed">{description}</p>

        <div className="flex-grow"></div>
        {/* Price and Users */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center">
              <span className="text-orange-600 text-sm font-semibold">$</span>
            </div>
            <span className="text-2xl font-bold ">{price}</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center">
              <svg className="w-4 h-4 text-orange-600" fill="currentColor" viewBox="0 0 20 20">
                <path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z" />
              </svg>
            </div>
            <span className="text-2xl font-bold ">{users}</span>
          </div>
        </div>

        {/* Manage Button */}
        <Button onClick={() => onManage(id)} variant="flat" className="w-full">
          Manage
        </Button>
      </CardBody>
    </Card>
  );
};

export default PlanGridCard;
