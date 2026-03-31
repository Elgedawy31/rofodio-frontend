import { useEffect, useState, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import {
  LoaderCircle,
  Phone,
  Users,
  Info,
  Building2,
  Briefcase,
} from "lucide-react";
import ConfirmationModal from "@rofodio/ui/confirmation-modal";
import {
  getWorkspaceById,
  removePhoneNumber,
  getWorkspaceStatistics,
  clearCurrentWorkspace,
} from "@rofodio/store/workspace-slice";
import { AppDispatch, RootState } from "@/store/Store";
import { getAllDepartments } from "@rofodio/store/department-kanban-slice";
import CompanyDetails from "../partials/company/components/CompanyDetails";
import CompanyPhones from "../partials/company/components/CompanyPhones";
import CompanyDepartments from "../partials/company/components/CompanyDepartments";
import CompanyPositions from "../partials/company/components/CompanyPositions";

// Form schema for adding members
const memberSchema = yup.object({
  team: yup
    .array()
    .min(1, "Please select at least one member")
    .required("Members are required"),
});

const Company = () => {
  type User = {
    workspace: string;
  };

  const rawUser = localStorage.getItem("user");
  const user: User | null = rawUser ? JSON.parse(rawUser) : null;

  const id = user?.workspace ?? undefined;

  const dispatch = useDispatch<AppDispatch>();

  const { currentWorkspace, workspaceStats, status } = useSelector(
    (state: RootState) => state.workspace
  );


  const [activeTab, setActiveTab] = useState("details"); // details, members, phones
  const [phoneToDelete, setPhoneToDelete] = useState<any>(null);
  const [phoneDeleteModalOpen, setPhoneDeleteModalOpen] = useState(false);

  // Listen for the phoneNumberAdded custom event
  useEffect(() => {
    const handlePhoneNumberAdded = (event: any) => {
      if (event.detail?.success) {
        // Refresh the workspace data to show the new phone number
        dispatch(getWorkspaceById(id as string));
        dispatch(getWorkspaceStatistics(id as string));
      }
    };

    window.addEventListener("phoneNumberAdded", handlePhoneNumberAdded);

    return () => {
      window.removeEventListener("phoneNumberAdded", handlePhoneNumberAdded);
    };
  }, [dispatch, id]);

  // React Hook Form for adding members
  const {
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(memberSchema),
    defaultValues: {
      team: [],
    },
  });

  useEffect(() => {
    if (id) {
      dispatch(getWorkspaceById(id));
      dispatch(getWorkspaceStatistics(id));
      dispatch(getAllDepartments());
    }

    // Cleanup on unmount
    return () => {
      dispatch(clearCurrentWorkspace());
    };
  }, [dispatch, id]);



  const confirmRemovePhoneNumber = useCallback(() => {
    if (phoneToDelete) {
      dispatch(
        removePhoneNumber({
          workspaceId: id,
          phoneNumber: phoneToDelete.phoneNumber,
        })
      ).then(() => {
        dispatch(getWorkspaceById(id));
        dispatch(getWorkspaceStatistics(id));
      });
      setPhoneDeleteModalOpen(false);
      setPhoneToDelete(null);
    }
  }, [dispatch, id, phoneToDelete]);

  if (status === "loading" && !currentWorkspace) {
    return (
      <div className="flex items-center justify-center h-full w-full min-h-[400px]">
        <LoaderCircle className="animate-spin text-primary-500" size={100} />
      </div>
    );
  }

  if (!currentWorkspace) {
    return (
      <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 text-yellow-700 dark:text-yellow-400 px-4 py-3 rounded-md">
        No workspace found
      </div>
    );
  }

  return (
    <main className="grow dark:bg-gray-900 bg-[#FAFAFA]">
      <div className="px-4 sm:px-6 lg:px-8 py-8 w-full max-w-9xl mx-auto">
        {/* Workspace Title */}
        <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg p-6 mb-5">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-2xl font-bold text-gray-800 dark:text-white">
                {currentWorkspace?.name}
              </h2>
              <p className="text-gray-500 dark:text-gray-400 mt-1">
                Created by {currentWorkspace?.admin?.name?.first}{" "}
                {currentWorkspace?.admin?.name?.last}
              </p>
            </div>
            <div className="flex gap-2">
              <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                <Users size={18} />
                <span>{workspaceStats?.memberCount || 0} members</span>
              </div>
              <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                <Phone size={18} />
                <span>{workspaceStats?.phoneNumberCount || 0} phone numbers</span>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="mb-6 border-b border-gray-200 dark:border-gray-700">
          <ul className="flex flex-wrap -mb-px">
            <li className="mr-2">
              <button
                onClick={() => setActiveTab("details")}
                className={`inline-flex items-center px-4 py-2 text-sm font-medium ${activeTab === "details"
                  ? "text-primary-600 border-b-2 border-primary-600 dark:text-primary-500 dark:border-primary-500"
                  : "text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
                  }`}
              >
                <Info className="mr-2" size={16} />
                Details
              </button>
            </li>
            <li className="mr-2">
              <button
                onClick={() => setActiveTab("phones")}
                className={`inline-flex items-center px-4 py-2 text-sm font-medium ${activeTab === "phones"
                  ? "text-primary-600 border-b-2 border-primary-600 dark:text-primary-500 dark:border-primary-500"
                  : "text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
                  }`}
              >
                <Phone className="mr-2" size={16} />
                Phone Numbers
              </button>
            </li>
            <li className="mr-2">
              <button
                onClick={() => setActiveTab("departments")}
                className={`inline-flex items-center px-4 py-2 text-sm font-medium ${activeTab === "departments"
                  ? "text-primary-600 border-b-2 border-primary-600 dark:text-primary-500 dark:border-primary-500"
                  : "text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
                  }`}
              >
                <Building2 className="mr-2" size={16} />
                Departments
              </button>
            </li>
            <li className="mr-2">
              <button
                onClick={() => setActiveTab("positions")}
                className={`inline-flex items-center px-4 py-2 text-sm font-medium ${activeTab === "positions"
                  ? "text-primary-600 border-b-2 border-primary-600 dark:text-primary-500 dark:border-primary-500"
                  : "text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
                  }`}
              >
                <Briefcase className="mr-2" size={16} />
                Positions
              </button>
            </li>
          </ul>
        </div>

        {/* Content based on active tab */}
        <div className="space-y-6">
          {/* Details Tab */}
          {activeTab === "details" && (
            <CompanyDetails
              currentWorkspace={currentWorkspace}
              status={status}
              id={id as string}
            />
          )}

          {/* Phone Numbers Tab */}
          {activeTab === "phones" && (
            <CompanyPhones />
          )}

          {/* Departments Tab */}
          {activeTab === "departments" && (
            <CompanyDepartments />
          )}

          {/* Positions Tab */}
          {activeTab === "positions" && (
            <CompanyPositions />
          )}
        </div>
      </div>


      {/* Delete Phone Number Modal */}
      <ConfirmationModal
        isOpen={phoneDeleteModalOpen}
        onClose={() => setPhoneDeleteModalOpen(false)}
        onConfirm={confirmRemovePhoneNumber}
        title="Remove Phone Number"
        message={
          phoneToDelete
            ? `Are you sure you want to remove phone number ${phoneToDelete.phoneNumber}?`
            : ""
        }
        status={status}
        type="delete"
      />
    </main>
  );
};

export default Company;
