import { Phone, PhoneIncoming, PhoneMissed, PhoneOutgoing, PlayCircle } from "lucide-react";

interface CallHistoryItemProps {
  time: string; // Time of the call
  type: string;//'outgoing' | 'missed' | 'incoming'; // Type of the call
  duration: string; // Duration of the call
}

const CallHistoryItem = ({ time, type, duration }: CallHistoryItemProps) => {
  const getCallIcon = () => {
    switch (type) {
      case 'outgoing':
        return <PhoneOutgoing size={16} className="text-gray-500 dark:text-gray-300 dark:text-gray-300" />;
      case 'missed':
        return <PhoneMissed size={16} className="text-red-500" />;
      case 'incoming':
        return <PhoneIncoming size={16} className="text-green-500" />;
      default:
        return <Phone size={16} />;
    }
  };

  const getCallText = () => {
    switch (type) {
      case 'outgoing':
        return 'Outgoing call';
      case 'missed':
        return 'Missed call';
      case 'incoming':
        return 'Income call';
      default:
        return 'Call';
    }
  };

  return (
    <div className="flex items-center justify-between py-2 px-2">
      {/* Time section - fixed width */}
      <span className="text-sm text-gray-600 dark:text-gray-300 dark:text-gray-300 w-20">{time}</span>

      {/* Call type section with icon and text */}
      <div className="flex items-center flex-1 mx-4">
        {/* Icon container with fixed width */}
        <div className="w-6 flex justify-center">
          {getCallIcon()}
        </div>
        {/* Text container */}
        <span className="text-sm ml-2">{getCallText()}</span>
      </div>

      {/* Duration section */}
      <div className="flex items-center gap-1 w-20 justify-end">
        <PlayCircle size={16} className="text-gray-400" />
        <span className="text-sm text-gray-600 dark:text-gray-300 dark:text-gray-300">{duration}</span>
      </div>
    </div>
  );
};

export default CallHistoryItem;