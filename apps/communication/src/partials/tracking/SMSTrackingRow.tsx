import React from "react";
import { AllSMSRecipient } from "../../lib/Sms";
import {
  Mail,
  MoreVertical,
  Trash2,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import LoadingSpinner from "@rofodio/ui/loading-spinner";

import StatusIcon from "../components/ui/StatusIcon";

interface SMSRecipient {
  id?: string;
  _id: string;
  phoneNumber: string;
  name?: string | { first: string; last: string };
  model: string;
  status: string;
  isDeleted: boolean;
  deletedAt: string | null;
  deletedBy: string | null;
}

interface SMSMessage {
  _id: string;
  messageBody: string;
  createdAt: string;
  recipients: AllSMSRecipient[];
}

interface MessageCellProps {
  data: SMSMessage;
  isSelected: boolean;
  setIsDeleteModalOpen: (open: boolean) => void;
}

interface SMSTrackingRowProps {
  data: SMSMessage;
  isSelected: (id: string) => boolean;
  onSelect: (id: string) => void;
  rowNumber: number;
  setIsDeleteModalOpen: (open: boolean) => void;
  openDropdownId: string | null;
  setOpenDropdownId: (id: string | null) => void;
  renderDropdownMenu: (recipientId: string, messageId: string, recipient: SMSRecipient) => React.ReactNode;
}

function formatDate(isoDate: string): string {
  const date = new Date(isoDate);
  const options: Intl.DateTimeFormatOptions = {
    day: "2-digit",
    month: "short",
    year: "numeric"
  };
  return date.toLocaleDateString("en-GB", options);
}

function toSMSRecipient(recipient: AllSMSRecipient): SMSRecipient {
  return {
    ...recipient,
    _id: (recipient as any)._id || recipient.id || recipient.phoneNumber
  };
}

function getRecipientId(recipient: AllSMSRecipient): string {
  return recipient.id || (recipient as any)._id || recipient.phoneNumber;
}

const MessageCell = ({ data }: MessageCellProps) => (
  <div className="">
    <div className="w-full min-w-[50px] max-w-[200px] overflow-hidden">
      <span className="truncate block">{data?.messageBody}</span>
    </div>
  </div>
);

const SMSTrackingRow = ({
  data,
  isSelected,
  onSelect,
  rowNumber,
  setIsDeleteModalOpen,
  openDropdownId,
  setOpenDropdownId,
  renderDropdownMenu,
}: SMSTrackingRowProps) => {
  const navigate = useNavigate();

  return data.recipients.map((recipient) => {
    return (
      <tr
        key={`${data._id}-${getRecipientId(recipient)}`}
        className="border-b border-gray-200 dark:border-gray-700 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-700"
      >
        <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-300 dark:text-gray-300">
          <div className="flex items-center space-x-3">
            <input
              type="checkbox"
              checked={isSelected(getRecipientId(recipient))}
              onChange={() =>
                onSelect(`${data._id}-${getRecipientId(recipient)}`)
              }
              className="w-4 h-4 rounded border-gray-300"
            />
            <span>{String(rowNumber).padStart(3, "0")}</span>
          </div>
        </td>
        <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-300 dark:text-gray-300">
          {typeof recipient.name === "object"
            ? `${recipient.name?.first} ${recipient.name?.last}`
            : recipient?.model === "DirectNumber"
              ? "Direct Number"
              : recipient?.name || "No Name"}
        </td>
        <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-300 dark:text-gray-300">
          {recipient?.phoneNumber || "No Phone Number"}
        </td>
        <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-300 dark:text-gray-300">
          {formatDate(data?.createdAt)}
        </td>
        <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-300 dark:text-gray-300">
          <div className="flex items-center space-x-2">
            <StatusIcon status={recipient?.status} />
            <span>{recipient?.status}</span>
          </div>
        </td>
        <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-300 dark:text-gray-300">
          <MessageCell
            data={data}
            isSelected={isSelected(getRecipientId(recipient))}
            setIsDeleteModalOpen={setIsDeleteModalOpen}
          />
        </td>
        <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-300 dark:text-gray-300">
          <div className="flex items-center space-x-2">
            {isSelected(getRecipientId(recipient)) ? (
              <>
                <button
                  className="p-1 text-red-500 hover:text-red-700"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsDeleteModalOpen(true);
                  }}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <div className="relative dropdown-container">
                  <button
                    className="p-1 text-gray-500 dark:text-gray-300 hover:text-gray-700"
                    data-recipient-id={getRecipientId(recipient)}
                    onClick={(e) => {
                      e.stopPropagation();
                      const dropdownId = `${data._id}-${getRecipientId(recipient)}-${recipient.twilioMessageId}`;
                      setOpenDropdownId(
                        openDropdownId === dropdownId ? null : dropdownId
                      );
                    }}
                  >
                    <MoreVertical className="w-4 h-4" />
                  </button>
                  {openDropdownId === `${data._id}-${getRecipientId(recipient)}-${recipient.twilioMessageId}` &&
                    renderDropdownMenu(
                      getRecipientId(recipient),
                      data._id,
                      toSMSRecipient(recipient)
                    )}
                </div>
              </>
            ) : (
              <>
                <button
                  className="p-1 text-primary-500 hover:text-primary-800 hover:bg-gray-200 rounded-full"
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate("/communication/sms/inbox", {
                      state: {
                        selectedRecipientId: getRecipientId(recipient),
                      },
                    });
                  }}
                >
                  <Mail className="w-4 h-4" />
                </button>
                <div className="relative dropdown-container">
                  <button
                    className="p-1 text-gray-500 dark:text-gray-300 hover:text-gray-700"
                    onClick={(e) => {
                      e.stopPropagation();
                      const dropdownId = `${data._id}-${getRecipientId(recipient)}-${recipient.twilioMessageId}`;
                      console.log(dropdownId)
                      setOpenDropdownId(
                        openDropdownId === dropdownId ? null : dropdownId
                      );
                    }}
                  >
                    <MoreVertical className="w-4 h-4" />
                  </button>
                  {openDropdownId === `${data._id}-${getRecipientId(recipient)}-${recipient.twilioMessageId}` &&
                    renderDropdownMenu(
                      getRecipientId(recipient),
                      data._id,
                      toSMSRecipient(recipient)
                    )}
                </div>
              </>
            )}
          </div>
        </td>
      </tr>
    );
  });
};

export default SMSTrackingRow;