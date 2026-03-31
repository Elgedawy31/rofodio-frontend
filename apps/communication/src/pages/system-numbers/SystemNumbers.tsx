import React, { useEffect, useMemo, useState } from "react";
import SystemPagination from "@rofodio/ui/system-pagination";

import { useNavigate } from "react-router-dom";
import { BookUser } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { fetchSystemNumbers } from "../../store/slices/phoneNumbersSlice";
import Table from "../../components/Table";
import { AppDispatch, RootState } from "../../store/store";

// Define types for the component
interface SystemNumberCapabilities {
  voice: boolean;
  SMS: boolean;
  MMS: boolean;
}

interface SystemNumber {
  friendlyName: string;
  phoneNumber: string;
  capabilities: SystemNumberCapabilities;
  isAssigned: boolean;
  assignedTo?: {
    name?: {
      first: string;
      last: string;
    };
    id?: string;
  };
}

interface ColumnDefinition {
  key: string;
  label: string;
}

function SystemNumbers() {
  const navigate = useNavigate();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [pageSize, setPageSize] = useState(10);
  const [pageIndex, setPageIndex] = useState(1);


  const getCapabilityColor = (capability: string) => {
    switch (capability) {
      case "Calls":
        return "bg-blue-100 text-blue-800";
      case "SMS":
        return "bg-green-100 text-green-800";
      case "MMS":
        return "bg-yellow-100 text-yellow-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const dispatch = useDispatch<AppDispatch>();
  useEffect(() => {
    const params = {
      search: searchValue,
      page: pageIndex,
      limit: pageSize,
    };
    dispatch(fetchSystemNumbers(params));
  }, [dispatch, searchValue, pageIndex, pageSize]);

  const { systemNumbers } = useSelector((state: RootState) => state.phoneNumbers);

  const systemNumbersColumns = [
    { key: "index", label: "ID" },
    { key: "phoneNumber", label: "Phone number" },
    { key: "friendlyName", label: "Friendly name" },
    { key: "capabilities", label: "Capabilities" },
    { key: "assigneeName", label: "Assignee" },
  ];

  const refactoredSystemNumbers = useMemo(() => {
    return systemNumbers?.numbers?.map((item: SystemNumber, idx: number) => {
      // Transform capabilities object into array of enabled features
      const capabilitiesArray = item.capabilities
        ? Object.entries(item.capabilities)
          .filter(([_, enabled]) => enabled === true)
          .map(([capability]) => capability)
        : [];

      return {
        ...item,
        id: item.phoneNumber, // Add id property required by TableItem
        index: String(idx + 1).padStart(3, "0"),
        assigneeName: item?.assignedTo
          ? item?.assignedTo?.name?.first + " " + item?.assignedTo?.name?.last
          : "--",
        capabilities: !capabilitiesArray?.length ? (
          "--"
        ) : (
          <div className="flex gap-1">
            {capabilitiesArray?.map((cap: string, i: number) => (
              <span
                key={i}
                className={`px-2 py-1 rounded-full text-xs font-medium ${getCapabilityColor(
                  cap
                )}`}
              >
                {cap}
              </span>
            ))}
          </div>
        ),
      };
    });
  }, [systemNumbers]);

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-8 w-full max-w-9xl mx-auto">
      {/* Header */}
      <div className="flex justify-between items-center mb-8 bg-white dark:bg-gray-800 p-4 border border-gray-200 dark:border-gray-600 rounded-3xl">
        <div>
          <div className="flex flex-col gap-2">
            <div className="flex gap-2">
              <BookUser
                size={35}
                className="text-gray-900 dark:text-gray-300"
              />
              <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-200">
                Phone Numbers
              </h1>
            </div>
            <span className="text-sm text-gray-500 dark:text-gray-300 dark:text-gray-300">
              Total Numbers{" "}
              <span className="font-semibold">
                {systemNumbers?.pagination?.total || 0}
              </span>
            </span>
          </div>
        </div>
        <div className="flex gap-3">
          {/* <button className="px-6 py-2 text-primary-600 dark:text-primary-400 bg-white dark:bg-transparent border border-primary-600 rounded-full text-sm hover:bg-primary-50">
            Port Number
          </button> */}
          <button
            onClick={() => navigate("/communication/system-numbers/add-number")}
            className="px-6 py-2 text-white bg-primary-600 rounded-full text-sm hover:bg-primary-700"
          >
            Add Number
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-600 overflow-y-hidden ">
        {/* Search and Filters */}
        <div className="flex w-full justify-end p-4">
          {/* <div className="flex items-center gap-4">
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
                  onClick={() => {
                    setIsSearchOpen(false);
                    setSearchValue("");
                  }}
                  className="text-gray-500 dark:text-gray-300 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                >
                  <X size={20} />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setIsSearchOpen(true)}
                className="bg-primary-50 hover:bg-primary-100 dark:bg-primary-900/20 dark:hover:bg-primary-900/30 rounded-full w-12 h-12 p-0 flex justify-center items-center"
              >
                <Search size={20} />
              </button>
            )}
            <button className="bg-primary-50 hover:bg-primary-100 dark:bg-primary-900/20 dark:hover:bg-primary-900/30 rounded-full w-12 h-12 p-0 flex justify-center items-center">
              <ArrowUpDown size={20} />
            </button>
            <button className="bg-primary-50 hover:bg-primary-100 dark:bg-primary-900/20 dark:hover:bg-primary-900/30 rounded-full w-12 h-12 p-0 flex justify-center items-center">
              <ListFilter size={20} />
            </button>
          </div> */}
        </div>

        {systemNumbers?.status === "loading" ? (
          <div className="flex justify-center items-center h-40">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
          </div>
        ) : systemNumbers?.numbers?.length === 0 ? (
          <div className="text-center py-4">No Available Numbers</div>
        ) : (
          <Table
            data={refactoredSystemNumbers}
            columns={systemNumbersColumns}
            showActions={true}
            type={"systemNumbers"}
            pagination={{ pageSize, pageIndex }}
          />
        )}

        <SystemPagination
          currentPage={pageIndex}
          itemsPerPage={pageSize}
          setPageIndex={setPageIndex}
          setPageSize={setPageSize}
          totalItems={systemNumbers?.pagination?.total}
          totalPages={systemNumbers?.pagination?.pages}
        />
      </div>
    </div>
  );
}

export default SystemNumbers;
