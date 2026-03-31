import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Building2, Plus } from "lucide-react";
import { AppDispatch, RootState } from "@/store/Store";
import {
  createDepartment,
  deleteDepartment,
  getAllDepartments,
  updateDepartment,
} from "@rofodio/store/department-kanban-slice";
import { Department } from "@rofodio/types/departments";
import DepartmentActions from "./DepartmentActions";
import UserAvatar from "@rofodio/ui/user-avatar";
import AddDepartmentModal from "../modals/AddDepartmentModal";
import EditDepartmentModal from "../modals/EditDepartmentModal";
import DeleteDepartmentModal from "../modals/DeleteDepartmentModal";
import NoDataMsg from "@rofodio/ui/no-data";
import LoadingSpinner from "@rofodio/ui/loading-spinner";
import showToast from "@rofodio/utils/show-toast";



const CompanyDepartments = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { departments, status } = useSelector(
    (state: RootState) => state.departmentKanban
  );


  const [selectedDepartmentId, setSelectedDepartmentId] = useState<string>("all-departments");
  const [selectedDepartment, setSelectedDepartment] = useState<Department | null>(null);
  const [addDepartmentModalOpen, setAddDepartmentModalOpen] = useState(false);
  const [editDepartmentModalOpen, setEditDepartmentModalOpen] = useState(false);
  const [deleteDepartmentModalOpen, setDeleteDepartmentModalOpen] = useState(false);

  const BgColrs = [
    "bg-primary-700",
    "bg-primary-300",
    "bg-primary-400",
    "bg-primary-500",
    "bg-primary-600",
    "bg-indigo-500",
    "bg-purple-500",
  ];
  const handleAddDepartment = (data: any) => {
    dispatch(createDepartment(data)).then(() => {
      setAddDepartmentModalOpen(false);
      // showToast("Department created successfully", "success"); general toast already handle this
      dispatch(getAllDepartments());
    }).catch((error) => {
      setAddDepartmentModalOpen(false);
    });
  }

  const handleEditDepartment = (data: any) => {
    dispatch(updateDepartment(data)).then(() => {
      setEditDepartmentModalOpen(false);
      showToast("Department updated successfully", "success");
      dispatch(getAllDepartments());
    }).catch((error) => {
      setEditDepartmentModalOpen(false);
    });
  };

  const handleDeleteDepartment = (id: string | undefined) => {
    if (id) {
      dispatch(deleteDepartment(id)).then(() => {
        setDeleteDepartmentModalOpen(false);
        showToast("Department deleted successfully", "success");
        dispatch(getAllDepartments());
      }).catch((error) => {
        setDeleteDepartmentModalOpen(false);
      });
    }
    else {
      showToast("Department ID is required for deletion", "error");
      setDeleteDepartmentModalOpen(false);
    }

  };

  return (
    <div className="bg-white dark:bg-gray-800 shadow-lg rounded-lg overflow-hidden border border-gray-100 dark:border-gray-700">
      <div className="p-6">
        <div className="flex justify-between items-center mb-5">
          <div className="flex items-center">
            <Building2 className="mr-2 text-primary-600 dark:text-primary-500" size={20} />
            <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-100">
              Departments
            </h3>
          </div>

          <button
            onClick={(e) => {
              e.stopPropagation();
              setAddDepartmentModalOpen(true);
            }}
            className="inline-flex items-center px-3 py-1.5 bg-green-600 text-white text-sm font-medium rounded-md shadow-sm hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-colors duration-200"
          >
            <Plus className="mr-1.5" size={14} />
            Add Department
          </button>
        </div>

        <div className="mb-6 max-h-[400px] overflow-y-auto pr-2 departments-scrollbar">
          {status === "loading" ? (
            <LoadingSpinner notScreenSize={true} />
          ) : <div>
            {departments && departments?.length > 0 ? (
              <ul className="divide-y divide-gray-200 dark:divide-gray-700">
                {departments?.map((department: any) => (
                  <li
                    key={department._id}
                    className="py-4 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-700 rounded-md px-3 transition-colors duration-150"
                  >
                    <div className="flex-grow max-w-[60%] pr-4">
                      <span className="block font-medium text-gray-900 dark:text-gray-100 truncate">
                        {department.name}
                      </span>
                    </div>

                    <div className="flex items-center justify-end gap-4">
                      <div className="flex items-center shrink-0 -space-x-3">
                        {department?.membersIds
                          ?.slice(0, 3)
                          ?.map((assignee: any, index: number) =>
                            assignee.avatar ? (
                              <div
                                key={index}
                                className="relative rounded-full border-2 border-white dark:border-gray-800 flex justify-center items-center overflow-hidden"
                              >
                                <img
                                  src={assignee?.avatar}
                                  onError={(
                                    e: React.SyntheticEvent<HTMLImageElement>
                                  ) =>
                                  ((e.target as HTMLImageElement).src =
                                    "https://www.gravatar.com/avatar/?d=mp")
                                  }
                                  alt={"user-avatar"}
                                  className="h-8 w-8 object-cover rounded-full"
                                />
                              </div>
                            ) : (
                              <div key={index}>
                                <UserAvatar
                                  userName={{
                                    name: {
                                      first: assignee?.name?.first,
                                      last: assignee?.name?.last,
                                    },
                                  }}
                                  textSize="text-xs"
                                  bgColor={BgColrs[index % BgColrs.length]}
                                  width="w-8"
                                  height="h-8"
                                /></div>
                            )
                          )}
                        {department?.membersIds?.length > 3 && (
                          <span className="inline-flex items-center justify-center h-[25px] w-[25px] rounded-full bg-gray-200 dark:bg-gray-700 text-xs font-medium text-gray-800 dark:text-gray-200 ml-1">
                            +{department?.membersIds?.length - 3}
                          </span>
                        )}
                      </div>

                      <DepartmentActions
                        department={department as unknown as Department}
                        onEdit={(dept) => {
                          setSelectedDepartment(dept);
                          setEditDepartmentModalOpen(true);
                        }}
                        onDelete={(dept) => {
                          setSelectedDepartment(dept);
                          setDeleteDepartmentModalOpen(true);
                        }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              // <div className="text-center py-8 text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-700 rounded-md">
              //   <Building2 className="h-12 w-12 mx-auto mb-2 text-gray-400 dark:text-gray-500" />
              //   <p>No available departments yet</p>
              //   <p className="text-sm mt-1">Click "Add Department" to create one</p>
              // </div>
              <NoDataMsg />
            )}
          </div>}

        </div>
      </div>

      <AddDepartmentModal
        modalOpen={addDepartmentModalOpen}
        status={status}
        setModalOpen={setAddDepartmentModalOpen}
        onSubmit={handleAddDepartment}
      />

      <EditDepartmentModal
        modalOpen={editDepartmentModalOpen}
        status={status}
        setModalOpen={setEditDepartmentModalOpen}
        department={selectedDepartment}
        onSubmit={handleEditDepartment}
      />

      <DeleteDepartmentModal
        modalOpen={deleteDepartmentModalOpen}
        status={status}
        setModalOpen={setDeleteDepartmentModalOpen}
        department={selectedDepartment}
        onConfirm={handleDeleteDepartment}
      />
    </div>
  );
};

export default CompanyDepartments;
