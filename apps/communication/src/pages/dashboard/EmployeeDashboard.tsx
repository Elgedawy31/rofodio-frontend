import { useState, useEffect } from "react";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "../../store/store";
import { fetchContacts } from "@rofodio/store/contacts-slice";
import {
  getAuthHeaders,
  formatDate,
  formatDuration,
} from "@rofodio/utils/utils";
import Cookies from "js-cookie";
import ContactInfoModal from "../../partials/calls/Modals/ContactInfoModal";
import DashboardLayout from "../../partials/dashboard/DashboardLayout";
import DashboardCard from "../../partials/dashboard/DashboardCard";
import { Contact } from "@/lib/contacts";
import { CallStats } from "@/lib/call";
import showToast from "@rofodio/utils/show-toast";
import { useNavigate } from "react-router-dom";
import UserAvatar from "@rofodio/ui/user-avatar";

function EmployeeDashboard() {
  const [stats, setStats] = useState<CallStats>({
    outgoingCalls: { count: 0, calls: [] },
    missedCalls: { count: 0, calls: [] },
    totalCalls: 0,
  });
  const [contactDetails, setContactDetails] = useState<Contact | null>(null);

  const [dateRange, setDateRange] = useState({
    startDate: new Date(new Date().setMonth(new Date().getMonth() - 1))
      .toISOString()
      .split("T")[0], // 1 month ago
    endDate: new Date().toISOString().split("T")[0], // today
  });

  const navigate = useNavigate();

  const { contacts, contactsStatus, errors } = useSelector(
    (state: RootState) => state.contacts
  );
  const { user } = useSelector((state: RootState) => state.auth);

  const dispatch = useDispatch<AppDispatch>();
  const [contactsPage, setContactsPage] = useState(1);
  const contactsPerPage = 5;

  // Removed getRandomBg

  const fetchStats = async (start?: string, end?: string): Promise<void> => {
    try {
      const response = await axios.get<CallStats>(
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
    } catch (error) {
      showToast("Failed to fetch statistics", "error");
    }
  };

  const token = Cookies.get("token");

  useEffect(() => {
    if (token) {
      dispatch(fetchContacts({ page: contactsPage, limit: contactsPerPage }));
    }
    fetchStats();
  }, [dispatch, contactsPage, token]);

  const handleNextContacts = () => {
    if (
      contacts?.pagination &&
      contacts?.pagination?.totalPages > contactsPage
    ) {
      setContactsPage((prev) => prev + 1);
    }
  };

  const handlePrevContacts = () => {
    if (contactsPage > 1) {
      setContactsPage((prev) => prev - 1);
    }
  };

  return (
    <div className="p-4">
      {/* Main Content */}
      <div className="grid grid-cols-1  gap-8">
        {/* Left Column */}
        <div className="space-y-8 ">
          {/* Welcome Section */}
          <div className="flex items-center gap-4 mb-8">
            <div className="w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center">
              <span className="text-2xl">👨‍💼</span>
            </div>
            <div>
              <h1 className="text-2xl font-semibold dark:text-white flex items-center gap-2">
                Welcome Back, {user?.name?.first}
                <span className="text-2xl">👋</span>
              </h1>
            </div>
          </div>

          <DashboardLayout>
            {/* Contacts Section */}
            <DashboardCard
              section="contacts"
              title="Contacts"
              count={contacts?.contacts?.length || 0}
              icon={""}
              description="total"
            >
              <div className="bg-white dark:bg-gray-800 rounded-xl p-6">
                <h2 className="text-xl font-semibold dark:text-white mb-3">
                  Contacts
                </h2>
                <div className="text-sm text-gray-500 dark:text-gray-300 mb-6">
                  {new Date().toLocaleString("default", {
                    month: "short",
                    year: "numeric",
                  })}
                </div>
                {contactsStatus === "loading" ? (
                  <div className="text-center py-4">Loading contacts...</div>
                ) : contactsStatus === "failed" ? (
                  <div className="text-center text-red-500 py-4">
                    {errors.fetchContactsError}
                  </div>
                ) : contacts?.contacts?.length === 0 ? (
                  <div className="text-center text-gray-500 dark:text-gray-300py-4">
                    No contacts found
                  </div>
                ) : (
                  <div>
                    <div className="grid grid-cols-3 md:grid-cols-6 gap-6">
                      {contacts?.contacts?.map((contact: Contact) => (
                        <div
                          key={contact.id}
                          className="text-center cursor-pointer"
                          onClick={() => setContactDetails(contact)}
                        >
                          <div
                            className="w-16 h-16 bg-indigo-100 dark:bg-indigo-400 rounded-2xl mx-auto mb-2 flex items-center justify-center text-xl"
                          >
                            {contact?.avatar ? (
                              <img
                                className="w-8 h-8 rounded-full object-fit"
                                src={contact?.avatar}
                                width="32"
                                height="32"
                                alt="User"
                              />
                            ) : (
                              <UserAvatar
                                userName={{
                                  name: {
                                    first: contact?.firstName || "",
                                    last: contact?.lastName || "",
                                  },
                                }}
                              />
                            )}
                          </div>
                          <div className="text-sm font-medium dark:text-white">
                            {contact.firstName || "Contact"}
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="flex justify-end gap-2 mt-4">
                      <button
                        onClick={handlePrevContacts}
                        disabled={contactsPage === 1}
                        className={`px-3 py-1 rounded-lg text-sm ${contactsPage === 1
                          ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                          : "bg-primary-50 text-primary-600 hover:bg-primary-100 dark:bg-primary-900/30 dark:text-primary-400 border border-primary-400"
                          }`}
                      >
                        Previous
                      </button>
                      <button
                        onClick={handleNextContacts}
                        disabled={
                          (contacts?.pagination &&
                            contacts?.pagination?.totalPages < contactsPage) ||
                          false
                        }
                        className={`px-3 py-1 rounded-lg text-sm ${contacts?.pagination &&
                          contacts?.pagination?.totalPages <= contactsPage
                          ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                          : "bg-primary-50 text-primary-600 hover:bg-primary-100 dark:bg-primary-900/30 dark:text-primary-400 border border-primary-400"
                          }`}
                      >
                        Next
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </DashboardCard>

            <DashboardCard
              section="statistics"
              title="Statistics"
              count={0}
              icon={""}
              description="total"
            >
              <div className="bg-white dark:bg-gray-800 rounded-xl p-6 overflow-hidden">
                <div className="space-y-4 mb-6">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold dark:text-white">
                      Stats Calls
                    </h2>
                    <span className="text-sm text-gray-500 dark:text-gray-300 ">
                      Total: {stats.outgoingCalls.count + stats.missedCalls.count}
                    </span>
                  </div>
                  <div className="flex  xl:flex-row items-center gap-2">
                    <input
                      type="date"
                      value={dateRange.startDate}
                      onChange={(e) => {
                        const newStart = e.target.value;
                        const isoStart = new Date(newStart).toISOString();
                        setDateRange((prev) => ({
                          ...prev,
                          startDate: newStart,
                        }));
                        fetchStats(isoStart, new Date(dateRange.endDate).toISOString());
                      }}
                      className="px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-sm cursor-pointer"
                    />
                    <span className="text-gray-500 dark:text-gray-300 ">to</span>
                    <input
                      type="date"
                      value={dateRange.endDate}
                      onChange={(e) => {
                        const newEnd = e.target.value;
                        const isoEnd = new Date(newEnd).toISOString();
                        setDateRange((prev) => ({ ...prev, endDate: newEnd }));
                        fetchStats(new Date(dateRange.startDate).toISOString(), isoEnd);
                      }}
                      className="px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-sm cursor-pointer"
                    />
                  </div>
                </div>
                <div className="space-y-6 pb-12">
                  {/* Outgoing Calls */}
                  <div className="overflow-y-auto max-h-72 custom-scrollbar pr-2 ">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-gray-600 dark:text-gray-300 ">
                        Outgoing calls
                      </span>
                      <span className="text-sm font-medium">
                        {stats?.outgoingCalls?.count}
                      </span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-2">
                      <div
                        className="bg-emerald-500 h-2 rounded-full"
                        style={{
                          width: `${(stats?.outgoingCalls?.count / stats?.totalCalls) *
                            100
                            }%`,
                        }}
                      ></div>
                    </div>
                    <div className="mt-4 space-y-2">
                      {stats?.outgoingCalls?.calls?.map((call) => (
                        <div
                          key={call?._id}
                          onClick={() =>
                            navigate(`/communication/calls/${call._id}`)
                          }
                          className="text-xs text-gray-600 dark:text-gray-300 p-2 rounded-lg bg-emerald-50 dark:bg-emerald-900/20"
                        >
                          <div className="flex justify-between">
                            <span>{call.to}</span>
                            <span>
                              {formatDuration(Number(call?.duration))}
                            </span>
                          </div>
                          <div className="text-gray-500 dark:text-gray-300 ">
                            {formatDate(call?.startTime)}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  {/* Missed Calls */}
                  <div className="overflow-y-auto max-h-72 custom-scrollbar pr-2">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-gray-600 dark:text-gray-300 ">
                        Missed calls
                      </span>
                      <span className="text-sm font-medium">
                        {stats?.missedCalls?.count}
                      </span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-2">
                      <div
                        className="bg-rose-500 h-2 rounded-full"
                        style={{
                          width: `${(stats?.missedCalls?.count / stats?.totalCalls) *
                            100
                            }%`,
                        }}
                      ></div>
                    </div>
                    <div className="mt-4 space-y-2">
                      {stats.missedCalls?.calls?.map((call) => (
                        <div
                          key={call._id}
                          className="text-xs text-gray-600 dark:text-gray-300  p-2 rounded-lg bg-rose-50 dark:bg-rose-900/20"
                        >
                          <div className="flex justify-between">
                            <span>{call.from}</span>
                            <span className="text-rose-600">{call.status}</span>
                          </div>
                          <div className="text-gray-500 dark:text-gray-300 ">
                            {formatDate(call.startTime)}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </DashboardCard>
          </DashboardLayout>
        </div>
      </div>

      <ContactInfoModal
        contactDetails={contactDetails}
        isOpen={contactDetails ? true : false}
        onClose={() => setContactDetails(null)}
      />
    </div>
  );
}

export default EmployeeDashboard;