import React from 'react';
import { Phone, PhoneIncoming, PhoneOutgoing, PhoneMissed, PhoneOff } from 'lucide-react';

interface CallIconProps {
  type: 'incoming' | 'outgoing' | 'missed' | 'canceled' | 'default';
}

const CallIcon = ({ type }: CallIconProps) => {
  switch (type) {
    case 'incoming':
      return <PhoneIncoming className="w-5 h-5 text-green-500" />;
    case 'outgoing':
      return <PhoneOutgoing className="w-5 h-5 text-orange-500" />;
    case 'missed':
      return <PhoneMissed className="w-5 h-5 text-red-500" />;
    case 'canceled':
      return <PhoneOff className="w-5 h-5 text-gray-500 dark:text-gray-300" />;
    default:
      return <Phone className="w-5 h-5 text-gray-500 dark:text-gray-300" />;
  }
};

export default CallIcon;