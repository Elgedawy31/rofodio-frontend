import { Plus, LogIn } from "lucide-react";

interface GoogleAccount {
  email: string;
}

interface CalendarFiltersProps {
  activeFilter: string;
  setActiveFilter: (filter: string) => void;
  accounts: GoogleAccount[];
  selectedAccount: string | null;
  setSelectedAccount: (account: string) => void;
  onAddEventClick: () => void;
  onAddAppointmentClick: () => void;
  showProjects: boolean;
  setShowProjects: (show: boolean) => void;
  showMeetings: boolean;
  setShowMeetings: (show: boolean) => void;
}

const CalendarFilters = ({
  activeFilter,
  setActiveFilter,
  accounts,
  selectedAccount,
  setSelectedAccount,
  onAddEventClick,
  onAddAppointmentClick,
  showProjects,
  setShowProjects,
  showMeetings,
  setShowMeetings,
}: CalendarFiltersProps) => {
  return (
    <div className="sm:flex sm:justify-between sm:items-center mb-4">
      <div className="flex justify-between flex-col grow mb-4 sm:mb-0 mr-2">
        <div className="flex flex-wrap md:flex-nowrap space-x-2 items-center self-end mb-2 w-full justify-between">
          {/* Account Selection */}
          {accounts.length > 0 ? (
            <div className="">
              <select
                value={selectedAccount || ""}
                onChange={(e) => setSelectedAccount(e.target.value)}
                className="form-select w-full md:w-auto"
              >
                {accounts.length > 1 && (
                  <option className='dark:bg-gray-800' value="all">All Accounts</option>
                )}
                {accounts.map((account) => (
                  <option className='dark:bg-gray-800' key={account.email} value={account.email}>
                    {account.email}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div></div>
          )}

          {/* Action Buttons */}
          <div className="space-x-2 flex items-center flex-wrap sm:flex-nowrap">
            <button
              onClick={onAddAppointmentClick}
              className="btn max-h-14 px-4 bg-blue-500 hover:bg-blue-600 text-white shadow-sm min-w-36"
            >
              <Plus className="w-4 h-4 mr-2 -ml-0.5" />
              <span className="text-sm">New Schedule</span>
            </button>

            {accounts.length > 0 && (
              <button
                onClick={onAddEventClick}
                className={`
                relative group btn px-4 rounded-lg inline-flex items-center
                ${accounts.length > 0
                    ? "bg-indigo-500 max-h-10 hover:bg-indigo-600 text-white shadow-sm min-w-36"
                    : "bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:border-gray-300 dark:hover:border-gray-600 hover:text-gray-900 dark:hover:text-gray-300 min-h-10 max-h-20 min-w-40"
                  } transition-all duration-150 ease-in-out`}
              >
                {accounts.length > 0 ? (
                  <>
                    <Plus className="w-4 h-4 mr-2 -ml-0.5" />
                    <span className="text-sm">New Google Event</span>
                  </>
                ) : (
                  <>
                    <LogIn className="w-4 h-4 mr-2 -ml-0.5" />
                    <span className="text-sm">Sign to Add Events</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        <ul className="flex flex-wrap items-center -m-1">
          <li className="m-1">
            <button
              onClick={() => setActiveFilter("all")}
              className={`btn-sm ${activeFilter === "all"
                  ? "border-primary-500"
                  : "border-gray-200 dark:border-gray-700"
              } bg-white dark:bg-gray-800 hover:border-gray-300 dark:hover:text-gray-100 text-gray-500 dark:text-gray-400`}
            >
              <span className="ml-1.5">All</span>
            </button>
          </li>
          <li className="m-1">
            <button
              onClick={() => setActiveFilter("todo")}
              className={`btn-sm ${activeFilter === "todo"
                  ? "border-primary-500"
                  : "border-gray-200 dark:border-gray-700"
              } bg-white dark:bg-gray-800 hover:border-gray-300 dark:hover:text-gray-100 text-gray-500 dark:text-gray-400`}
            >
              <div className="w-1 h-3.5 bg-black dark:bg-gray-100 shrink-0"></div>
              <span className="ml-1.5">To Do</span>
            </button>
          </li>
          <li className="m-1">
            <button
              onClick={() => setActiveFilter("inprogress")}
              className={`btn-sm ${activeFilter === "inprogress"
                  ? "border-primary-500"
                  : "border-gray-200 dark:border-gray-700"
              } bg-white dark:bg-gray-800 hover:border-gray-300 dark:hover:text-gray-100 text-gray-500 dark:text-gray-400`}
            >
              <div className="w-1 h-3.5 bg-yellow-400 shrink-0"></div>
              <span className="ml-1.5">In Progress</span>
            </button>
          </li>
          <li className="m-1">
            <button
              onClick={() => setActiveFilter("inreview")}
              className={`btn-sm ${activeFilter === "inreview"
                  ? "border-primary-500"
                  : "border-gray-200 dark:border-gray-700"
              } bg-white dark:bg-gray-800 hover:border-gray-300 dark:hover:text-gray-100 text-gray-500 dark:text-gray-400`}
            >
              <div className="w-1 h-3.5 bg-blue-400 shrink-0"></div>
              <span className="ml-1.5">In Review</span>
            </button>
          </li>
          <li className="m-1">
            <button
              onClick={() => setActiveFilter("done")}
              className={`btn-sm ${activeFilter === "done"
                  ? "border-primary-500"
                  : "border-gray-200 dark:border-gray-700"
              } bg-white dark:bg-gray-800 hover:border-gray-300 dark:hover:text-gray-100 text-gray-500 dark:text-gray-400`}
            >
              <div className="w-1 h-3.5 bg-green-500 shrink-0"></div>
              <span className="ml-1.5">Done</span>
            </button>
          </li>
          {accounts.length > 0 && (
            <li className="m-1">
              <button
                onClick={() => setActiveFilter("google")}
                className={`btn-sm ${activeFilter === "google"
                    ? "border-primary-500"
                    : "border-gray-200 dark:border-gray-700"
                } bg-white dark:bg-gray-800 hover:border-gray-300 dark:hover:text-gray-100 text-gray-500 dark:text-gray-400`}
              >
                <div className="w-1 h-3.5 bg-primary-500 shrink-0"></div>
                <span className="ml-1.5">Google Events</span>
              </button>
            </li>
          )}
          <li className="m-1">
            <button
              onClick={() => setActiveFilter("appointment")}
              className={`btn-sm ${activeFilter === "appointment"
                  ? "border-primary-500"
                  : "border-gray-200 dark:border-gray-700"
              } bg-white dark:bg-gray-800 hover:border-gray-300 dark:hover:text-gray-100 text-gray-500 dark:text-gray-400`}
            >
              <div className="w-1 h-3.5 bg-purple-500 shrink-0"></div>
              <span className="ml-1.5">Appointments</span>
            </button>
          </li>
          <li className="m-1">
            <button
              onClick={() => setActiveFilter("event")}
              className={`btn-sm ${activeFilter === "event"
                  ? "border-primary-500"
                  : "border-gray-200 dark:border-gray-700"
              } bg-white dark:bg-gray-800 hover:border-gray-300 dark:hover:text-gray-100 text-gray-500 dark:text-gray-400`}
            >
              <div className="w-1 h-3.5 bg-red-500 shrink-0"></div>
              <span className="ml-1.5">Events</span>
            </button>
          </li>
          <li className="m-1">
            <button
              onClick={() => setShowMeetings(!showMeetings)}
              className={`btn-sm ${
                showMeetings
                  ? "border-primary-500"
                  : "border-gray-200 dark:border-gray-700"
              } bg-white dark:bg-gray-800 hover:border-gray-300 dark:hover:text-gray-100 text-gray-500 dark:text-gray-400`}
            >
              <div className="w-1 h-3.5 bg-slate-500 shrink-0"></div>
              <span className="ml-1.5">Meetings</span>
            </button>
          </li>
          {/* <li className="m-1">
            <button
              onClick={() => setShowProjects(!showProjects)}
              className={`btn-sm ${showProjects
                  ? "border-primary-500"
                  : "border-gray-200 dark:border-gray-700"
              } bg-white dark:bg-gray-800 hover:border-gray-300 dark:hover:text-gray-100 text-gray-500 dark:text-gray-400`}
            >
              <div className="w-1 h-3.5 bg-orange-500 shrink-0"></div>
              <span className="ml-1.5">Projects</span>
            </button>
          </li> */}
        </ul>
      </div>
    </div>
  );
};

export default CalendarFilters;
