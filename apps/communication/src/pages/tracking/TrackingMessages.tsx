import { ArrowUpDown, ChartNoAxesCombined, Search, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import SMSTrackingTable from "../../partials/tracking/SMSTrackingTable";
import PageHeader from "../../components/ui/PageHeader";
import DeleteModal from "../../partials/inbox/DeleteModal";
import { getAllSMS, softDeleteSMS, clearError, clearStatus } from "../../store/slices/smsSlice";
import type { AppDispatch, RootState } from "../../store/store";
import showToast from "@rofodio/utils/show-toast";

function TrackingMessages() {
  const [showSortDropdown, setShowSortDropdown] = useState(false);
  const { error, status } = useSelector((state: RootState) => state.sms); // Adjust the selector based on your state structure
  const [sortOrder, setSortOrder] = useState<"asc" | "desc" | null>(null);
  const [searchValue, setSearchValue] = useState("");
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedRows, setSelectedRows] = useState<string[]>([]);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [adminOwnSms, setAdminOwnSms] = useState<boolean>(false);
  const [smsView, setSmsView] = useState<"all" | "mine">("all");
  const { user: currentUser } = useSelector((state: RootState) => state.auth);

  useEffect(() => {
    if (currentUser?.isWorkspaceAdmin) {
      setAdminOwnSms(smsView === "mine");
    }
  }, [smsView, currentUser?.isWorkspaceAdmin]);

  const dispatch = useDispatch<AppDispatch>();
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchValue);
    }, 500); // Wait 500ms after last keystroke

    return () => clearTimeout(timer);
  }, [searchValue]);

  const handleSort = (order: "asc" | "desc" | null) => {
    setSortOrder(order);
    setShowSortDropdown(false);
  };

  const handleSearchClear = (): void => {
    setIsSearchOpen(false);
    setSearchValue("");
    setDebouncedSearch("");
  };

  const onConfirmDelete = async () => {
    try {
      await Promise.all(
        selectedRows.map((row: string) => {
          const [smsId, recipientId] = row.split("-");
          return dispatch(softDeleteSMS({ smsId, recipientId }));
        })
      );
      setIsDeleteModalOpen(false); // Close the modal after deletion
    } catch (error: unknown) {
      showToast("Failed to delete messages", "error");
    } finally {
      setSelectedRows([]); // Clear selected rows after deletion
      setIsDeleteModalOpen(false); // Close the modal after deletion
    }
  };

  useEffect(() => {
    if (typeof error === "string" && error.length > 0) {
      showToast(error, "error");
      dispatch(clearError())
      setIsDeleteModalOpen(false); // Close the modal if there's an error
    }
  }, [error]);
  useEffect(() => {
    if (status === 'deleted') {
      showToast("SMS deleted successfully", "success");
      setIsDeleteModalOpen(false);
      setSelectedRows([]);
      dispatch(clearStatus()); // Clear the status after handling it
      // Optionally, you can refresh the messages here
      dispatch(
        getAllSMS({
          page: 1, // Reset to first page after deletion
          limit: 10, // Use default or current limit
          ...(sortOrder && { sort: sortOrder }),
          ...(debouncedSearch && { search: debouncedSearch }),
          ...(smsView === "mine" && { adminViewOwnOnly: adminOwnSms }),
        })
      );
    }
  }, [status]);




  return (
    <div className="px-4 sm:px-6 lg:px-8 py-8 w-full max-w-9xl mx-auto">
      <PageHeader>
        <div className="flex items-center gap-2 py-2.5">
          <ChartNoAxesCombined
            className="text-gray-600  dark:text-gray-200"
            size={26}
          />
          <h2 className="text-xl font-medium dark:text-white">Tracking</h2>
        </div>
        <div className="flex justify-end items-center gap-4">
          {selectedRows &&
            selectedRows.length > 0 && ( // Modified this line
              <button
                onClick={() => setIsDeleteModalOpen(true)}
                className="flex items-center gap-2 px-6 py-2 text-white bg-red-500 rounded-full hover:bg-red-600"
              >
                Delete ({selectedRows.length})
              </button>
            )}
          {/* admin view toggle */}
          {currentUser?.isWorkspaceAdmin && (
            <div className="flex items-center gap-2">
              <button
                onClick={() => setSmsView("all")}
                className={`px-4 py-2 rounded-full text-sm font-medium ${
                  smsView === "all"
                    ? "bg-primary-500 text-white"
                    : "bg-primary-50 dark:bg-primary-700/30 text-gray-700 dark:text-gray-200"
                }`}
              >
                All workspace SMS's
              </button>
              <button
                onClick={() => setSmsView("mine")}
                className={`px-4 py-2 rounded-full text-sm font-medium ${
                  smsView === "mine"
                    ? "bg-primary-500 text-white"
                    : "bg-primary-50 dark:bg-primary-700/30 text-gray-700 dark:text-gray-200"
                }`}
              >
                My SMS's
              </button>
            </div>
          )}
          {/* search */}
          {isSearchOpen ? (
            <div className="flex items-center bg-primary-50 dark:bg-primary-900/20 rounded-full pr-2">
              <input
                type="text"
                placeholder="Search..."
                className="h-12 px-4 bg-transparent border-none focus:ring-0 focus:outline-none text-gray-700 dark:text-gray-200 placeholder-gray-500 dark:placeholder-gray-400"
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
              />
              <button
                onClick={handleSearchClear}
                className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
              >
                <X size={20} />
              </button>
            </div>
          ) : (
            <button
              onClick={() => setIsSearchOpen(true)}
              className="bg-primary-50 hover:bg-primary-100 dark:bg-primary-700/30 dark:hover:bg-primary-900/30 rounded-full w-10 h-10 p-0 flex justify-center items-center"
            >
              <Search size={20} />
            </button>
          )}
          {/* sort */}
          <div className="relative">
            <button
              className="bg-primary-50 hover:bg-primary-100 dark:bg-primary-700/30 dark:hover:bg-primary-900/30 rounded-full w-10 h-10 p-0 flex justify-center items-center"
              onClick={() => setShowSortDropdown(!showSortDropdown)}
            >
              <ArrowUpDown size={18} />
            </button>

            {/* Sort dropdown */}
            {showSortDropdown && (
              <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-lg z-50 p-2">
                <h3 className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200">
                  Sort by date
                </h3>
                <div className="space-y-2">
                  <label className="flex items-center px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded cursor-pointer">
                    <input
                      type="radio"
                      name="sort"
                      className="mr-2"
                      checked={sortOrder === "desc"}
                      onChange={() => handleSort("desc")}
                    />
                    <span className="text-sm text-gray-700 dark:text-gray-200">
                      Newest to Oldest
                    </span>
                  </label>
                  <label className="flex items-center px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded cursor-pointer">
                    <input
                      type="radio"
                      name="sort"
                      className="mr-2"
                      checked={sortOrder === "asc"}
                      onChange={() => handleSort("asc")}
                    />
                    <span className="text-sm text-gray-700 dark:text-gray-200">
                      Oldest to Newest
                    </span>
                  </label>
                </div>
              </div>
            )}
          </div>
        </div>
      </PageHeader>

      <SMSTrackingTable
        sortOrder={sortOrder}
        search={debouncedSearch}
        selectedRows={selectedRows}
        setSelectedRows={setSelectedRows}
        adminOwnSms={adminOwnSms}
      />
      <DeleteModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={onConfirmDelete}
      />
    </div>
  );
}

export default TrackingMessages;
