import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { MessageSquare, AlertCircle } from "lucide-react";

import SMSTrackingRow from "./SMSTrackingRow";
import DeleteModal from "../inbox/DeleteModal";
import { UseCall } from "host/call-context";
import SystemPagination from "@rofodio/ui/system-pagination";
import { getAllSMS, softDeleteSMS } from "../../store/slices/smsSlice";
import type { AppDispatch, RootState } from "../../store/store";
import { ErrorResponse, AllSMSRecipient } from "../../lib/Sms";
import showToast from "@rofodio/utils/show-toast";
import LoadingSpinner from "@rofodio/ui/loading-spinner";

import NoDataMsg from '@rofodio/ui/no-data'
interface SMSTrackingTableProps {
  sortOrder?: "asc" | "desc" | null;
  search?: string;
  selectedRows: string[];
  setSelectedRows: React.Dispatch<React.SetStateAction<string[]>>;
  adminOwnSms?: boolean
}

const SMSTrackingTable: React.FC<SMSTrackingTableProps> = ({
  sortOrder,
  search,
  selectedRows,
  setSelectedRows,
  adminOwnSms
}) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false)

  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const { messages, status, error } = useSelector(
    (state: RootState) => state.sms
  );

  const columns = [
    {
      key: "name",
      label: "Name",
    },
    {
      key: "phoneNumber",
      label: "Phone number",
    },
    {
      key: "date",
      label: "Date, Time",
    },
    {
      key: "status",
      label: "Status",
    },
    {
      key: "message",
      label: "SMS",
    },
  ];

  //* fetching
  const fetchMessages = async (page: number, limit: number) => {
    try {
      const params = {
        page,
        limit,
        ...(sortOrder && { sort: sortOrder }),
        ...(search && { search }),
        ...(adminOwnSms && { adminViewOwnOnly: true }),
      };
      await dispatch(getAllSMS(params)).unwrap();
    } catch (err: any) {
      const error = err as ErrorResponse & { response?: { status: number } };
      if (error?.response?.status === 401) {
        showToast("Authentication error: Please check your login status", "error");
      } else {

        showToast(
          `Error fetching SMS messages: ${error?.message || "Unknown error"}`,
          "error"
        );
      }
    }
  };

  useEffect(() => {
    fetchMessages(currentPage, itemsPerPage);
  }, [dispatch, currentPage, itemsPerPage, sortOrder, search, adminOwnSms]);

  useEffect(() => {
    setCurrentPage(1);
  }, [adminOwnSms]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest(".dropdown-container")) {
        setOpenDropdownId(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

 const onDeleteConfirm = async () => {
    try {
      setDeleteLoading(true);
      // Delete all selected messages
      await Promise.all(
        selectedRows.map((row) => {
          const [smsId, recipientId] = row.split("-");
          return dispatch(softDeleteSMS({ smsId, recipientId }));
        })
      );

      // Refresh the messages list
      await dispatch(
        getAllSMS({
          page: currentPage,
          limit: itemsPerPage,
        })
      );
      
      // showToast("Messages deleted successfully", "success");

      // Clear selection and close modal
      setSelectedRows([]);
      setIsDeleteModalOpen(false);
    } catch (error: any) {
      const errorMsg = error?.message || "Failed to delete messages";
      showToast(errorMsg, "error");
      throw error;
    } finally {
      setDeleteLoading(false);
    }
  }
  const getRecipientId = (recipient: AllSMSRecipient): string => {
    return recipient.id || (recipient as any)._id || recipient.phoneNumber;
  };

  const handleSelectRow = (id: string) => {
    setSelectedRows((prev) => {
      if (prev.includes(id)) {
        return prev.filter((rowId) => rowId !== id);
      }
      return [...prev, id];
    });
  };

  const { initiateCall } = UseCall() as {
    initiateCall: (phoneNumber: string) => void;
  };
  const handleCallClick = (e: React.MouseEvent, contact: AllSMSRecipient) => {
    e.stopPropagation();
    initiateCall(contact?.phoneNumber);
  };

  if (status === "loading") {
    return (
      <div className="w-full bg-white flex items-center justify-center dark:bg-gray-800 p-6 shadow rounded-3xl">
        <LoadingSpinner notScreenSize={true} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full bg-white dark:bg-gray-800 p-6 shadow rounded-3xl">
        Error:{" "}
        {typeof error === "object" && "message" in error
          ? (error as ErrorResponse).message
          : String(error)}
      </div>
    );
  }

  const renderDropdownMenu = (
    recipientId: string,
    smsId: string,
    recipient: AllSMSRecipient & { _id: string }
  ) => {
    // Get all table rows
    const tableRows = document.querySelectorAll("tbody tr");
    // Find the current row index
    const currentRow = Array.from(tableRows).findIndex((row) =>
      row.querySelector(`button[data-recipient-id="${recipientId}"]`)
    );
    // Check if it's one of the last 2 rows
    const isLastTwoRows = currentRow >= tableRows.length - 2;

    return (
      <div
        className={`absolute ${isLastTwoRows ? "bottom-full mb-2" : "top-full mt-2"
          } right-0 w-32 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-50 text-center`}
      >
        <button
          className="w-full px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 border-b dark:border-gray-600 text-center"
          onClick={(e) => handleCallClick(e, recipient)}
        >
          <span>Call</span>
        </button>
        {recipient.phoneNumber !== recipientId && recipient.model === "Contact" && (
          <button
            className="w-full px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 border-b dark:border-gray-600 text-center"
            onClick={(e) => {
              e.stopPropagation();
              navigate(`/communication/contacts/${recipientId}`);
            }}
          >
            <span>Edit</span>
          </button>
        )}
        <button
          className={`w-full px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 ${selectedRows.includes(`${smsId}-${recipientId}`)
            ? "text-primary-500"
            : "text-red-500"
            } text-center`}
          onClick={(e) => {
            e.stopPropagation();
            if (selectedRows.includes(`${smsId}-${recipientId}`)) {
              navigate("/communication/sms/inbox", {
                state: { selectedRecipientId: recipientId },
              });
            } else {
              setSelectedRows([`${smsId}-${recipientId}`]);
              setIsDeleteModalOpen(true);
            }
            setOpenDropdownId(null);
          }}
        >
          <span>
            {selectedRows.includes(`${smsId}-${recipientId}`)
              ? "Message"
              : "Delete"}
          </span>
        </button>
      </div>
    );
  };

  if (error) {
    return (
      <div className="w-full bg-white dark:bg-gray-800 p-6 shadow rounded-3xl">
        Error:{" "}
        {typeof error === "object" && "message" in error
          ? (error as ErrorResponse).message
          : String(error)}
      </div>
    );
  }

  return (
    <div className="w-full bg-white dark:bg-gray-800 p-6 border border-gray-200 dark:border-gray-600 rounded-3xl">
      <div className="overflow-x-auto max-h-[calc(100vh-350px)] custom-scrollbar">
        <table className="w-full mb-9">
          <thead>
            <tr className="text-left">
              <th className="px-6 py-3 flex items-center gap-3 text-left font-semibold text-gray-500 dark:text-gray-300">
                <input
                  type="checkbox"
                  className="rounded border-gray-300 text-primary-500 focus:ring-primary-500"
                  checked={
                    selectedRows.length === messages?.data?.flatMap(
                      (item) => item.recipients || []
                    ).length &&
                    messages?.data?.flatMap(
                      (item) => item.recipients || []
                    ).length > 0
                  }
                  onChange={(e) => {
                    if (e.target.checked) {
                      const allIds = messages?.data?.flatMap(
                        (item) => item.recipients?.map(
                          (recipient) => `${item._id}-${getRecipientId(recipient)}`
                        ) || []
                      );
                      setSelectedRows(allIds);
                    } else {
                      setSelectedRows([]);
                    }
                  }}
                />
                <span className="flex items-center"> ID</span>
              </th>
              {columns.map((column) => (
                <th
                  key={column.key}
                  className="px-6 py-3 text-left font-semibold text-gray-500 dark:text-gray-300"
                >
                  <div className="flex items-center">{column.label}</div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {messages?.data && messages.data.length > 0 ? (
              messages?.data.map((item, index) => (
                <SMSTrackingRow
                  key={item._id}
                  data={item}
                  isSelected={(recipientId: string) =>
                    selectedRows.includes(`${item._id}-${recipientId}`)
                  }
                  onSelect={handleSelectRow}
                  rowNumber={
                    messages.total -
                    ((messages.currentPage - 1) * itemsPerPage + index)
                  }
                  setIsDeleteModalOpen={setIsDeleteModalOpen}
                  openDropdownId={openDropdownId}
                  setOpenDropdownId={setOpenDropdownId}
                  renderDropdownMenu={renderDropdownMenu}
                />
              ))
            ) : (
              <tr>
                <td colSpan={columns.length + 1} className="p-0">
                  <NoDataMsg
                    icon={MessageSquare}
                    title="No SMS Messages Found"
                    message="There are no SMS messages to display. Start sending messages to see them here."
                    variant="compact"
                  />
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <SystemPagination
        currentPage={messages?.currentPage || 1}
        itemsPerPage={itemsPerPage}
        setPageIndex={setCurrentPage}
        setPageSize={setItemsPerPage}
        totalItems={messages?.total || 0}
        totalPages={messages?.totalPages || 1}
      />
      <DeleteModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        // loading={deleteLoading}
        onConfirm={async () => {
          try {
            setDeleteLoading(true)
            // Delete all selected messages
            await Promise.all(
              selectedRows.map((row) => {
                const [smsId, recipientId] = row.split("-");
                return dispatch(softDeleteSMS({ smsId, recipientId }));
              })
            )
            setIsDeleteModalOpen(false); // Close the modal after deletion
          } catch (error) {
          } finally {
            setDeleteLoading(false)
          }
        }}
      />
    </div>
  );
};

export default SMSTrackingTable;
