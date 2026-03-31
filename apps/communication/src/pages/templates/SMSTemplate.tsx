import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowUpDown, FileText, Plus, Search, X } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";

import MessageCard from "../../partials/templates/MessageCard";
import PageHeader from "../../components/ui/PageHeader";
import DeleteModal from "../../partials/templates/DeleteModal";
import SystemPagination from "@rofodio/ui/system-pagination";
import { deleteTemplate, getAllTemplates, clearError } from "../../store/slices/smsSlice";
import { AppDispatch, RootState } from "../../store/store";
import showToast from "@rofodio/utils/show-toast";
import LoadingSpinner from "@rofodio/ui/loading-spinner";



const SMSTemplate = () => {
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedTemplates, setSelectedTemplates] = useState<string[]>([]);
  const [deleteTemplateId, setDeleteTemplateId] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [showSortDropdown, setShowSortDropdown] = useState(false);
  const [sortField, setSortField] = useState<"usage" | "date" | null>(null);
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc' | null>(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const templates = useSelector((state: RootState) => state.sms.templates);
  const error = useSelector((state: RootState) => state.sms.error);
  const templatesStatus = useSelector((state: RootState) => state.sms.templatesStatus);

  useEffect(() => {
    const params = {
      page: currentPage,
      limit: itemsPerPage,
      ...(sortOrder && { sort: sortOrder }),
      ...(debouncedSearch && { search: debouncedSearch }),
    };

    dispatch(getAllTemplates(params))
      .unwrap()
      .then((result) => {
        // console.log("Templates data:", result);
      })
      .catch((error) => {
        showToast("Failed to fetch templates", "error");
      });
  }, [
    dispatch,
    currentPage,
    itemsPerPage,
    sortField,
    sortOrder,
    debouncedSearch,
  ]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchValue);
    }, 500); // Wait 500ms after last keystroke

    return () => clearTimeout(timer);
  }, [searchValue]);

  useEffect(() => {
    if (typeof error === 'string' && error.length > 0) {
      showToast(error, "error");
      dispatch(clearError()); // Clear error after showing toast
    }
  }, [error])


  const handleTemplateSelect = (messageId: string) => {
    setSelectedTemplates((prev) => {
      if (prev.includes(messageId)) {
        return prev.filter((id) => id !== messageId);
      }
      return [...prev, messageId];
    });
  };

  const handleSelectAll = () => {
    if (selectedTemplates.length === (templates?.data?.length || 0)) {
      setSelectedTemplates([]);
    } else {
      setSelectedTemplates(
        templates?.data?.map((template) => template.id) || []
      );
    }
  };

  const handleSort = (field: "usage" | "date" | null, order: 'asc' | 'desc' | null) => {
    setSortField(field);
    setSortOrder(order);

    let sortParam;
    if (field === "usage") {
      sortParam = order === "asc" ? "usage-asc" : "usage";
    } else {
      // For date sorting
      sortParam = order;
    }

    // Fetch templates with correct sort parameter
    dispatch(
      getAllTemplates({
        page: currentPage,
        limit: itemsPerPage,
        sort: sortParam,
      })
    );
    setShowSortDropdown(false);
  };

  const handleSearchClear = () => {
    setIsSearchOpen(false);
    setSearchValue("");
    setDebouncedSearch(""); // Clear debounced search as well
  };

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-8 w-full max-w-9xl mx-auto">
      <div className=" mx-auto">
        <PageHeader>
          <div className="flex items-center gap-2 py-2.5">
            <FileText className="text-gray-600 dark:text-gray-200" size={26} />
            <h2 className="text-xl font-medium dark:text-white">Template</h2>
          </div>
          {selectedTemplates.length > 0 ? (
            <div className="flex justify-end items-center w-full gap-4">
              <div className="flex items-center gap-4">
                <span className="text-lg font-medium">
                  {selectedTemplates.length} Selected
                </span>
                <button
                  onClick={handleSelectAll}
                  className="text-primary-800 hover:text-primary-600"
                >
                  {selectedTemplates.length === (templates?.data?.length || 0)
                    ? "Deselect All"
                    : "Select All"}
                </button>
              </div>
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setIsDeleteModalOpen(true)}
                  className="text-red-500 hover:text-red-700 flex items-center gap-2 border border-red-500 py-2 px-4 rounded-lg hover:bg-red-50"
                >
                  Delete
                </button>
                <button
                  onClick={() => setSelectedTemplates([])}
                  className="text-gray-600  dark:text-gray-300 hover:text-gray-800 border border-gray-500 py-2 px-4 rounded-lg hover:bg-gray-100"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <>
              <button
                onClick={() => navigate("/communication/sms/template/create")}
                className="bg-primary-800 hover:bg-primary-600 text-white flex items-center gap-2 px-7 py-1.5 rounded-full"
              >
                Create Template
                <Plus size={25} />
              </button>
            </>
          )}
        </PageHeader>
        <div className="w-full bg-white dark:bg-gray-800 p-6 border border-gray-200 dark:border-gray-600 rounded-3xl">
          <div className="flex justify-end gap-3 mb-6">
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
                onClick={() => {
                  setIsSearchOpen(true);
                  setSelectedTemplates([])
                }}
                className="bg-primary-50 hover:bg-primary-100 dark:bg-primary-900/20 dark:hover:bg-primary-900/30 rounded-full w-12 h-12 p-0 flex justify-center items-center"
              >
                <Search size={20} />
              </button>
            )}

            {/* sort */}
            <div className="relative">
              <button
                onClick={() => setShowSortDropdown(!showSortDropdown)}
                className="bg-primary-50 hover:bg-primary-100 dark:bg-primary-900/20 dark:hover:bg-primary-900/30 rounded-full w-12 h-12 p-0 flex justify-center items-center"
              >
                <ArrowUpDown size={20} />
              </button>

              {showSortDropdown && (
                <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-lg z-50 p-2">
                  <h3 className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200">
                    Sort by
                  </h3>
                  <div className="space-y-1">
                    {/* Date of Creation */}
                    <div className="px-4 py-2">
                      <label className="inline-flex items-center">
                        <input
                          type="radio"
                          name="sortField"
                          checked={sortField === "date"}
                          onChange={() => setSortField("date")}
                          className="form-radio"
                        />
                        <span className="ml-2 text-sm text-gray-700 dark:text-gray-200">
                          Date of Creation
                        </span>
                      </label>
                      {sortField === "date" && (
                        <div className="ml-6 mt-1 space-y-1">
                          <label className="flex items-center">
                            <input
                              type="radio"
                              name="sortOrder"
                              checked={sortOrder === "desc"}
                              onChange={() => handleSort("date", "desc")}
                              className="form-radio"
                            />
                            <span className="ml-2 text-sm text-gray-600  dark:text-gray-300">
                              Newest to Oldest
                            </span>
                          </label>
                          <label className="flex items-center">
                            <input
                              type="radio"
                              name="sortOrder"
                              checked={sortOrder === "asc"}
                              onChange={() => handleSort("date", "asc")}
                              className="form-radio"
                            />
                            <span className="ml-2 text-sm text-gray-600 dark:text-gray-300">
                              Oldest to Newest
                            </span>
                          </label>
                        </div>
                      )}
                    </div>

                    {/* Number of Usages */}
                    <div className="px-4 py-2">
                      <label className="inline-flex items-center">
                        <input
                          type="radio"
                          name="sortField"
                          checked={sortField === "usage"}
                          onChange={() => setSortField("usage")}
                          className="form-radio"
                        />
                        <span className="ml-2 text-sm text-gray-700 dark:text-gray-200">
                          Number of Usages
                        </span>
                      </label>
                      {sortField === "usage" && (
                        <div className="ml-6 mt-1 space-y-1">
                          <label className="flex items-center">
                            <input
                              type="radio"
                              name="sortOrder"
                              checked={sortOrder === "desc"}
                              onChange={() => handleSort("usage", "desc")}
                              className="form-radio"
                            />
                            <span className="ml-2 text-sm text-gray-600  dark:text-gray-300">
                              Highest to Lowest
                            </span>
                          </label>
                          <label className="flex items-center">
                            <input
                              type="radio"
                              name="sortOrder"
                              checked={sortOrder === "asc"}
                              onChange={() => handleSort("usage", "asc")}
                              className="form-radio"
                            />
                            <span className="ml-2 text-sm text-gray-600  dark:text-gray-300">
                              Lowest to Highest
                            </span>
                          </label>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div
            style={{ maxHeight: "calc(100vh - 420px)", overflowY: "auto" }}
            className="custom-scrollbar"
          >
            <div className={templatesStatus !== 'loading' ? 'grid grid-cols-3 gap-6 ' : ''}>
              {templatesStatus === "loading" ? (
                <LoadingSpinner notScreenSize={true} />
              ) :
                templates &&
                  templates.data &&
                  templates.data.length > 0 ? (
                  templates.data.map((template, index) => (
                    <MessageCard
                      key={template.id || index}
                      message={template}
                      isSelected={selectedTemplates.includes(
                        template.id
                      )}
                      onSelect={handleTemplateSelect}
                      setIsDeleteModalOpen={setIsDeleteModalOpen}
                      setDeleteTemplateId={setDeleteTemplateId}
                    />
                  ))
                ) : (
                  <div className="col-span-3 flex flex-col items-center justify-center py-12">
                    <FileText className="text-gray-400 dark:text-gray-500 mb-4" size={48} />
                    <h3 className="text-lg font-medium text-gray-500 dark:text-gray-400 mb-2">
                      No Templates Found
                    </h3>
                    <p className="text-gray-400 dark:text-gray-500 text-center max-w-md">
                      You don't have any SMS templates yet. Create your first template to get started.
                    </p>
                  </div>
                )}
            </div>
          </div>
          <SystemPagination
            currentPage={templates?.currentPage || 1}
            itemsPerPage={itemsPerPage}
            setPageIndex={setCurrentPage}
            setPageSize={setItemsPerPage}
            totalItems={templates?.total || 0}
            totalPages={templates?.totalPages || 1}
          />
        </div>
      </div>
      <DeleteModal
        isOpen={isDeleteModalOpen}
        multiSelections={selectedTemplates.length > 0}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setDeleteTemplateId(null);
        }}
        onConfirm={async () => {
          setIsDeleting(true);
          try {
            if (selectedTemplates.length > 0) {
              // Handle multi-delete
              for (const templateId of selectedTemplates) {
                await dispatch(deleteTemplate(templateId)).unwrap();
              }
              showToast(`${selectedTemplates.length} template(s) deleted successfully`, "success");
            } else if (deleteTemplateId) {
              // Handle single delete
              await dispatch(deleteTemplate(deleteTemplateId)).unwrap();
              showToast("Template deleted successfully", "success");
            }

            // Reset states
            setIsDeleteModalOpen(false);
            setDeleteTemplateId(null);
            setSelectedTemplates([]);

            // Refresh templates listselect
            await dispatch(
              getAllTemplates({
                page: currentPage,
                limit: itemsPerPage,
              })
            ).unwrap();
          } catch (error) {
            console.error("Failed to delete template:", error);
          } finally {
            setIsDeleting(false);
          }
        }}
        loading={isDeleting}
      />
    </div>
  );
};

export default SMSTemplate;
