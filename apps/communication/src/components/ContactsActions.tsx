import { MoreVertical, PhoneCall, Trash2, ChevronDown, MessageSquareMore, Mail, FileText } from "lucide-react";
import React, { useState, useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Dropdown,
  DropdownTrigger,
  DropdownMenu,
  DropdownItem,
  Button,
} from "@heroui/react";
import {
  deleteContact,
  fetchContacts,
  deleteContactsGroup,
  fetchContactsGroups,
} from "@rofodio/store/contacts-slice";
import { UseCall } from "host/call-context";
import { fetchSystemNumbers } from "../store/slices/phoneNumbersSlice";
import DeleteModal from "../partials/contacts/DeleteModal";
import SMSModal from "../partials/contacts/SMSModal";
import EmailModal from "../partials/contacts/EmailModal";
import NoteModal from "../partials/contacts/NoteModal";
import CallModal from "../partials/contacts/CallModal";
import { AppDispatch, RootState } from "../store/store";
import { Contact } from "../lib/contacts";
import showToast from "@rofodio/utils/show-toast";
import Cookies from "js-cookie";
import { getAuthHeaders } from "@rofodio/utils/utils";
import axios from "axios";

interface ContactsActionsProps {
  type: "contact" | "group";
  selectedItemId: string | any;
  index: string | number;
  item?: any; // Replace 'any' with the appropriate type for your item
  selectedItems?: string[]; // For multi-select scenarios
  onSelect?: (selectedIds: string[]) => void;
  pagination?: any;
}

interface SystemNumber {
  friendlyName: string;
  phoneNumber: string;
  capabilities: {
    voice: boolean;
    SMS: boolean;
    MMS: boolean;
  };
  isAssigned: boolean;
  assignedTo?: {
    name?: {
      first: string;
      last: string;
    };
    id?: string;
  };
}

