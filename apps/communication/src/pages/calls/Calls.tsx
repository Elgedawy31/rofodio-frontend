import { ArrowDown, ArrowUp, ArrowUpDown, ChartNoAxesCombined, ListFilter } from "lucide-react";
import Table from "../../components/Table";
import SystemPagination from "@rofodio/ui/system-pagination";
import { useState, useEffect, useMemo } from "react";
import axios from "axios";
import PageHeader from "../../components/ui/PageHeader";
import { getAuthHeaders } from "@rofodio/utils/utils";
import moment from "moment";
import showToast from "@rofodio/utils/show-toast";
import { DatePicker } from "@heroui/react";

function Calls() {
  const [pageIndex, setPageIndex] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [isLoading, setIsLoading] = useState(true);
  const [sortField, setSortField] = useState<string | null>(null);
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [startDate, setStartDate] = useState<any>(null);
  const [endDate, setEndDate] = useState<any>(null);
  type Call = {
    id: string;
    to: string;
    startTime?: string;
    direction: "inbound" | "outbound" | "missed";
    cost?: number;
    status: string;
    [key: string]: any;
  };

  const [calls, setCalls] = useState<{
    data: Call[];
    error: string | null;
    pagination: {
      page: number;
      limit: number;
      total: number;
      pages: number;
    };
  }>({
    data: [],
    error: null,
    pagination: {
      page: 1,
      limit: 10,
      total: 0,
      pages: 1,
    },
  });

  const fetchCalls = async (page = 1, limit = pageSize, sort = sortField, order = sortOrder) => {
    setIsLoading(true);
    try {
      let url = `${import.meta.env.VITE_API_BASE_URL}/phone/calls?page=${page}&limit=${limit}`;

      // Add sort parameters if a sort field is selected
      if (sort) {
        url += `&sort=${sort}&order=${order}`;
      }

      // Add date filters if they exist
      if (startDate) {
        // Convert DateValue to ISO string
        const date = new Date(startDate.toString());
        url += `&startDate=${date.toISOString()}`;
      }

      if (endDate) {
        // Convert DateValue to ISO string
        const date = new Date(endDate.toString());
        url += `&endDate=${date.toISOString()}`;
      }

      const response = await axios.get(url, getAuthHeaders());
      setCalls({
        data: Array.isArray(response.data?.calls) ? response.data?.calls : [],
        error: null,
        pagination: response.data?.pagination || {
          page: 1,
          limit: 10,
          total: 0,
          pages: 1,
        },
      });
    } catch (err: any) {
      showToast("API Error", "error");
      setCalls((prev) => ({
        ...prev,
        error: err.response?.data?.message || "Failed to fetch calls",
      }));
    } finally {
      setIsLoading(false);
    }
  };

  const handlePageSizeChange = async (newSize: number) => {
    setPageSize(newSize);
    await fetchCalls(1, newSize);
  };

  // Handle sorting when a column header is clicked
  const handleSort = (field: string) => {
    // If clicking the same field, toggle the sort order
    if (sortField === field) {
      const newOrder = sortOrder === 'asc' ? 'desc' : 'asc';
      setSortOrder(newOrder);
      fetchCalls(pageIndex, pageSize, field, newOrder);
    } else {
      // If clicking a new field, set it as the sort field with default 'asc' order
      setSortField(field);
      setSortOrder('asc');
      fetchCalls(pageIndex, pageSize, field, 'asc');
    }
  };

  useEffect(() => {
    fetchCalls(pageIndex);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pageIndex, startDate, endDate]);

  // Calculate total cost for current page
  const totalCost = useMemo(() => {
    if (!Array.isArray(calls.data)) return 0;
    return calls.data.reduce((sum, call) => {
      const cost = Number(call.cost);
      return sum + (isNaN(cost) ? 0 : cost);
    }, 0);
  }, [calls.data]);

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-8 w-full max-w-9xl mx-auto">
      <PageHeader>
        <div className="flex items-center gap-2 py-2.5">
          <ChartNoAxesCombined
            className="text-gray-600 dark:text-gray-300 dark:text-gray-200"
            size={26}
          />
          <h2 className="text-xl font-medium dark:text-white">Calls</h2>
        </div>
        <div className="flex flex-wrap gap-4 mt-4">
          <div className="w-full sm:w-auto">
            <DatePicker
              variant='bordered'
              labelPlacement='outside'
              label="Start Date"
              value={startDate}
              onChange={setStartDate}
              className="w-full dark:bg-transparent dark:text-gray-200 dark:border-gray-600"
            />
          </div>
          <div className="w-full sm:w-auto">
            <DatePicker
              variant='bordered'
              labelPlacement='outside'

              label="End Date"
              value={endDate}
              onChange={(date) => {
                // Only set the end date if it's after the start date
                if (!startDate || (date && new Date(date.toString()) >= new Date(startDate.toString()))) {
                  setEndDate(date);
                }
              }}
              className="w-full dark:bg-transparent dark:text-gray-200 dark:border-gray-600"
            />
          </div>
        </div>
      </PageHeader>
      <div className="w-full bg-white dark:bg-gray-800 p-6 border border-gray-200 dark:border-gray-600 rounded-3xl">
        {isLoading ? (
          <div className="flex justify-center items-center h-40">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
          </div>
        ) : calls.error ? (
          <div className="text-center text-red-600 py-4">{calls.error}</div>
        ) : (
          <>
            <Table
              data={calls.data}
              showCheckbox={false}
              showActions={false}
              type="call"
              columns={[
                { key: "id", label: "ID" },
                {
                  key: "to",
                  label: "Phone Number",
                  render: (item) => (
                    <span className="text-sm text-gray-600 dark:text-gray-300">{item.to}</span>
                  ),
                },
                {
                  key: "startTime",
                  label: "Date, Time",
                  render: (item) => (
                    <span className="text-sm text-gray-600 dark:text-gray-300">
                      {item.startTime ? moment(item.startTime).local().format("DD/MM/YYYY h:mm A") : ''}
                    </span>
                  ),
                },
                {
                  key: "direction",
                  label: "Direction",
                  render: (item) => (
                    <span
                      className={`text-sm ${item.direction === "inbound"
                        ? "text-green-600"
                        : item.direction === "outbound"
                          ? "text-blue-600"
                          : "text-red-600"
                        }`}
                    >
                      {item.direction === "inbound"
                        ? "Incoming"
                        : item.direction === "outbound"
                          ? "Outgoing"
                          : "Missed"}
                    </span>
                  ),
                },
                {
                  key: "status",
                  label: "Call Status",
                  render: (item) => (
                    <span className="text-sm text-gray-600 dark:text-gray-300">
                      {item.status.charAt(0).toUpperCase() +
                        item.status.slice(1)}
                    </span>
                  ),
                },
                {
                  key: "duration",
                  label: (
                    <div
                      className="flex items-center gap-1 cursor-pointer"
                      onClick={() => handleSort("duration")}
                    >
                      <span>Duration</span>
                      {sortField === "duration" ? (
                        sortOrder === "asc" ? (
                          <ArrowUp size={14} className="text-blue-600" />
                        ) : (
                          <ArrowDown size={14} className="text-blue-600" />
                        )
                      ) : (
                        <ArrowUpDown size={14} className="text-gray-400" />
                      )}
                    </div>
                  ),
                  render: (item) => (
                    <span className="text-sm text-gray-600 dark:text-gray-300">
                      {item.duration ? `${item.duration}s` : "-"}
                    </span>
                  ),
                },
                {
                  key: "cost",
                  label: (
                    <div
                      className="flex items-center gap-1 cursor-pointer"
                      onClick={() => handleSort("cost")}
                    >
                      <span>Call Cost</span>
                      {sortField === "cost" ? (
                        sortOrder === "asc" ? (
                          <ArrowUp size={14} className="text-blue-600" />
                        ) : (
                          <ArrowDown size={14} className="text-blue-600" />
                        )
                      ) : (
                        <ArrowUpDown size={14} className="text-gray-400" />
                      )}
                    </div>
                  ),
                  render: (item) => (
                    <span className="text-sm text-gray-600 dark:text-gray-300">
                      {item.cost !== undefined && item.cost !== null
                        ? `$${Number(item.cost).toFixed(2)}`
                        : "-"}
                    </span>
                  ),
                },
              ]}
              footer={
                <tr>
                  <td colSpan={6}></td>
                  <td className="font-semibold text-gray-700 dark:text-gray-200">
                    Total Cost: ${totalCost.toFixed(2)}
                  </td>
                </tr>
              }
            />
            <SystemPagination
              currentPage={pageIndex}
              itemsPerPage={pageSize}
              setPageIndex={setPageIndex}
              setPageSize={handlePageSizeChange}
              totalItems={calls?.pagination?.total}
              totalPages={calls?.pagination?.pages}
            />
          </>
        )}
      </div>
    </div>
  );
}

export default Calls;
