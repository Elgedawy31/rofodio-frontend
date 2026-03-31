import { useState, useEffect } from "react";
import axios from "axios";
import { AudioLines, ChevronLeft, ChevronRight } from "lucide-react";
import { getAuthHeaders, formatDate, formatDuration } from "@rofodio/utils/utils";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import DashboardLayout from "../../partials/dashboard/DashboardLayout";
import DashboardCard from "../../partials/dashboard/DashboardCard";
import { useSelector } from "react-redux";
import { RootState } from "./../../store/store";
import { getFlagUrlByPhone } from "@rofodio/utils/utils";
import { CallData, CallStats, CurrentCall } from "@/lib/call";
import showToast from "@rofodio/utils/show-toast";
import { useNavigate } from "react-router-dom";

interface MonthData {
  name: string;
  'Successful Calls': number;
  'Sales Services': number;
  total: number;
}

function AdminDashboard() {
  const { user, users } = useSelector((state: RootState) => state.auth);

  const [currentPage, setCurrentPage] = useState(1);
  const [currentCalls, setCurrentCalls] = useState<CurrentCall[]>([]);
  const navigate = useNavigate();

  const [stats, setStats] = useState<CallStats>({
    outgoingCalls: { count: 0, calls: [] },
    missedCalls: { count: 0, calls: [] },
    totalCalls: 0,
  });

  const [dateRange, setDateRange] = useState({
    startDate: new Date(new Date().setMonth(new Date().getMonth() - 1))
      .toISOString()
      .split("T")[0], // 1 month ago
    endDate: new Date().toISOString().split("T")[0], // today
  });

  const usersPerPage = 4;
  const totalPages = Math.ceil(users?.length / usersPerPage);
  const startIndex = (currentPage - 1) * usersPerPage;
  const displayedUsers =
    users?.slice(startIndex, startIndex + usersPerPage) || [];

  const formatPhoneNumber = (number: string) => {
    if (!number) return "";
    const cleanNumber = number.replace("client:", "");
    return cleanNumber.replace(/^\+?1?(\d{3})(\d{3})(\d{4})$/, "($1) $2-$3");
  };
  const fetchStats = async (start?: string, end?: string) => {
    try {
      const response = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}/phone/statistics/period`,
        {
          ...getAuthHeaders(),
          params: {
            startDate: start || dateRange.startDate,
            endDate: end || dateRange.endDate,
          },
        }
      );
      setStats(response.data);
    } catch (error: any) {
      showToast("Error fetching statistics", "error");
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage((prev) => prev + 1);
    }
  };

  const handlePrevPage = () => {
    if (currentPage > 1) {
      setCurrentPage((prev) => prev - 1);
    }
  };

  // Removed getRandomBg

  const fetchCurrentCalls = async () => {
    try {
      const response = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}/phone/workspace-calls?workspaceId=${user?.workspace}`,
        getAuthHeaders()
      );
      const calls = response.data.calls || [];
      setCurrentCalls(
        calls.map((call: any) => ({
          id: call.id,
          name:
            users.find(user => user.id == call.userId)?.name?.first || "Unknown",
          time: formatDuration(
            Math.floor((Date.now() - new Date(call.startTime).getTime()) / 1000)
          ),
          phone: formatPhoneNumber(call.to),
          flagUrl: getFlagUrlByPhone(call.theNumber),
        }))
      );
    } catch (error) {
      showToast("Error fetching current calls", "error");
      setCurrentCalls([]);
    }
  };

  // Set up polling for current calls
  useEffect(() => {
    let intervalId: NodeJS.Timeout | undefined;

    const startPolling = () => {
      // Initial fetch
      fetchCurrentCalls();
      // Set up interval for polling every 4 seconds
      intervalId = setInterval(fetchCurrentCalls, 4000);
    };

    startPolling();

    // Cleanup interval on unmount
    return () => {
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, []);

  // Prepare data for the statistics chart
  const prepareChartData = () => {
    const months = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];
    const currentMonth = new Date().getMonth();

    // Get last 6 months
    const recentMonths = Array.from({ length: 6 }, (_, i) => {
      const monthIndex = (currentMonth - i + 12) % 12;
      return months[monthIndex];
    }).reverse();

    const monthlyData: Record<string, MonthData> = {};
    recentMonths.forEach((month) => {
      monthlyData[month] = {
        name: month,
        "Successful Calls": 0,
        "Sales Services": 0,
        total: 0,
      };
    });

    // Process all calls
    const allCalls: CallData[] = [
      ...(stats?.outgoingCalls?.calls || []),
      ...(stats?.missedCalls?.calls || []),
    ];

    allCalls.forEach((call) => {
      const date = new Date(call.startTime);
      const month = months[date.getMonth()];

      if (monthlyData[month]) {
        monthlyData[month].total++;
        if (call.status !== "no-answer" && call.status !== "busy") {
          monthlyData[month]["Successful Calls"]++;
        }
        if (call.status === "completed") {
          monthlyData[month]["Sales Services"]++;
        }
      }
    });

    // Convert to percentages
    return Object.values(monthlyData).map((data) => ({
      name: data.name,
      "Successful Calls": data.total
        ? (data["Successful Calls"] / data.total) * 100
        : 0,
      "Sales Services": data.total
        ? (data["Sales Services"] / data.total) * 100
        : 0,
    }));
  };

  const chartData = prepareChartData();
  const handleNavigate = (id: string) => {
    navigate(`/teamApp/users?userId=${id}`);
  }
  return (
    <div className="p-4">
      <DashboardLayout>
        {/* All Employee Section */}
        <DashboardCard
          section="employees"
          title="Employees"
          count={displayedUsers?.length || 0}
          icon={""}
          description="total"
        >
          <div className="bg-[#FCFCFD] dark:bg-gray-800 p-6 rounded-lg ">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold">All employee</h2>
              <div className="flex items-center gap-4">
                <span className="text-gray-500 dark:text-gray-300">
                  {currentPage} of {totalPages}
                </span>
                <div className="flex gap-2">
                  <button
                    className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-500 disabled:opacity-50"
                    onClick={handlePrevPage}
                    disabled={currentPage === 1}
                  >
                    <ChevronLeft />
                  </button>
                  <button
                    className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-500 disabled:opacity-50"
                    onClick={handleNextPage}
                    disabled={currentPage === totalPages}
                  >
                    <ChevronRight />
                  </button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-4 md:grid-cols-4 gap-6 cursor-default">
              {Array.isArray(displayedUsers) && displayedUsers?.length > 0
                ? displayedUsers?.map((user, index) => {
                  return (
                    <div key={user?.id} className="text-center" onClick={() => handleNavigate(user?.id)}>
                      <div
                        className="w-20 h-20 bg-indigo-100 dark:bg-indigo-400 rounded-2xl mx-auto mb-2 flex items-center justify-center text-4xl"
                      >
                        {user?.avatar ? (
                          <img
                            src={user?.avatar}
                            className="w-16 h-16 rounded-lg"
                          />
                        ) : (
                          "👤"
                        )}
                      </div>
                      <div className="text-sm font-medium">
                        {user.name
                          ? `${user.name.first || "user name"} ${user.name.last}`
                          : "User"}
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-300">
                        {user?.jobTitle?.[0] || user?.isWorkspaceAdmin
                          ? "Admin"
                          : "User"}
                      </div>
                    </div>
                  );
                })
                : null}
            </div>
          </div>
        </DashboardCard>

        {/* Call Statistics Section */}
        <DashboardCard
          section="statistics"
          title="Employees"
          count={displayedUsers?.length || 0}
          icon={""}
          description="total"
        >
          <div className="bg-[#FCFCFD] dark:bg-gray-800 rounded-xl p-6  pb-12">
            <div className="space-y-4 mb-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold">Stats Calls</h2>
                <span className="text-sm text-gray-500 dark:text-gray-300">
                  Total: {stats.missedCalls?.count + stats.outgoingCalls?.count}
                </span>
              </div>
              <div className="flex items-center gap-4">
                <input
                  type="date"
                  value={dateRange.startDate}
                  onChange={(e) => {
                    const newStart = e.target.value;
                    const isoStart = new Date(newStart).toISOString();
                    setDateRange((prev) => ({ ...prev, startDate: newStart }));
                    fetchStats(isoStart, new Date(dateRange.endDate).toISOString());
                  }}
                  className="px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-sm"
                />
                <span className="text-gray-500 dark:text-gray-300">to</span>
                <input
                  type="date"
                  value={dateRange.endDate}
                  onChange={(e) => {
                    const newEnd = e.target.value;
                    const isoEnd = new Date(newEnd).toISOString();
                    setDateRange((prev) => ({ ...prev, endDate: newEnd }));
                    fetchStats(new Date(dateRange.startDate).toISOString(), isoEnd);
                  }}
                  className="px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-sm"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Outgoing Calls */}
              <div className="overflow-y-auto max-h-72 custom-scrollbar pr-2">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-600 dark:text-gray-300">Outgoing calls</span>
                  <span className="text-sm font-medium">
                    {stats?.outgoingCalls?.count}
                  </span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-2 mb-4">
                  <div
                    className="bg-emerald-500 h-2 rounded-full"
                    style={{
                      width: `${(stats?.outgoingCalls?.count / stats?.totalCalls) * 100
                        }%`,
                    }}
                  ></div>
                </div>
                <div className="space-y-2">
                  {stats?.outgoingCalls?.calls?.length > 0 ? (
                    stats?.outgoingCalls?.calls?.map((call) => (
                      <div
                        key={call._id}
                        onClick={() => navigate(`/communication/calls/${call._id}`)}
                        className="text-xs text-gray-600 dark:text-gray-300  p-2 rounded-lg bg-emerald-50 dark:bg-emerald-900/20"
                      >
                        <div className="flex justify-between">
                          <span>{formatPhoneNumber(call.to)}</span>
                          <span>{formatDuration(Number(call.duration))}</span>
                        </div>
                        <div className="text-gray-500 dark:text-gray-300 ">
                          {formatDate(call.startTime)}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-xs text-gray-600 dark:text-gray-300 p-2 rounded-lg bg-emerald-50 dark:bg-emerald-900/20">
                      No ongoing calls
                    </div>
                  )}
                </div>
              </div>

              {/* Missed Calls */}
              <div className="overflow-y-auto max-h-72 custom-scrollbar pr-2">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-600 dark:text-gray-300">Missed calls</span>
                  <span className="text-sm font-medium">
                    {stats?.missedCalls?.count}
                  </span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-2 mb-4">
                  <div
                    className="bg-rose-500 h-2 rounded-full"
                    style={{
                      width: `${(stats?.missedCalls?.count / stats?.totalCalls) * 100
                        }%`,
                    }}
                  ></div>
                </div>
                <div className="space-y-2">
                  {stats?.missedCalls?.calls?.length > 0 ? (
                    stats?.missedCalls?.calls.map((call) => (
                      <div
                        key={call._id}
                        onClick={() => navigate(`/communication/calls/${call._id}`)}
                        className="text-xs text-gray-600 dark:text-gray-300 p-2 rounded-lg bg-rose-50 dark:bg-rose-900/20"
                      >
                        <div className="flex justify-between">
                          <span>{formatPhoneNumber(call?.from)}</span>
                          <span className="text-rose-600">{call?.status}</span>
                        </div>
                        <div className="text-gray-500 dark:text-gray-300">
                          {formatDate(call?.startTime)}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-xs text-gray-600 dark:text-gray-300 p-2 rounded-lg bg-emerald-50 dark:bg-emerald-900/20">
                      No missed calls
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </DashboardCard>

        {/* Statistics Chart */}
        <DashboardCard
          section="statisticsChart"
          title="Statistics Chart"
          count={0}
          icon={""}
          description="total"
        >
          <div className="bg-[#FCFCFD] dark:bg-gray-800 rounded-xl p-6 ">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-semibold">Statistics</h3>
              <div className="text-sm text-gray-500 dark:text-gray-300">Last 6 Months</div>
            </div>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={chartData}
                  margin={{
                    top: 5,
                    right: 30,
                    left: 20,
                    bottom: 5,
                  }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="rgba(156, 163, 175, 0.2)"
                  />
                  <XAxis dataKey="name" stroke="rgba(156, 163, 175, 0.8)" />
                  <YAxis
                    stroke="rgba(156, 163, 175, 0.8)"
                    tickFormatter={(value) => `${value}%`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "rgba(17, 24, 39, 0.8)",
                      border: "none",
                      borderRadius: "0.5rem",
                      color: "#fff",
                    }}
                    formatter={(value) => [`${(value as number).toFixed(1)}%`]}
                    labelStyle={{ color: "rgba(156, 163, 175, 0.8)" }}
                  />
                  <Legend
                    wrapperStyle={{
                      color: "rgba(156, 163, 175, 0.8)",
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="Successful Calls"
                    stroke="#4F46E5"
                    strokeWidth={2}
                    dot={{ r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="Sales Services"
                    stroke="#FF4B8B"
                    strokeWidth={2}
                    dot={{ r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </DashboardCard>

        <DashboardCard
          section="calls"
          title="Calls"
          count={currentCalls?.length || 0}
          icon={""}
          description="total"
        >
          {/* Current Calls Section */}
          <div className="w-full mx-auto  max-h-[100vh] my-4 ">
            <div className="max-h-[91vh] overflow-y-auto custom-scrollbar mt-4 px-4 space-y-4 w-full">
              {currentCalls?.length > 0 ? (
                currentCalls.map((call) => (
                  <div
                    key={call.id}
                    className="bg-[#FCFCFD] dark:bg-gray-700  rounded-xl p-4 "
                  >
                    <div className="flex flex-col items-center text-center">
                      <div className="w-16 h-16 dark:bg-gray-300 bg-gray-200 rounded-full mb-2 flex items-center justify-center">
                        <span className="text-4xl">👨‍💼</span>
                      </div>
                      <div className="font-light mb-1 text-sm">
                        {call?.time}
                      </div>
                      <div className="text-gray-500 dark:text-gray-300  mb-1 text-sm">
                        To: {call?.phone} {call?.flag}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-300">
                        <span className="w-4 h-4 bg-gray-200 rounded-full flex items-center justify-center text-xs">
                          👨‍💼
                        </span>
                        {call?.name} on this call
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="bg-[#FCFCFD] dark:bg-gray-800 rounded-xl p-6  flex flex-col items-center justify-center text-center">
                  <div className="w-16 h-16 mb-3 flex items-center justify-center text-gray-400">
                    <AudioLines size={50} className="text-primary-400" />
                  </div>
                  <h3 className="text-lg font-medium mb-1">No Active Calls</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-300">
                    There are currently no ongoing calls in your workspace
                  </p>
                </div>
              )}
            </div>
          </div>
        </DashboardCard>
      </DashboardLayout>
    </div>
  );
}

export default AdminDashboard;