const ContactsActions = ({ type, selectedItemId, index, onSelect, selectedItems, item, pagination }: ContactsActionsProps) => {
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const dispatch = useDispatch<AppDispatch>();
  const { initiateCall, generateTwilioToken } = UseCall();

  const [showPhoneDropdown, setShowPhoneDropdown] = useState<string | number | null>(null);
  const [isSMSModalOpen, setIsSMSModalOpen] = useState(false);
  const [selectedPhoneNumber, setSelectedPhoneNumber] = useState<string>("");
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
  const [selectedEmailAddress, setSelectedEmailAddress] = useState<string>("");
  const [isNoteModalOpen, setIsNoteModalOpen] = useState(false);
  const [isCallModalOpen, setIsCallModalOpen] = useState(false);
  const [systemNumbers, setSystemNumbers] = useState<SystemNumber[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const token = Cookies.get("token");
  const [selectedSystemNumber, setSelectedSystemNumber] = useState<string | null>(null);

  const { user } = useSelector((state: RootState) => state.auth);


  const fetchSystemNumbers = async () => {
    setIsLoading(true);
    try {
      const apiUrl = user?.isWorkspaceAdmin ? `/phone/system-numbers?page=1&limit=9999` : '/users/me';
      const response = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}${apiUrl}`,
        getAuthHeaders()
      );

      if (user?.isWorkspaceAdmin) {
        setSystemNumbers(response.data?.systemNumbers);
      } else {
        setSystemNumbers(
          response.data?.phone?.numbers.map((number: string) => ({
            phoneNumber: number,
          }))
        );
      }

      // Set the first number as default if available
      if (response?.data?.systemNumbers?.length > 0) {
        setSelectedSystemNumber(response.data.systemNumbers[0].phoneNumber);
        generateTwilioToken(token || "", response.data.systemNumbers[0].phoneNumber);
      }
    } catch (error) {
      console.error("Error fetching system numbers:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch system numbers when modal opens
  useEffect(() => {
    if (isCallModalOpen) {
      fetchSystemNumbers();
    }
  }, [isCallModalOpen]);


  const handleCallClick = (e: React.MouseEvent, contact: any) => {
    e.stopPropagation();

    // Store the contact's phone number for the modal
    if (contact?.phoneNumbers && contact.phoneNumbers.length > 0) {
      if (contact.phoneNumbers.length === 1) {
        setSelectedPhoneNumber(contact.phoneNumbers[0].phone);
        setIsCallModalOpen(true);
      } else {
        setShowPhoneDropdown(showPhoneDropdown === index ? null : index);
      }
    } else if (contact?.phoneNumber) {
      setSelectedPhoneNumber(contact.phoneNumber);
      setIsCallModalOpen(true);
    }
  };

  const handleSelectPhoneNumber = (e: React.MouseEvent, phoneNumber: string) => {
    e.stopPropagation();
    setSelectedPhoneNumber(phoneNumber);
    setIsCallModalOpen(true);
    setShowPhoneDropdown(null);
  };

  const handleSMSClick = (e: React.MouseEvent, phoneObj: { phone: string, _id: string }) => {
    e.stopPropagation();
    setSelectedPhoneNumber(phoneObj.phone);
    setIsSMSModalOpen(true);
  };

  const handleEmailClick = (e: React.MouseEvent, emailAddress: string) => {
    e.stopPropagation();
    setSelectedEmailAddress(emailAddress);
    setIsEmailModalOpen(true);
  };

  const handleNoteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsNoteModalOpen(true);
  };

  // Delete Action
  const handleDelete = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    const action = type === "contact" ? deleteContact : deleteContactsGroup;
    const fetchAction = type === "contact" ? fetchContacts : fetchContactsGroups;
    dispatch(action(id))
      .then(() => {
        setIsDeleteModalOpen(false);
        dispatch(fetchAction({ page: 1, limit: 10 })); // Refresh the list
        if (type === "contact") {
          pagination.setPageSizeForContacts(10)
          pagination.setPageIndexForContacts(1)
        } else if (type === "group") {
          pagination.setPageSizeForGroups(10)
          pagination.setPageIndexForGroups(1)
        }
        showToast(`${type === "contact" ? "Contact" : "Group"} deleted successfully!`, "success")
        onSelect?.(selectedItems?.filter((item) => item !== id) || []);
      })
      .catch((error) => {
        showToast(`Failed to delete ${type}. Please try again later.`, "error");
      });
  };

  const { deleteContactStatus, deleteGroupStatus } = useSelector(
    (state: RootState) => state.contacts
  );

  return (
    <>
      {/* Call Modal - Using the extracted component */}
      <CallModal
        isOpen={isCallModalOpen}
        onClose={() => setIsCallModalOpen(false)}
        selectedPhoneNumber={selectedPhoneNumber}
        systemNumbers={systemNumbers}
        isLoading={isLoading}
        token={token}
        selectedSystemNumber={selectedSystemNumber}
        setSelectedSystemNumber={setSelectedSystemNumber}
      />

      {type == "contact" && (
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2">
            {/* Phone Call Button */}
            {item?.phoneNumbers && item.phoneNumbers.length > 1 ? (
              <Dropdown>
                <DropdownTrigger>
                  <Button
                    className="bg-gray-100 rounded-full p-0 dark:bg-gray-600 hover:bg-gray-200 dark:hover:bg-gray-800 flex items-center justify-center w-8 h-6 min-w-0"
                    onClick={(e) => e.stopPropagation()}
                    style={{ padding: 0, minWidth: 0 }}
                  >
                    <div className="flex items-center justify-center gap-0">
                      <PhoneCall
                        className="text-green-500 dark:text-green-400 w-3.5 h-3.5 cursor-pointer flex-shrink-0"
                      />
                      <ChevronDown
                        className="text-green-500 dark:text-green-400 w-2.5 h-2.5 cursor-pointer flex-shrink-0"
                      />
                    </div>
                  </Button>
                </DropdownTrigger>
                <DropdownMenu className="min-w-md">
                  {item.phoneNumbers.map((phoneObj: { phone: string, _id: string }, idx: number) => (
                    <DropdownItem
                      key={idx}
                      className="flex items-center gap-2 p-0"
                    >
                      <div className="flex gap-1 items-center px-4 py-2 w-full" onClick={(e) => {
                        e.stopPropagation();
                        handleSelectPhoneNumber(e, phoneObj.phone);
                      }}>
                        <PhoneCall className="w-4 h-4 text-green-500 flex-shrink-0" />
                        {phoneObj.phone}
                      </div>
                    </DropdownItem>
                  ))}
                </DropdownMenu>
              </Dropdown>
            ) : (
              <div
                className="me-[8px] bg-gray-100 rounded-full p-1 dark:bg-gray-600 hover:bg-gray-200 dark:hover:bg-gray-800 flex items-center justify-center w-6 h-6"
                onClick={(e) => handleCallClick(e, item)}
              >
                <PhoneCall
                  className="text-green-500 dark:text-green-400 w-4 h-4 cursor-pointer flex-shrink-0"
                />
              </div>
            )}

            {/* SMS Button */}
            {item?.phoneNumbers && item.phoneNumbers.length > 1 ? (
              <Dropdown>
                <DropdownTrigger>
                  <Button
                    className="bg-gray-100 rounded-full p-0 dark:bg-gray-600 hover:bg-gray-200 dark:hover:bg-gray-800 flex items-center justify-center w-8 h-6 min-w-0"
                    onClick={(e) => e.stopPropagation()}
                    style={{ padding: 0, minWidth: 0 }}
                  >
                    <div className="flex items-center justify-center gap-0">
                      <MessageSquareMore
                        className="text-blue-500 dark:text-blue-400 w-3.5 h-3.5 cursor-pointer flex-shrink-0"
                      />
                      <ChevronDown
                        className="text-blue-500 dark:text-blue-400 w-2.5 h-2.5 cursor-pointer flex-shrink-0"
                      />
                    </div>
                  </Button>
                </DropdownTrigger>
                <DropdownMenu className="min-w-md">
                  {item.phoneNumbers.map((phoneObj: { phone: string, _id: string }, idx: number) => (
                    <DropdownItem
                      key={idx}
                      className="flex items-center gap-2 p-0"
                    >
                      <div className="flex gap-1 items-center px-4 py-2 w-full" onClick={(e) => {
                        e.stopPropagation();
                        handleSMSClick(e, phoneObj);
                      }}>
                        <MessageSquareMore className="w-4 h-4 text-blue-500 flex-shrink-0" />
                        {phoneObj.phone}
                      </div>
                    </DropdownItem>
                  ))}
                </DropdownMenu>
              </Dropdown>
            ) : item?.phoneNumbers && item.phoneNumbers.length === 1 ? (
              <div
                className="me-[8px] bg-gray-100 rounded-full p-1 dark:bg-gray-600 hover:bg-gray-200 dark:hover:bg-gray-800 flex items-center justify-center w-6 h-6"
                onClick={(e) => handleSMSClick(e, item.phoneNumbers[0])}
              >
                <MessageSquareMore
                  className="text-blue-500 dark:text-blue-400 w-4 h-4 cursor-pointer flex-shrink-0"
                />
              </div>
            ) : null}

            {/* Email Button */}
            {item?.emails && item.emails.length > 1 ? (
              <Dropdown>
                <DropdownTrigger>
                  <Button
                    className="bg-gray-100 rounded-full p-0 dark:bg-gray-600 hover:bg-gray-200 dark:hover:bg-gray-800 flex items-center justify-center w-8 h-6 min-w-0"
                    onClick={(e) => e.stopPropagation()}
                    style={{ padding: 0, minWidth: 0 }}
                  >
                    <div className="flex items-center justify-center gap-0">
                      <Mail
                        className="text-purple-500 dark:text-purple-400 w-3.5 h-3.5 cursor-pointer flex-shrink-0"
                      />
                      <ChevronDown
                        className="text-purple-500 dark:text-purple-400 w-2.5 h-2.5 cursor-pointer flex-shrink-0"
                      />
                    </div>
                  </Button>
                </DropdownTrigger>
                <DropdownMenu className="min-w-md">
                  {item.emails.map((emailObj: { email: string, emailType: string }, idx: number) => (
                    <DropdownItem
                      key={idx}
                      className="flex items-center gap-2 p-0"
                    >
                      <div className="flex gap-1 items-center px-4 py-2 w-full" onClick={(e) => {
                        e.stopPropagation();
                        handleEmailClick(e, emailObj.email);
                      }}>
                        <Mail className="w-4 h-4 text-purple-500 flex-shrink-0" />
                        {emailObj.email}
                      </div>
                    </DropdownItem>
                  ))}
                </DropdownMenu>
              </Dropdown>
            ) : item?.emails && item.emails.length === 1 ? (
              <div
                className="me-[8px] bg-gray-100 rounded-full p-1 dark:bg-gray-600 hover:bg-gray-200 dark:hover:bg-gray-800 flex items-center justify-center w-6 h-6"
                onClick={(e) => handleEmailClick(e, item.emails[0].email)}
              >
                <Mail
                  className="text-purple-500 dark:text-purple-400 w-4 h-4 cursor-pointer flex-shrink-0"
                />
              </div>
            ) : null}

            {/* Note Button */}
            <div
              className="me-[8px] bg-gray-100 rounded-full p-1 dark:bg-gray-600 hover:bg-gray-200 dark:hover:bg-gray-800 flex items-center justify-center w-6 h-6"
              onClick={(e) => handleNoteClick(e)}
            >
              <FileText
                className="text-amber-500 dark:text-amber-400 w-4 h-4 cursor-pointer flex-shrink-0"
              />
            </div>
          </div>
          <div
            className="me-[8px] bg-gray-100 rounded-full p-1 dark:bg-gray-600 hover:bg-gray-200 dark:hover:bg-gray-800 flex items-center justify-center w-6 h-6"
            onClick={(e) => {
              e.stopPropagation();
              setIsDeleteModalOpen(true);
            }}
          >
            <Trash2
              className="text-red-500 dark:text-red-400 w-4 h-4 cursor-pointer flex-shrink-0"
            />
          </div>
        </div>
      )}

      {type == "group" && (
        <div className="bg-gray-100 rounded-full p-1 dark:bg-gray-600 hover:bg-gray-200 dark:hover:bg-gray-600">
          <Trash2
            className="text-red-500 dark:text-red-400 w-4 h-4 cursor-pointer flex-shrink-0"
            onClick={(e) => {
              e.stopPropagation();
              setIsDeleteModalOpen(true);
            }}
          />
        </div>
      )}

      <DeleteModal
        isOpen={isDeleteModalOpen}
        onClose={(e) => {
          e.stopPropagation();
          setIsDeleteModalOpen(false)
        }}
        onConfirm={(e) => handleDelete(e, selectedItemId)}
        title={`Delete ${type === "contact" ? "Contact" : "Group"}`}
        message={`Are you sure you want to delete this ${type}?`}
        status={type === "contact" ? deleteContactStatus : deleteGroupStatus}
      />

      <SMSModal
        isOpen={isSMSModalOpen}
        onClose={() => setIsSMSModalOpen(false)}
        recipientId={selectedItemId}
        phoneNumber={selectedPhoneNumber}
        phoneNumberId={selectedPhoneNumber ? item.phoneNumbers.find((p: any) => p.phone === selectedPhoneNumber)?._id : undefined}
      />

      <EmailModal
        isOpen={isEmailModalOpen}
        onClose={() => setIsEmailModalOpen(false)}
        recipientId={selectedItemId}
        emailAddress={selectedEmailAddress}
      />

      <NoteModal
        isOpen={isNoteModalOpen}
        onClose={() => setIsNoteModalOpen(false)}
        contactId={selectedItemId}
      />
    </>
  );
};

export default ContactsActions;
