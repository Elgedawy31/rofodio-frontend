import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import MessageContent from "./MessageContent";
import { Trash2 } from "lucide-react";
import { TemplateResponse } from "../../lib/Sms";

interface PhoneNumberObject {
  number: string;
  type?: string;
}

interface Recipient {
  id?: {
    _id?: string;
    name?: string;
    phoneNumber?: string | PhoneNumberObject;
  };
  _id?: string;
  model: string;
  details?: string;
  name: string;
  phoneNumber:
    | string
    | PhoneNumberObject
    | { status: string; lastCallTime: string | null };
}

export interface Template {
  id: string;
  title: string;
  messageBody: string;
  recipients: Recipient[];
}

interface MessageCardProps {
  message: TemplateResponse;
  onSelect: (id: string) => void;
  isSelected: boolean;
  setIsDeleteModalOpen: (open: boolean) => void;
  setDeleteTemplateId: (id: string | null) => void;
}

const MessageCard = ({
  message,
  onSelect,
  isSelected,
  setIsDeleteModalOpen,
  setDeleteTemplateId,
}: MessageCardProps) => {
  const [isHovered, setIsHovered] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!isSelected) {
      setIsHovered(false);
    }
  }, [isSelected]);

  const handleEdit = () => {
    navigate("/communication/sms/template/create", {
      state: {
        isEditing: true,
        templateData: {
          id: message.id,
          title: message.title,
          messageBody: message.messageBody,
          recipients: message.recipients.filter((recipient) => recipient?.model !== 'DirectNumber').map((recipient) => {
            console.log({recipient})
            // For contacts, create composite ID with phone number
            if (recipient.model === 'Contact') {
              if (typeof recipient?.phoneNumberId === 'string') {
                return `${recipient._id}-${recipient.phoneNumberId}`;
              }
              return recipient._id || '';
            }
            // For users, use their ID
            if (recipient.model === 'User') {
              return recipient._id || '';
            }
          }),
          directPhoneNumbers: message.recipients
            .filter(recipient => !['Contact', 'User'].includes(recipient.model))
            .map(recipient => {
              if (typeof recipient.phoneNumber === 'string') {
                return recipient.phoneNumber;
              }
              if (typeof recipient.phoneNumber === 'object' && 'number' in recipient.phoneNumber) {
                return recipient.phoneNumber.number || '';
              }
              return '';
            })
            .filter(Boolean),
        },
      },
    });
  };

  const handleUse = () => {
    navigate("/communication/sms/new-sms", {
      state: {
        isUsing: true,
        templateData: {
          id: message.id,
          title: message.title,
          messageBody: message.messageBody,
          recipients: message.recipients.filter((recipient) => recipient?.model !== 'DirectNumber').map((recipient) => {
            // console.log({recipient})
            // For contacts, create composite ID with phone number
            if (recipient.model === 'Contact') {
              if (typeof recipient?.phoneNumberId === 'string') {
                return `${recipient._id}-${recipient.phoneNumberId}`;
              }
              return recipient._id || '';
            }
            // For users, use their ID
            if (recipient.model === 'User') {
              return recipient._id || '';
            }
            return '';
          }),
          directPhoneNumbers: message.recipients
            .filter(recipient => !['Contact', 'User'].includes(recipient.model))
            .map(recipient => {
              if (typeof recipient.phoneNumber === 'string') {
                return recipient.phoneNumber;
              }
              if (typeof recipient.phoneNumber === 'object' && 'number' in recipient.phoneNumber) {
                return recipient.phoneNumber.number || '';
              }
              return '';
            })
            .filter(Boolean),
        },
      },
    });
  };

  return (
    <div
      className={`bg-white dark:bg-gray-900 rounded-2xl border ${
        isSelected ? "border-primary-500" : "border-gray-200"
      } overflow-hidden dark:border-gray-700 relative transition-all duration-200 hover:shadow-md`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => !isSelected && setIsHovered(false)}
    >
      <div className="relative h-full">
        {/* Base content - always visible but blurred when hovered or selected */}
        <div
          className={`p-4 transition-all duration-200 ${
            isHovered || isSelected ? "blur-sm opacity-30" : ""
          }`}
        >
          <MessageContent message={message} />
        </div>

        {/* Overlay shown when hovered or selected */}
        {(isHovered || isSelected) && (
          <div className="absolute inset-0 p-4 bg-transparent">
            <div className="flex flex-col h-full">
              <div className="flex justify-between items-center mb-4">
                <input
                  type="checkbox"
                  checked={isSelected}
                  onChange={() => onSelect(message.id)}
                  className="w-4 h-4 rounded border-gray-300"
                />
                <button
                  className="text-red-500 hover:text-red-800"
                  onClick={(e) => {
                    e.stopPropagation();
                    setDeleteTemplateId(message.id);
                    setIsDeleteModalOpen(true);
                  }}
                >
                  <Trash2 size={20} />
                </button>
              </div>
              <div className="flex-grow flex flex-col justify-center gap-3">
                <button
                  className="w-full bg-primary-800 text-white hover:bg-primary-100 hover:text-gray-800 font-medium py-2 rounded-lg border border-primary-800 "
                  onClick={handleUse}
                >
                  Use
                </button>
                <button
                  className="w-full bg-white font-medium py-2 rounded-lg border border-primary-800 dark:bg-gray-800 dark:border-gray-700 dark:hover:bg-gray-700 hover:bg-primary-100"
                  onClick={handleEdit}
                >
                  Edit
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MessageCard;
