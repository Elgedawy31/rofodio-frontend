import React, { useEffect, useMemo, useState, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Contact, Group, ContactSearchParams, GroupSearchParams } from "../../lib/contacts";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowUpDown, Contact2, Search, Plus, X } from "lucide-react";
import Table from "../../components/Table";
import {
  fetchContacts,
  fetchContactsGroups,
  clearSelectedContact,
  clearSelectedGroup,
  deleteGroupBatch,
  deleteContactBatch,
} from "@rofodio/store/contacts-slice";
import PageHeader from "../../components/ui/PageHeader";
import DeleteModal from "../../partials/contacts/DeleteModal";
import moment from "moment";
import SystemPagination from "@rofodio/ui/system-pagination";
import { AppDispatch, RootState } from "../../store/store";

function Contacts() {
  const dispatch = useDispatch<AppDispatch>();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get("tab") || "contact";
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchValue, setSearchValue] = useState<string>("");
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState<string>("");
  const [pageSizeForContacts, setPageSizeForContacts] = useState<number>(10);
  const [pageIndexForContacts, setPageIndexForContacts] = useState<number>(1);
  const [pageSizeForGroups, setPageSizeForGroups] = useState<number>(10);
  const [pageIndexForGroups, setPageIndexForGroups] = useState<number>(1);
  const [selectedContacts, setSelectedContacts] = useState<string[]>([]);
  const [selectedGroups, setSelectedGroups] = useState<string[]>([]);
  const [sortOrder, setSortOrder] = useState<string>("asc");

  const handleContactsPageSizeChange = (newSize: number) => {
    setPageSizeForContacts(newSize);
    setPageIndexForContacts(1);
  };

  const handleGroupsPageSizeChange = (newSize: number) => {
    setPageSizeForGroups(newSize);
    setPageIndexForGroups(1);
  };

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchValue);
    }, 500); // 500ms delay

    return () => clearTimeout(timer);
  }, [searchValue]);

  // Initialize state from URL
  useEffect(() => {
    const tab = searchParams.get("tab") || "contact";
  }, [searchParams]);

  const contactsColumns: Array<{ key: string, label: string }> = [
    { key: "index", label: "ID" },
    { key: "name", label: "Name" },
    { key: "phoneNumber", label: "Phone number" },
    { key: "email", label: "Email" },
    {
      key: "tags",
      label: "Tags",
    },
  ];
  const groupsColumns: Array<{ key: string, label: string }> = [
    { key: "index", label: "ID" },
    { key: "name", label: "Name" },
    { key: "members", label: "Members" },
    { key: "createdAt", label: "Date, Time" },
  ];


  const {
    contacts,
    groups,
    contactsStatus,
    groupsStatus,
    deleteContactBatchStatus,
    deleteGroupBatchStatus,
    errors: { deleteContactBatchError, deleteGroupBatchError },
  } = useSelector((state: RootState) => state.contacts);

  // Fetch data when component mounts or search changes
  useEffect(() => {
    if (activeTab !== "group") {
      const params: ContactSearchParams = {
        search: debouncedSearchTerm,
        page: pageIndexForContacts,
        limit: pageSizeForContacts,
        sortBy: "firstName",
        sortOrder: sortOrder as "asc" | "desc",
      };
      dispatch(fetchContacts(params));
      dispatch(clearSelectedContact());
    }
  }, [
    dispatch,
    activeTab,
    debouncedSearchTerm,
    pageIndexForContacts,
    pageSizeForContacts,
    sortOrder,
  ]);

  // Fetch groups when needed
  useEffect(() => {
    if (activeTab === "group") {
      const params: GroupSearchParams = {
        search: debouncedSearchTerm,
        page: pageIndexForGroups,
        limit: pageSizeForGroups,
        sortBy: "name",
        sortOrder: sortOrder as "asc" | "desc",
      };
      dispatch(fetchContactsGroups(params));
      dispatch(clearSelectedGroup());
    }
  }, [dispatch, activeTab, debouncedSearchTerm, pageIndexForGroups, pageSizeForGroups, sortOrder]);

  const refactoredGroups = useMemo(() => {
    return groups?.groups?.map((item: Group, idx: number) => ({
      ...item,
      index: String(idx + 1).padStart(3, "0"),
      members: item?.contacts?.length,
      createdAt: item.createdAt
        ? moment(item.createdAt).local().format("DD/MM/YYYY h:mm A")
        : "",
    }));
  }, [groups]);


  const refactoredContacts = useMemo(() => {
    return contacts?.contacts?.map((item: Contact, idx: number) => ({
      ...item,
      index: String(idx + 1).padStart(3, "0"),
      createdAt: item.createdAt
        ? moment(item.createdAt).local().format("DD/MM/YYYY h:mm A")
        : "",
      phoneNumber: item.phoneNumbers?.length
        ? item.phoneNumbers[0].phone || "--"
        : "--",
      email: item.emails?.length
        ? item.emails[0].email || "--"
        : "--",
      tags: !item.tags?.length ? (
        "--"
      ) : (
        <div className="flex gap-1">
          {item.tags.map((tag: string, i: number) => (
            <React.Fragment key={tag}>
              <div className="bg-orange-100 rounded-full px-2 py-0.5">
                <span className="text-sm font-medium text-orange-500 whitespace-nowrap overflow-hidden text-ellipsis block">
                  {tag}
                </span>
              </div>
            </React.Fragment>
          ))}
        </div>
      ),
    }));
  }, [contacts]);

  const handleDeleteBatch = () => {
    if (activeTab == "contact") {
      const params: ContactSearchParams = {
        search: debouncedSearchTerm,
        page: pageIndexForContacts,
        limit: pageSizeForContacts,
      };
      dispatch(deleteContactBatch(selectedContacts)).then((res: any) => {
        setIsDeleteModalOpen(false);
        dispatch(fetchContacts(params));
        setSelectedContacts([]);
      });
    } else {
      const params: GroupSearchParams = {
        search: debouncedSearchTerm,
        page: pageIndexForGroups,
        limit: pageSizeForGroups,

      };
      dispatch(deleteGroupBatch(selectedGroups)).then((res: any) => {
        setIsDeleteModalOpen(false);
        dispatch(fetchContactsGroups(params));
        setSelectedGroups([]);
      });
    }
  };

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-8 w-full max-w-9xl mx-auto">
      {/* Header */}
      <PageHeader>
        <div className="flex flex-col items-center gap-3 ">
          <div className="flex gap-2">
            <Contact2 className="text-gray-600  dark:text-gray-200" size={26} />
            <h2 className="text-lg font-medium dark:text-white">Contact</h2>
          </div>
          <p className="text-sm text-gray-500  dark:text-gray-200">
            {activeTab === "contact"
              ? `Total Contacts ${contacts?.pagination?.total || 0}`
              : `Total Groups ${groups?.pagination?.total || 0}`}
          </p>
        </div>

        <div className="flex items-center gap-4">
          {activeTab === "contact" && selectedContacts.length > 0 && (
            <button
              onClick={() => setIsDeleteModalOpen(true)}
              className="flex items-center gap-2 px-6 py-2 text-white bg-red-500 rounded-full hover:bg-red-600"
            >
              Delete ({selectedContacts.length})
            </button>
          )}
          {activeTab === "group" && selectedGroups.length > 0 && (
            <button
              onClick={() => setIsDeleteModalOpen(true)}
              className="flex items-center gap-2 px-6 py-2 text-white bg-red-500 rounded-full hover:bg-red-600"
            >
              Delete ({selectedGroups.length})
            </button>
          )}
          <Link to={"/communication/contacts/add-group"}>
            <button className="flex items-center gap-2 px-6 py-2 text-primary-500 dark:text-primary-300 bg-white dark:bg-gray-900 border border-primary-500 dark:border-primary-500/50 rounded-full hover:bg-primary-50 dark:hover:bg-gray-700">
              Add group
              <Plus size={20} />
            </button>
          </Link>

          <Link to={"/communication/contacts/new"}>
            <button className="flex items-center gap-2 px-6 py-2 text-white bg-primary-500 rounded-full hover:bg-primary-600">
              Add contact
              <Plus size={20} />
            </button>
          </Link>
        </div>
      </PageHeader>

      {/* Table */}
      <div className="w-full bg-white dark:bg-gray-800 p-6 border border-gray-200 dark:border-gray-600 rounded-3xl">
        {/* Navigation and Controls Section */}
        <div className="flex justify-between items-center mb-6">
          <div className="flex gap-8">
            <div className="flex items-center gap-8">
              <button
                onClick={() => {
                  const params = new URLSearchParams(searchParams);
                  params.set("tab", "contact");
                  setSearchParams(params);
                  setIsSearchOpen(false);
                  setSearchValue("");
                }}
                className={`font-semibold pb-2 px-1 transition-colors ${activeTab === "contact"
                  ? "text-primary-500 border-b-[3px] border-primary-500"
                  : "text-gray-500 dark:text-gray-300 hover:text-gray-700"
                  }`}
              >
                Contact
              </button>
              <button
                onClick={() => {
                  const params = new URLSearchParams(searchParams);
                  params.set("tab", "group");
                  setSearchParams(params);
                  setIsSearchOpen(false);
                  setSearchValue("");
                }}
                className={`font-semibold pb-2 px-1 transition-colors ${activeTab === "group"
                  ? "text-primary-500 border-b-[3px] border-primary-500"
                  : "text-gray-500 dark:text-gray-300 hover:text-gray-700"
                  }`}
              >
                Group
              </button>
            </div>
          </div>
          <div className="flex items-center gap-4">
            {isSearchOpen ? (
              <div className="flex items-center bg-primary-50 dark:bg-primary-700/30 rounded-full pr-2">
                <input
                  type="text"
                  placeholder="Search..."
                  className="h-12 px-4 bg-transparent border-none focus:ring-0 focus:outline-none text-gray-700 dark:text-gray-200 placeholder-gray-500 dark:placeholder-gray-400"
                  value={searchValue}
                  onChange={(e) => {
                    setSearchValue(e.target.value);
                  }}
                />
                <button
                  onClick={() => {
                    setIsSearchOpen(false);
                    setSearchValue("");
                  }}
                  className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                >
                  <X size={20} />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setIsSearchOpen(true)}
                className="bg-primary-50 hover:bg-primary-100 dark:bg-primary-700/30 dark:hover:bg-primary-700/30 rounded-full w-12 h-12 p-0 flex justify-center items-center"
              >
                <Search size={20} />
              </button>
            )}
            <button className={`bg-primary-50 hover:bg-primary-100 dark:bg-primary-700/30 dark:hover:bg-primary-700/30 rounded-full w-12 h-12 p-0 flex justify-center items-center ${sortOrder === 'asc' ? 'text-primary-500' : 'text-gray-500 dark:text-gray-300'}`}>
              <ArrowUpDown size={20} onClick={() => {
                if ((activeTab === "contact" && contacts?.contacts.length === 0) || (activeTab === "group" && groups?.groups.length === 0)) return
                setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')
              }} />
            </button>
          </div>
        </div>

        {activeTab === "contact" &&
          (contactsStatus == "loading" ? (
            <div className="flex justify-center items-center h-40">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
            </div>
          ) : contacts?.contacts?.length === 0 ? (
            <div className="text-center  py-4">No Available Contacts</div>
          ) : (
            <Table
              data={refactoredContacts}
              columns={contactsColumns}
              type={"contact"}
              showCheckbox={true}
              showActions={true}
              selectedItems={selectedContacts}
              onSelect={setSelectedContacts}
              pagination={{ setPageSizeForContacts, setPageIndexForContacts }}
            />
          ))}

        {activeTab === "group" &&
          (groupsStatus == "loading" ? (
            <div className="flex justify-center items-center h-40">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
            </div>
          ) : groups?.groups?.length === 0 ? (
            <div className="text-center  py-4">No Available Groups</div>
          ) : (
            <Table
              data={refactoredGroups}
              columns={groupsColumns}
              type={"group"}
              showCheckbox={true}
              showActions={true}
              selectedItems={selectedGroups}
              onSelect={setSelectedGroups}
              pagination={{ setPageSizeForGroups, setPageIndexForGroups }}

            />
          ))}
        {activeTab == "contact" && (
          <SystemPagination
            currentPage={pageIndexForContacts}
            itemsPerPage={pageSizeForContacts}
            setPageIndex={setPageIndexForContacts}
            setPageSize={handleContactsPageSizeChange}
            totalItems={contacts?.pagination?.total}
            totalPages={contacts?.pagination?.totalPages}
          />
        )}
        {activeTab == "group" && (
          <SystemPagination
            currentPage={pageIndexForGroups}
            itemsPerPage={pageSizeForGroups}
            setPageIndex={setPageIndexForGroups}
            setPageSize={handleGroupsPageSizeChange}
            totalItems={groups?.pagination?.total}
            totalPages={groups?.pagination?.totalPages}
          />
        )}
      </div>

      {/* Delete Modal */}
      {isDeleteModalOpen && (
        <DeleteModal
          isOpen={isDeleteModalOpen}
          onClose={() => setIsDeleteModalOpen(false)}
          onConfirm={() => handleDeleteBatch()}
          title={`Delete ${activeTab === "contact" ? "Contact" : "Group"}`}
          message={`Are you sure you want to delete  ${activeTab === "contact"
            ? `${selectedContacts.length} contact${selectedContacts.length > 1 ? "s" : ""
            }`
            : `${selectedGroups.length} group${selectedGroups.length > 1 ? "s" : ""
            }`
            }`}
          status={
            activeTab === "contact"
              ? deleteContactBatchStatus
              : deleteGroupBatchStatus
          }
        />
      )}
    </div>
  );
}

export default Contacts;
