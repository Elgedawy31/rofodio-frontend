import { useState, useMemo, useEffect } from "react";
import { Trash2, ChevronLeft, ChevronRight, Lock } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import Cookies from "js-cookie";

import Checkbox from "../CheckBox";
import DeleteConfirmation from "../DeleteConfirmation";
import UserSearch from "../UserSearch";
import ChangePassword from "../ChangePassword";
import EmailLoading from "../EmailLoading";
import ErrorMessage from "../ErrorMessage";
import { getWorkspaceById } from "@rofodio/store/workspace-slice";
import { AppDispatch } from "../../../store/Store";
import {
  deleteEmailAccount,
  listWorkspaceEmails,
  resetUserPassword,
} from "@rofodio/store/email-slice";
import { Filters, ListWorkspaceEmailsResponse } from "@rofodio/types/emails";
import showToast from "@rofodio/utils/show-toast";

function EmailUsers() {
  const [selectedUsers, setSelectedUsers] = useState<Set<number>>(new Set());
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState<boolean>(false);
  const [isChangePasswordModalOpen, setIsChangePasswordModalOpen] =
    useState<boolean>(false);
  const [selectedUser, setSelectedUser] =
    useState<ListWorkspaceEmailsResponse | null>(null);
  const [filters, setFilters] = useState<Filters>({
    searchTerm: "",
    status: "all",
  });
  const [currentDomains, setCurrentDomains] = useState<string[]>([]);
  const [selectedDomain, setSelectedDomain] = useState<string>("");

  const usersPerPage = 10;
  const dispatch = useDispatch<AppDispatch>();
  const currentWorkspace = useSelector((state: any) => {
    return state.workspace?.currentWorkspace;
  })
  const { user } = useSelector((state: any) => state.auth);
  const { workspaceEmails, loading, error } = useSelector(
    (state: any) => state.email
  );

  useEffect(() => {
    if (user?.workspace) {
      dispatch(getWorkspaceById(user.workspace));
    }
  }, [dispatch, user]);

  useEffect(() => {
    if (currentWorkspace?.domains) {
      setCurrentDomains(currentWorkspace.domains);
      setSelectedDomain(currentWorkspace.domains[0] || "");
    }
  }, [currentWorkspace]);

  useEffect(() => {
    if (selectedDomain) {
      const token = Cookies.get("token") || "";

      dispatch(
        listWorkspaceEmails({
          domain: selectedDomain,
          token: token || "",
          workspace: user?.workspace || "",
        })
      ).unwrap();
    }
  }, [selectedDomain]);

  // Filter users based on search term and status
  const filteredUsers = useMemo(() => {
    return workspaceEmails.filter((user: any) => {
      const matchesSearch =
        filters.searchTerm === "" ||
        user.email.toLowerCase().includes(filters.searchTerm.toLowerCase());

      const matchesStatus = filters.status === "all";

      return matchesSearch && matchesStatus;
    });
  }, [workspaceEmails, filters]);

  const totalUsers = filteredUsers.length;
  const totalPages = Math.ceil(totalUsers / usersPerPage);

  // Get current users
  const indexOfLastUser = currentPage * usersPerPage;
  const indexOfFirstUser = indexOfLastUser - usersPerPage;
  const currentUsers = filteredUsers.slice(indexOfFirstUser, indexOfLastUser);

  const handleOpenChangePasswordModal = (user: ListWorkspaceEmailsResponse) => {
    setSelectedUser(user);
    setIsChangePasswordModalOpen(true);
  };

  const handleCloseChangePasswordModal = () => {
    setSelectedUser(null);
    setIsChangePasswordModalOpen(false);
  };

  const handleResetPassword = async (password: string) => {
    try {
      await dispatch(
        resetUserPassword({
          domain: selectedDomain,
          email: selectedUser?.email || "",
          password,
        })
      ).unwrap();
      handleCloseChangePasswordModal();
    } catch (error) {
      showToast("Failed to reset password", "error");
    }
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      const allUserIds = currentUsers.map((user: any) => user.id);
      setSelectedUsers(new Set(allUserIds));
    } else {
      setSelectedUsers(new Set());
    }
  };

  const handleUserSelect = (userId: number, checked: boolean) => {
    const newSelected = new Set(selectedUsers);
    if (checked) {
      newSelected.add(userId);
    } else {
      newSelected.delete(userId);
    }
    setSelectedUsers(newSelected);
  };

  const handleDelete = async () => {
    const token = Cookies.get("token");
    const workspace = user?.workspace || "";

    try {
      // Iterate over the selected users and delete each one
      for (const userId of selectedUsers) {
        const userToDelete = workspaceEmails.find(
          (user: any) => user.id === userId
        );
        if (userToDelete) {
          await dispatch(
            deleteEmailAccount({
              email: userToDelete.email,
              domain: selectedDomain,
              token: token || "",
              workspace,
            })
          ).unwrap();
        }
      }
      // Close the modal and clear the selection
      setSelectedUsers(new Set());

      dispatch(
        listWorkspaceEmails({
          domain: selectedDomain,
          token: token || "",
          workspace,
        })
      );
    } catch (error) {
      showToast("Failed to delete email accounts", "error");
    } finally {
      setIsDeleteModalOpen(false);
    }
  };

  const handlePrevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
      setSelectedUsers(new Set());
    }
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
      setSelectedUsers(new Set());
    }
  };

  if (loading) {
    return <EmailLoading />;
  }

  if (error) {
    return <ErrorMessage message={error || "Failed to load email accounts"} />;
  }

  return (
    <div
      className="flex flex-col p-6 bg-white rounded-3xl dark:bg-gray-800 "
      style={{ height: "calc(100vh - 250px)" }}
    >
      <div className="flex items-center p-6 space-x-8">
        <UserSearch onSearch={setFilters} />
        <label htmlFor="" className="mb-6">
          Chose a Domain:
        </label>
        <select
          value={selectedDomain}
          onChange={(e) => setSelectedDomain(e.target.value)}
          className="border p-2 pr-8 rounded-md dark:bg-gray-700 h-fit mb-6"
        >
          {currentDomains.map((domain) => (
            <option className='dark:bg-gray-800' key={domain} value={domain}>
              {domain}
            </option>
          ))}
        </select>
      </div>
      <div className="flex-1 lg:w-full overflow-x-auto custom-scrollbar">
        <table className="min-w-full relative">
          <thead className="sticky top-0">
            <tr className="bg-gray-100 rounded-lg dark:bg-gray-700">
              <th className="px-6 py-3 text-left text-xs font-medium  uppercase tracking-wider"></th>
              <th className="px-6 py-3 text-left text-xs font-medium  uppercase tracking-wider">
                Email
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium  uppercase tracking-wider">
                Usage
              </th>
              <th className="px-6 py-3 text-center text-xs font-medium  uppercase tracking-wider ">
                Number of Emails
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium  uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-gray-600 ">
            {currentUsers.map((user: any) => (
              <tr
                key={user.id}
                className="hover:bg-secondPrimaryColor transition-colors"
              >
                <td className="px-6 py-4 whitespace-nowrap">
                  <Checkbox
                    checked={selectedUsers.has(user.id)}
                    onChange={(checked) => handleUserSelect(user.id, checked)}
                  />
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm ">
                  {user.email}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm ">
                  {user.DiskUsage}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-center">
                  {user.numberofEmails}
                </td>

                <td className="px-6 py-4 whitespace-nowrap text-sm ">
                  <div className="flex items-center space-x-3 justify-end">
                    <button
                      type="button"
                      onClick={() => handleOpenChangePasswordModal(user)}
                      className="hover:bg-secondPrimaryColor p-2 rounded-full transition-colors"
                    >
                      <Lock className="h-5 w-5 " />
                    </button>
                    <button
                      onClick={() => {
                        setSelectedUsers(new Set([user.id]));
                        setIsDeleteModalOpen(true);
                      }}
                      className="hover:bg-secondPrimaryColor p-2 rounded-full transition-colors"
                    >
                      <Trash2 className="h-5 w-5 " />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {/* Footer */}
      <div className="px-4 py-3 border-t border-gray-300 dark:border-gray-600 flex items-center justify-between dark:bg-gray-800 ">
        <div className="flex items-center space-x-4">
          <Checkbox
            checked={
              selectedUsers.size > 0 &&
              selectedUsers.size === currentUsers.length
            }
            onChange={handleSelectAll}
          />
          {selectedUsers.size > 0 && (
            <button
              className="hover:bg-secondPrimaryColor p-2 rounded-full transition-colors"
              onClick={() => setIsDeleteModalOpen(true)}
            >
              <Trash2 className="h-5 w-5 " />
            </button>
          )}
        </div>
        <div className="flex items-center">
          <div className="text-sm  mr-4">
            <span>
              {indexOfFirstUser + 1}-{Math.min(indexOfLastUser, totalUsers)} of{" "}
              {totalUsers}
            </span>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={handlePrevPage}
              disabled={currentPage === 1}
              className={`p-1 rounded-full ${currentPage === 1
                  ? "text-placeholderText"
                  : "hover:bg-secondPrimaryColor transition-colors"
                }`}
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              onClick={handleNextPage}
              disabled={currentPage === totalPages}
              className={`p-1 rounded-full ${currentPage === totalPages
                  ? "text-placeholderText"
                  : "hover:bg-secondPrimaryColor transition-colors"
                }`}
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
      {/* Change Password Modal */}
      {isChangePasswordModalOpen && (
        <ChangePassword
          isOpen={isChangePasswordModalOpen}
          onClose={handleCloseChangePasswordModal}
          onSubmit={handleResetPassword}
          user={selectedUser}
        />
      )}
      {/* Delete Confirmation Modal */}
      <DeleteConfirmation
        title="Delete Users"
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDelete}
        folderName={`${selectedUsers.size} users`}
      />
    </div>
  );
}

export default EmailUsers;
