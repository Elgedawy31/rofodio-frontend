import { useState, useEffect } from "react";
import { useDispatch } from "react-redux";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { Edit, Globe, Info } from "lucide-react";
import { AppDispatch } from "@/store/Store";
import { updateWorkspace } from "@rofodio/store/workspace-slice";
import LoadingSpinner from "@rofodio/ui/loading-spinner";
import showToast from "@rofodio/utils/show-toast";

// Form schema for workspace edit
const workspaceEditSchema = yup.object({
  name: yup.string().required("Workspace name is required"),
  description: yup.string().required("Description is required"),
  domains: yup.string(),
});

interface CompanyDetailsProps {
  currentWorkspace: any;
  status: string;
  id: string;
}

const CompanyDetails = ({ currentWorkspace, status, id }: CompanyDetailsProps) => {
  const dispatch = useDispatch<AppDispatch>();
  const [editMode, setEditMode] = useState(false);
  const [domainsList, setDomainsList] = useState<string[]>([]);
  const [currentDomain, setCurrentDomain] = useState("");

  // React Hook Form for workspace edit
  const {
    register: registerWorkspace,
    handleSubmit: handleSubmitWorkspace,
    formState: { errors: workspaceErrors },
    reset: resetWorkspaceForm,
  } = useForm({
    resolver: yupResolver(workspaceEditSchema),
    defaultValues: {
      name: "",
      description: "",
      domains: "",
    },
  });

  useEffect(() => {
    if (currentWorkspace) {
      resetWorkspaceForm({
        name: currentWorkspace?.name,
        description: currentWorkspace?.description || "",
        domains: "",
      });

      // Initialize domains list from currentWorkspace
      if (currentWorkspace?.domains && currentWorkspace?.domains?.length > 0) {
        setDomainsList(currentWorkspace?.domains);
      } else {
        setDomainsList([]);
      }
    }
  }, [currentWorkspace, resetWorkspaceForm]);

  // Handle adding a domain to the list
  const handleAddDomain = () => {
    if (currentDomain.trim()) {
      setDomainsList([...domainsList, currentDomain.trim()]);
      setCurrentDomain("");
    }
  };

  // Handle removing a domain from the list
  const handleRemoveDomain = (index: number) => {
    const newDomains = [...domainsList];
    newDomains.splice(index, 1);
    setDomainsList(newDomains);
  };

  const handleUpdateWorkspace = (data: any) => {
    const updateData = {
      name: data.name,
      description: data.description,
      domains: domainsList,
    };

    dispatch(updateWorkspace({ id, data: updateData }))
      .then((result) => {
        setEditMode(false);
        showToast("Workspace updated successfully", "success");
      });
  };

  return (
    <div className="bg-white dark:bg-gray-800 shadow-lg rounded-lg overflow-hidden border border-gray-100 dark:border-gray-700">
      <div className="flex justify-between items-center p-6 ">
        <div className="flex items-center">
          <Info className="mr-2 text-primary-600 dark:text-primary-500" size={20} />
          <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-100">Company Details</h2>
        </div>
        {!editMode && (
          <button
            onClick={() => setEditMode(true)}
            className="inline-flex items-center px-3 py-1.5 bg-blue-600 text-white text-sm font-medium rounded-md shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors duration-200"
          >
            <Edit className="mr-1.5" size={14} />
            Edit
          </button>
        )}
      </div>
      {editMode ? (
        <form
          onSubmit={handleSubmitWorkspace(handleUpdateWorkspace)}
          className="p-6 space-y-6"
        >
          {/* <div className="mb-4">
            <h3 className="text-lg font-medium text-gray-800 dark:text-gray-200 mb-4">Edit Company Details</h3>
          </div> */}
          <div className="bg-gray-50 dark:bg-gray-700 p-5 rounded-md">
            <label
              htmlFor="name"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
            >
              Name
            </label>
            <input
              type="text"
              id="name"
              {...registerWorkspace("name")}
              className={`w-full px-4 py-2.5 border ${workspaceErrors.name
                ? "border-red-500"
                : "border-gray-300 dark:border-gray-600"
                } rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-gray-700 dark:text-gray-100 transition-colors duration-200`}
            />
            {workspaceErrors.name && (
              <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                {workspaceErrors.name.message}
              </p>
            )}
          </div>

          <div className="bg-gray-50 dark:bg-gray-700 p-5 rounded-md">
            <label
              htmlFor="description"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
            >
              Description
            </label>
            <textarea
              id="description"
              rows={4}
              {...registerWorkspace("description")}
              className={`w-full px-4 py-2.5 border ${workspaceErrors.description
                ? "border-red-500"
                : "border-gray-300 dark:border-gray-600"
                } rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-gray-700 dark:text-gray-100 transition-colors duration-200`}
            />
            {workspaceErrors.description && (
              <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                {workspaceErrors.description.message}
              </p>
            )}
          </div>

          <div className="flex gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
            <button
              type="submit"
              disabled={status === "updating"}
              className={`inline-flex items-center px-4 py-2 text-white font-medium rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors duration-200 ${status === "loading"
                ? "bg-blue-400 cursor-not-allowed"
                : "bg-blue-600 hover:bg-blue-700"
                }`}
            >

              {status === "updating" ? "Saving..." : "Save Changes"}
            </button>
            <button
              type="button"
              onClick={() => setEditMode(false)}
              className="inline-flex items-center px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 font-medium rounded-md border border-gray-300 dark:border-gray-600 shadow-sm hover:bg-gray-200 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 dark:focus:ring-gray-400 transition-colors duration-200"
            >

              Cancel
            </button>
          </div>
        </form>
      ) : (
        <div className="p-6 space-y-6">
          {status === "loading" ? (
            <LoadingSpinner notScreenSize={true} />
          ) : (<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <div className="space-y-4">
                <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-md hover:shadow-sm transition-shadow duration-200">
                  <span className="block text-sm font-medium text-gray-500 dark:text-gray-400">
                    Name
                  </span>
                  <span className="block mt-1 text-lg font-medium text-gray-900 dark:text-gray-100">
                    {currentWorkspace?.name}
                  </span>
                </div>
                <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-md hover:shadow-sm transition-shadow duration-200">
                  <span className="block text-sm font-medium text-gray-500 dark:text-gray-400">
                    Description
                  </span>
                  <span className="block mt-1 text-gray-900 dark:text-gray-100">
                    {currentWorkspace?.description || "No description"}
                  </span>
                </div>
                <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-md hover:shadow-sm transition-shadow duration-200">
                  <span className="block text-sm font-medium text-gray-500 dark:text-gray-400">
                    Domains
                  </span>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {currentWorkspace?.domains &&
                      currentWorkspace?.domains?.length > 0 ? (
                      currentWorkspace?.domains?.map(
                        (domain: string, index: number) => (
                          <span
                            key={index}
                            className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary-100 text-primary-800 dark:bg-primary-900 dark:text-primary-200"
                          >
                            <Globe className="mr-1" size={12} />
                            {domain}
                          </span>
                        )
                      )
                    ) : (
                      <span className="text-gray-500 dark:text-gray-400">
                        No domains
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div>
              <div className="space-y-4">
                <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-md hover:shadow-sm transition-shadow duration-200">
                  <span className="block text-sm font-medium text-gray-500 dark:text-gray-400">
                    Admin
                  </span>
                  <span className="block mt-1 text-gray-900 dark:text-gray-100">
                    {currentWorkspace?.admin?.name?.first}{" "}
                    {currentWorkspace?.admin?.name?.last} (
                    {currentWorkspace?.admin?.email})
                  </span>
                </div>
                <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-md hover:shadow-sm transition-shadow duration-200">
                  <span className="block text-sm font-medium text-gray-500 dark:text-gray-400">
                    Created
                  </span>
                  <span className="block mt-1 text-gray-900 dark:text-gray-100">
                    {new Date(
                      currentWorkspace?.createdAt
                    ).toLocaleDateString()}
                  </span>
                </div>
                <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-md hover:shadow-sm transition-shadow duration-200">
                  <span className="block text-sm font-medium text-gray-500 dark:text-gray-400">
                    Last Updated
                  </span>
                  <span className="block mt-1 text-gray-900 dark:text-gray-100">
                    {new Date(
                      currentWorkspace?.updatedAt
                    ).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>
          </div>
          )}
        </div>
      )}
    </div>
  );
};

export default CompanyDetails;
