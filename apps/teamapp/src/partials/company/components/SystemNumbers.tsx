import  { useEffect, useMemo, useState } from "react";
import SystemPagination from "@rofodio/ui/system-pagination";
import { useDispatch, useSelector } from "react-redux";
import LoadingSpinner from "@rofodio/ui/loading-spinner";
import { fetchSystemNumbers } from "@rofodio/store/workspace-slice";
import { AppDispatch } from "../../../store/Store";
import Table from "./Table";

function SystemNumbers() {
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

  const { systemNumbers, pagination ,status} = useSelector((state: any) => state.workspace);

  const systemNumbersColumns = [
    { key: "index", label: "ID" },
    { key: "phoneNumber", label: "Phone number" },
    { key: "friendlyName", label: "Friendly name" },
    { key: "capabilities", label: "Capabilities" },
    { key: "assigneeName", label: "Assignee" },
  ];

  const refactoredSystemNumbers = useMemo(() => {
    if (!systemNumbers) return [];

    return systemNumbers?.map((item: any, idx: number) => {
      // Transform capabilities object into array of enabled features
      const capabilitiesArray = item.capabilities
        ? Object.entries(item.capabilities as Record<string, boolean>)
          .filter(([_, enabled]) => enabled)
          .map(([capability]) => capability)
        : [];

      return {
        ...item,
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
    <div className="px-4 sm:px-6 lg:px-8 py-4 w-full max-w-9xl mx-auto">
      

      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-600 overflow-y-hidden ">
        <div className="flex w-full justify-end p-4">
          
        </div>

        {status == "loading" ? (
          <LoadingSpinner notScreenSize={true} />
        ) : systemNumbers?.length === 0 ? (
          <div className="text-center  py-4">No Available Numbers</div>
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
          totalItems={pagination?.total}
          totalPages={pagination?.pages}
        />
      </div>
    </div>
  );
}

export default SystemNumbers;
