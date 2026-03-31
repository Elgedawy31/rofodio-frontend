import { ChevronDown, X, ChevronRight } from "lucide-react";
import React, { useState, useEffect } from "react";
import type { MouseEvent as ReactMouseEvent } from "react";
import { useDispatch, useSelector } from "react-redux";

import { fetchContacts } from "@rofodio/store/contacts-slice";
import { getAllUsers } from "../../store/slices/smsSlice";
import { AppDispatch, RootState } from "../../store/store";
import { Contact } from "@/lib/contacts";

interface SelectedRecipient {
  id: string;
  contactId: string;
  name: string;
  phoneNumber: string;
}

// interface User {
//   id: string;
//   name: {
//     first: string;
//     last: string;
//   };
//   phone?: {
//     number: string;
//     forwardingNumber: string;
//   };
// }

interface RecipientsSectionProps {
  selectedRecipients: string[];
  setSelectedRecipients: (recipients: string[]) => void;
  error?: string;
  setValue: (
    field: string,
    value: any,
    options?: { shouldValidate: boolean }
  ) => void;
}

interface ContactResponse {
  contacts: Contact[];
  pagination?: {
    totalPages: number;
  };
}

function RecipientsSection({
  selectedRecipients = [],
  setSelectedRecipients,
  error,
  setValue,
}: RecipientsSectionProps) {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [contactsPage, setContactsPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [allContacts, setAllContacts] = useState<Contact[]>([]);
  const [expandedContactId, setExpandedContactId] = useState<string | null>(null);
  const dispatch = useDispatch<AppDispatch>();

  const contactsResponse = useSelector(
    (state: RootState) => (state.contacts as { contacts: ContactResponse }).contacts
  );
  const currentContacts = contactsResponse?.contacts || [];
  // console.log({selectedRecipients})
  useEffect(() => {
    if (contactsResponse) {
      setTotalPages(contactsResponse?.pagination?.totalPages || 1);
      if (currentContacts?.length > 0) {
        setAllContacts(prev => {
          // Only add new contacts that aren't already in the list
          const newContacts = currentContacts.filter(
            contact => !prev.some(c => c.id === contact.id)
          );
          return [...prev, ...newContacts];
        });
      }
    }
  }, [contactsResponse, currentContacts]);

  // useEffect(() => {
  //   // Reset pagination when dropdown is closed
  //   if (!isDropdownOpen) {
  //     setContactsPage(1);
  //     setAllContacts([]);
  //     setExpandedContactId(null);
  //   }
  // }, [isDropdownOpen]);

  const contactsStatus = useSelector(
    (state: RootState) => state.contacts.contactsStatus
  );
  const { data: users, status: usersStatus } = useSelector(
    (state: RootState) => state.sms.users
  );
  
  const { user: currentUser } = useSelector((state: RootState) => state.auth);
  const currentUserId = currentUser?.id
  const usersWithoutCurrentUser = users?.filter(user => user.id !== currentUserId); 

  const [selectedContactsInfo, setSelectedContactsInfo] = useState<SelectedRecipient[]>([]);

  useEffect(() => {
    dispatch(fetchContacts({ search: "", page: contactsPage, limit: 10 }));
    dispatch(getAllUsers());
  }, [dispatch, contactsPage]);

  useEffect(() => {
    // Only update if both arrays have content and are different from current state
    if (
      selectedRecipients?.length > 0 &&
      (allContacts?.length > 0 || users?.length > 0)
    ) {
      const recipientInfo: SelectedRecipient[] = [];

      // Process contacts
      allContacts.forEach((contact: Contact) => {
        contact.phoneNumbers?.forEach(phone => {
          const phoneId = phone._id || phone.id;
          if (selectedRecipients.includes(`${contact.id}-${phoneId}`)) {
            recipientInfo.push({
              id: `${contact.id}-${phoneId}`,
              contactId: contact.id,
              name: `${contact.firstName} ${contact.lastName}`,
              phoneNumber: phone.phone || "No phone number"
            });
          }
        });
      });

      // Process users
      users.forEach((user) => {

        if (selectedRecipients.includes(user.id) && user.phone?.personal) {
          recipientInfo.push({
            id: user.id,
            contactId: user.id,
            name: `${user.name.first} ${user.name.last}`,
            phoneNumber: user.phone.personal || "No phone number"
          });
        }
      });

      if (JSON.stringify(recipientInfo) !== JSON.stringify(selectedContactsInfo)) {
        setSelectedContactsInfo(recipientInfo);
      }
    } else if (selectedContactsInfo.length > 0) {
      setSelectedContactsInfo([]);
    }
  }, [allContacts, users, selectedRecipients]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent | ReactMouseEvent) => {
      // Check if click target is not within the dropdown container
      const target = event.target as HTMLElement;
      if (isDropdownOpen && !target.closest(".recipients-dropdown-container")) {
        setIsDropdownOpen(false);
      }
    };

    // Add event listener when component mounts
    document.addEventListener("mousedown", handleClickOutside);

    // Clean up event listener when component unmounts
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isDropdownOpen]);

  const addRecipient = (id: string, name: string, phoneNumber: string) => {
    if (!selectedRecipients.includes(id)) {
      const newRecipients = [...selectedRecipients, id];
      // console.log({id})
      setSelectedRecipients(newRecipients);
      setValue("targetRecipients", newRecipients, { shouldValidate: true });

      // Store complete info for display with appropriate formatting
      setSelectedContactsInfo((prev) => [
        ...prev,
        {
          id,
          contactId: id.includes('-') ? id.split('-')[0] : id,
          name,
          phoneNumber
        }
      ]);
    }
    setExpandedContactId(null);
  };

  const removeRecipient = (recipientId: string) => {
    const newRecipients = selectedRecipients.filter(
      recipi => recipi !== recipientId
    );

    setSelectedRecipients(newRecipients);
    setValue("targetRecipients", newRecipients, { shouldValidate: true });

    // Update contact info display
    setSelectedContactsInfo(prev =>
      prev.filter(recipient => recipient.id !== recipientId)
    );
  };

  const toggleContactExpand = (contactId: string) => {
    setExpandedContactId(prev => prev === contactId ? null : contactId);
  };

  const isLoading = contactsStatus === "loading" || usersStatus === "loading";
  // console.log({selectedRecipients})
  return (
    <div className="mb-6">
      <label className="text-sm font-medium mb-2 flex justify-between">
        Recipients:
        <span className="text-gray-500  dark:text-gray-300">
          {selectedContactsInfo.length} selected
        </span>
      </label>
      <div className="relative recipients-dropdown-container">
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            setIsDropdownOpen(!isDropdownOpen);
          }}
          className={`w-full text-left border dark:border-gray-500 rounded-lg p-3 flex dark:bg-gray-900 justify-between items-center ${error ? "border border-red-500 rounded-lg" : ""
            }`}
        >
          Select a contact
          <ChevronDown
            className={`w-5 h-5 transform transition-transform ${isDropdownOpen ? "rotate-180" : ""
              }`}
          />
        </button>
        {error && <p className="mt-1 text-sm text-red-500">{error}</p>}

        {isDropdownOpen && (
          <div className="absolute z-50 w-full mt-1 bg-white dark:bg-gray-800 border rounded-lg shadow-lg dark:border-gray-500">
            <div className="max-h-96 overflow-y-auto">
              {isLoading ? (
                <div className="p-4 text-center text-gray-500 dark:text-gray-300">Loading...</div>
              ) : (
                <div className="p-2">
                  {usersWithoutCurrentUser?.length > 0 && (
                    <>
                      <div className="px-3 py-2 text-sm font-medium text-gray-500 dark:text-gray-300 ">
                        Users
                      </div>
                      {usersWithoutCurrentUser.filter(user => user.phone?.personal).map((user) => (
                        <button
                          type="button"
                          key={user.id}
                          onClick={() => addRecipient(
                            user.id,
                            `${user.name.first} ${user.name.last}`,
                            user.phone?.personal || "No phone number"
                          )}
                          className="w-full text-left px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md text-sm flex justify-between items-center"
                        >
                          <span>
                            {user.name.first} {user.name.last} - {user.phone?.personal || "No phone number"}
                          </span>
                        </button>
                      ))}
                      <div className="border-t my-2"></div>
                    </>
                  )}

                  {allContacts?.length > 0 && (
                    <>
                      <div className="px-3 py-2 text-sm font-medium text-gray-500  dark:text-gray-300">
                        Contacts ({allContacts.length})
                      </div>
                      {allContacts.map((contact: Contact) => (
                        <div key={contact.id} className="mb-1">
                          <button
                            type="button"
                            onClick={() => toggleContactExpand(contact.id)}
                            className="w-full text-left px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md text-sm flex justify-between items-center"
                          >
                            <span>
                              {contact.firstName} {contact.lastName}
                            </span>
                            <ChevronRight
                              className={`w-4 h-4 transform transition-transform ${expandedContactId === contact.id ? "rotate-90" : ""
                                }`}
                            />
                          </button>

                          {expandedContactId === contact.id && (
                            <div className="pl-4">
                              {contact.phoneNumbers?.length ? (
                                contact.phoneNumbers.map((phone, index) => (
                                  <button
                                    type="button"
                                    key={`${contact.id}-${phone._id || phone.id}`}
                                    onClick={() => addRecipient(
                                      `${contact.id}-${phone._id || phone.id}`,
                                      `${contact.firstName} ${contact.lastName}`,
                                      phone.phone
                                    )}
                                    className="w-full text-left px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md text-sm text-gray-600 dark:text-gray-300"
                                  >
                                    {phone.phone} ({phone.phoneType})
                                  </button>
                                ))
                              ) : (
                                <div className="px-3 py-2 text-sm text-gray-500  dark:text-gray-300">
                                  No phone numbers
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      ))}
                      {contactsPage < totalPages && (
                        <button
                          type="button"
                          onClick={() => setContactsPage(prev => prev + 1)}
                          className="w-full text-center px-3 py-2 text-sm text-blue-500 hover:bg-gray-100 dark:hover:bg-gray-700"
                        >
                          Load More Contacts
                        </button>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
        {selectedContactsInfo.length > 0 && (
          <div className="p-2 mb-2 min-h-[40px] flex flex-wrap gap-2">
            {selectedContactsInfo.map((recipient) => (
              <span
                key={recipient.id}
                className="bg-primary-100 dark:bg-gray-700 rounded-md px-3 py-2 text-sm flex items-center gap-2"
              >
                {recipient.name} - {recipient.phoneNumber}
                <X
                  className="w-4 h-4 cursor-pointer hover:text-red-500"
                  onClick={() => removeRecipient(recipient.id)}
                />
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default RecipientsSection;
