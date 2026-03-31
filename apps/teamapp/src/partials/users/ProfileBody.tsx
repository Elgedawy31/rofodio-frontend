import React, { useEffect, useState, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate } from "react-router-dom";
import {
  deleteUser,
  getAllUsers,
  editOtherUser,
} from "@rofodio/store/auth-slice";
import DeleteUserModal from "./DeleteUserModal";
import {
  Settings,
  Captions,
  User as UserIcon,
  Mail,
  Calendar,
  Bandage,
} from "lucide-react";
import { Card, Button } from "@heroui/react";
import axios from "axios";
import PhoneNumberForm from "./PhoneNumberForm";
import TasksStatusCard from "@rofodio/ui/tasks-status-card";
import { getAuthHeaders, updateUserProfile } from "@rofodio/utils/utils";
import ResetUserPassword from "../profile/ResetUserPassword";
import AddEmailModal from "../profile/AddEmailModal";
import { Position, Role, User } from "@rofodio/types/auth";
import { AppDispatch, RootState } from "@/store/Store";
import showToast from "@rofodio/utils/show-toast";
import { getAllDepartments } from "@rofodio/store/department-kanban-slice";
import {
  UserProfileFormData,
  transformUserToFormData,
  transformFormDataToUser,
  createUserProfileResolver,
} from "../../utils/formUtils";
import TasksStatusModal from "./TasksStatusModal";
import TicketsSection from "@/components/TicketSection";
import useTickets from "@/hooks/useTickets";


interface ProfileBodyProps {
  profileSidebarOpen: boolean;
  setProfileSidebarOpen: React.Dispatch<React.SetStateAction<boolean>>;
  currentDisplayedUser: User | null;
  status?: string;
  isEditing: boolean;
  setIsEditing: React.Dispatch<React.SetStateAction<boolean>>;
  displayUserHandler: (user: User) => void;
  ticketsData?: any;
  ticketsLoading?: boolean;
  ticketsError?: Error | null;
}
interface Task {
  _id: string;
  status: string;
  deadline?: string;
  title: string;
  description?: string;
}

interface Stats {
  projects: {
    total: number;
    byType: {
      type: 'commercial' | 'residential' | 'industrial' | 'institutional' | 'infrastructure';
      count: number;
      currentMonth: number;
    }[];
  };
  tasks: {
    total: number;
    byStatus: {
      status: 'pending' | 'inProgress' | 'onHold' | 'completed' | 'cancelled';
      count: number;
      currentMonth: number;
    }[];
  };
  userRole: string;
  workspaceId: string;
  timePeriod: string;
}


const StatsInitial: Stats = {
  projects: {
    total: 0,
    byType: [
      { type: 'commercial', count: 0, currentMonth: 0 },
      { type: 'residential', count: 0, currentMonth: 0 },
      { type: 'industrial', count: 0, currentMonth: 0 },
      { type: 'institutional', count: 0, currentMonth: 0 },
      { type: 'infrastructure', count: 0, currentMonth: 0 },
    ],
  },
  tasks: {
    total: 0,
    byStatus: [
      { status: 'pending', count: 0, currentMonth: 0 },
      { status: 'inProgress', count: 0, currentMonth: 0 },
      { status: 'onHold', count: 0, currentMonth: 0 },
      { status: 'completed', count: 0, currentMonth: 0 },
      { status: 'cancelled', count: 0, currentMonth: 0 },
    ],
  },
  userRole: '',
  workspaceId: '',
  timePeriod: 'all',
}

function ProfileBody({
  profileSidebarOpen,
  setProfileSidebarOpen,
  currentDisplayedUser,
  isEditing,
  setIsEditing,
  displayUserHandler,
  
}: ProfileBodyProps) {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const { users, user: signedUser, status: statusS } = useSelector((state: RootState) => state.auth);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [status, setStatus] = useState('Pending')

  const { departments } = useSelector((state: RootState) => state.departmentKanban);
  const menuRef = useRef<HTMLDivElement>(null);

  const emails = (() => {
    if (!currentDisplayedUser?.email) return [];

    const allEmails = [
      { email: currentDisplayedUser.email, _id: currentDisplayedUser._id },
      ...(currentDisplayedUser?.emails || [])
    ];

    // Remove duplicates based on email property
    const uniqueEmails = allEmails.filter((item, index, self) =>
      index === self.findIndex(e => e.email === item.email)
    );

    return uniqueEmails;
  })();

  // Form management with React Hook Form
  const {
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isDirty },
    watch,
  } = useForm<UserProfileFormData>({
    resolver: createUserProfileResolver(),
    defaultValues: transformUserToFormData(currentDisplayedUser, departments),
  });

  // Password form state (separate from main form)
  const [password, setPassword] = useState<string>("");
  const [password2, setPassword2] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isDeleteLoading, setIsDeleteLoading] = useState<boolean>(false);
  const [isAddEmailOpen, setIsAddEmailOpen] = useState<boolean>(false);
  const [roles, setRoles] = useState<Role[]>([]);
  const [positions, setPositions] = useState<Position[]>([]);
  const [fetchingPositions, setFetchingPositions] = useState<boolean>(false);
  const {  user  } = useSelector((state: RootState) => state.auth);
  const { data: ticketsData, isLoading:ticketsLoading, error:ticketsError } = useTickets({ page: 1, limit: 10, workspaceId: user?.workspace });

  // Watch job titles for dynamic updates
  const watchedJobTitles = watch("jobTitle") || [];

  const [stats, setStats] = useState<Stats>(StatsInitial);

  const fetchStats = async () => {
    try {
      const response = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/crm/stats`, getAuthHeaders());
      if (response.data) {
        setStats(response.data);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
      showToast(`Failed to fetch stats: ${error}`, 'error');
    }
  };

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchRoles = async () => {
    try {
      const response = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}/auth/roles?perms=0`,
        getAuthHeaders()
      );
      if (response.data) {
        setRoles(response.data);
      }
    } catch (error) {
      console.error('Error fetching roles:', error);
      showToast('Failed to fetch roles', 'error');
    }
  };

  const fetchPositions = async () => {
    try {
      setFetchingPositions(true);
      const response = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}/positions`,
        getAuthHeaders()
      );
      if (response.data) {
        setPositions(response.data);
      }
    } catch (error) {
      console.error('Error fetching positions:', error);
      showToast('Failed to fetch positions', 'error');
    } finally {
      setFetchingPositions(false);
    }
  };

  const handleRemoveJobTitle = (index: number): void => {
    const currentJobTitles = watchedJobTitles;
    const newJobTitles = currentJobTitles.filter((_, i) => i !== index);
    setValue('jobTitle', newJobTitles, { shouldDirty: true, shouldValidate: true });
  };

  const handleAddJobTitle = (selectedPosition: string): void => {
    if (selectedPosition && !watchedJobTitles.includes(selectedPosition)) {
      const newJobTitles = [...watchedJobTitles, selectedPosition];
      setValue('jobTitle', newJobTitles, { shouldDirty: true, shouldValidate: true });
    }
  };

  const handleDelete = async (): Promise<void> => {
    try {
      setIsDeleteLoading(true);
      if (currentDisplayedUser?.id) {
        const resultAction = await dispatch(deleteUser(currentDisplayedUser.id));
        if ("meta" in resultAction && resultAction.meta.requestStatus !== "rejected") {
          setIsOpen(false);
          if (users?.length && users[users.length - 2]) {
            displayUserHandler(users[users.length - 2]);
          } else if (users?.length) {
            displayUserHandler(users[0]);
          }
          showToast("User deleted successfully", "success");
        } else {
          showToast(resultAction?.payload?.error || 'Error on delete user', "error");
        }
      }
    } catch (error) {
      showToast("Failed to delete user. Please try again.", "error");
    } finally {
      setIsDeleteLoading(false);
    }
  };

  const handleEdit = (): void => {
    setIsEditing(true);
    reset(transformUserToFormData(currentDisplayedUser, departments));
  };

  const handleCancel = (): void => {
    setIsEditing(false);
    setIsSettingsOpen(false);
    reset(transformUserToFormData(currentDisplayedUser, departments));
  };

  const onSubmit = async (formData: UserProfileFormData): Promise<void> => {
    try {
      if (!currentDisplayedUser) return;
      const changes = transformFormDataToUser(formData, currentDisplayedUser);
      if (Object.keys(changes).length === 0) {
        showToast("No changes to save", "info");
        setIsEditing(false);
        setIsSettingsOpen(false);
        return;
      }
      await updateUserProfile(changes, currentDisplayedUser.id || "");
      showToast("Profile updated successfully", "success");
      const updatedUser = { ...currentDisplayedUser };
      Object.keys(changes).forEach(key => {
        if (key === 'phone' && changes.phone && currentDisplayedUser.phone) {
          updatedUser.phone = {
            ...currentDisplayedUser.phone,
            ...changes.phone
          };
        } else {
          (updatedUser as any)[key] = changes[key];
        }
      });
      setIsEditing(false);
      setIsSettingsOpen(false);
      dispatch(getAllUsers());
      displayUserHandler(updatedUser as User);
    } catch (error) {
      showToast("Failed to update profile. Please try again.", "error");
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    if (password !== password2) {
      showToast("Passwords must match.", "error");
      return;
    }
    if (password.length < 8) {
      showToast("Password must be at least 8 characters long and include at least one uppercase letter, one lowercase letter, one number, and one special character", "error");
      return;
    }
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/;
    if (!passwordRegex.test(password)) {
      showToast("Password must be at least 8 characters long and include at least one uppercase letter, one lowercase letter, one number, and one special character", "error");
      return;
    }
    setIsLoading(true);
    try {
      if (!currentDisplayedUser) return;
      const { department, ...otherData } = currentDisplayedUser
      const userToUpdate = {
        ...otherData,
        password,
      };
      const resultAction = await dispatch(editOtherUser(userToUpdate));
      if (editOtherUser.fulfilled.match(resultAction)) {
        setIsEditing(false);
        showToast("Password updated successfully", "success");
        setPassword("");
        setPassword2("");
      } else {
        showToast("Failed to update password. Please try again.", "error");
      }
    } catch (error) {
      showToast("Failed to update password. Please try again.", "error");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (currentDisplayedUser) {
      reset(transformUserToFormData(currentDisplayedUser, departments));
    }
    setPassword("");
    setPassword2("");
    setIsLoading(false);
  }, [currentDisplayedUser, reset, departments]);

  useEffect(() => {
    fetchRoles();
    fetchPositions();
    dispatch(getAllDepartments());
  }, [dispatch]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent): void => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsSettingsOpen(false);
      }
    };
    if (isSettingsOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isSettingsOpen]);

  const handleCardClick = (e: React.MouseEvent<HTMLDivElement>, stat: { status: "completed" | "pending" | "inProgress" | "onHold" | "cancelled"; count: number; currentMonth: number }): void => {
    e.preventDefault();
    e.stopPropagation();
    setStatus(stat.status)
    setIsModalOpen(true);
  };

  const handleViewTicketDetails = (ticketId: string): void => {
    navigate(`ticket/${ticketId}`);
  };

  return (
    <div
      className={`grow flex flex-col md:translate-x-0 transition-transform duration-300 ease-in-out ${profileSidebarOpen ? "translate-x-1/3" : "translate-x-0"
        }`}
    >
      {/* Profile background */}
      <div className="relative h-12">
        {/* Close button */}
        <button
          className="md:hidden absolute top-4 left-4 sm:left-6 dark:text-white text-black opacity-80 hover:opacity-100"
          onClick={() => setProfileSidebarOpen(!profileSidebarOpen)}
          aria-controls="profile-sidebar"
          aria-expanded={profileSidebarOpen}
        >
          <span className="sr-only">Close sidebar</span>
          <svg
            className="w-6 h-6 fill-current"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path d="M10.7 18.7l1.4-1.4L7.8 13H20v-2H7.8l4.3-4.3-1.4-1.4L4 12z" />
          </svg>
        </button>
      </div>

      {/* Content */}
      <div className="relative px-3">
        {currentDisplayedUser?.email && (
          <>
            {/* Statistics cards */}
            <div className="col-span-2 grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-2 w-[95%] mx-auto mb-4">
              {stats?.tasks?.byStatus.map((stat, index) => {
                return (
                  <TasksStatusCard
                    key={index}
                    status={stat.status}
                    currentMonthTasksCount={stat.currentMonth}
                    handleCardClick={(e) => handleCardClick(e, stat)}
                    isProfileCard={true}
                  />
                )
              })}
            </div>

            {/* User Details Form */}
            <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg p-6 w-[95%] mx-auto">
              <div className="flex items-center justify-between w-full mb-6">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                  User Details
                </h2>
                <div className="flex justify-end">
                  {!isEditing ? (
                    <div className="relative" ref={menuRef}>
                      <Settings
                        className="cursor-pointer"
                        onClick={() => setIsSettingsOpen((prev) => !prev)}
                      />
                      {isSettingsOpen && (
                        <div className="absolute top-[125%] right-0 text-start min-w-44 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700/60 py-1.5 rounded-xl shadow-lg overflow-hidden">
                          <button
                            className="text-sm dark:hover:bg-gray-600 hover:bg-gray-200 py-2 px-4 dark:text-gray-100 text-black text-start w-full rounded-none"
                            onClick={handleEdit}
                          >
                            Edit User
                          </button>
                          <button
                            className="text-sm dark:hover:bg-gray-600 hover:bg-gray-200 text-start w-full text-red-500 font-bold py-2 px-4 focus:outline-none focus:shadow-outline transition duration-150 ease-in-out rounded-none"
                            aria-controls="delete-user-modal"
                            onClick={(e) => {
                              e.stopPropagation();
                              setIsOpen(true);
                            }}
                          >
                            Delete User
                          </button>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="flex gap-3">
                      <button
                        className="btn bg-green-600 text-white hover:bg-green-700"
                        onClick={handleSubmit(onSubmit)}
                        disabled={statusS === "loading" || !isDirty}
                      >
                        {statusS === "loading" ? "Saving..." : "Save"}
                      </button>
                      <button
                        className="btn bg-gray-900 text-gray-100 hover:bg-gray-800 dark:bg-gray-100 dark:text-gray-800 dark:hover:bg-white"
                        onClick={handleCancel}
                        disabled={statusS === "loading"}
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                {/* Name Field */}
                <div className="flex items-center">
                  <UserIcon className="w-6 h-6 text-gray-600 dark:text-gray-400 mr-3" />
                  <div className="w-full">
                    <div className="flex items-center">
                      <span className="block text-sm font-semibold text-gray-600 dark:text-gray-400">
                        Name
                      </span>
                      {currentDisplayedUser?.isWorkspaceAdmin && (
                        <span className="ml-12 inline-flex items-center px-1 py-0.5 rounded-full text-[0.65rem] font-bold bg-primary-100 text-primary-800 dark:bg-primary-800 dark:text-primary-100 border border-primary-300 dark:border-primary-600">
                          Workspace Admin
                        </span>
                      )}
                    </div>
                    {isEditing ? (
                      <div className="flex gap-2">
                        <Controller
                          name="name.first"
                          control={control}
                          render={({ field }) => (
                            <input
                              {...field}
                              type="text"
                              className="mt-1 p-2 border rounded-md w-full bg-transparent"
                              placeholder="First Name"
                            />
                          )}
                        />
                        <Controller
                          name="name.last"
                          control={control}
                          render={({ field }) => (
                            <input
                              {...field}
                              type="text"
                              className="mt-1 p-2 border rounded-md w-full bg-transparent"
                              placeholder="Last Name"
                            />
                          )}
                        />
                      </div>
                    ) : (
                      <span className="block text-lg font-medium text-gray-900 dark:text-white">
                        {currentDisplayedUser?.name.first} {currentDisplayedUser?.name.last}
                      </span>
                    )}
                    {errors.name?.first && (
                      <p className="text-red-500 text-xs mt-1">{errors.name.first.message}</p>
                    )}
                    {errors.name?.last && (
                      <p className="text-red-500 text-xs mt-1">{errors.name.last.message}</p>
                    )}
                  </div>
                </div>

                {/* Email Field */}
                <div className="flex items-start">
                  <Mail className="w-6 h-6 text-gray-600 dark:text-gray-400 mr-3 shrink-0" />
                  <div className="w-full">
                    <span className="block text-sm font-semibold text-gray-600 dark:text-gray-400">
                      Email
                    </span>
                    <div className="space-y-2 mt-2">
                      {emails.map((item) => (
                        <div
                          key={item?._id}
                          className="break-words w-full px-3 py-2 text-md font-medium text-gray-900 dark:text-white bg-gray-50 dark:bg-gray-700/50 rounded-lg"
                        >
                          {item.email}
                        </div>
                      ))}
                    </div>
                    <button
                      type="button"
                      className="mt-2 text-sm text-primary-500 hover:text-primary-600"
                      onClick={() => setIsAddEmailOpen(true)}
                    >
                      + Add Additional Email
                    </button>
                  </div>
                </div>

                {/* Phone Number Field */}
                <PhoneNumberForm
                  control={control}
                  isEditing={isEditing}
                  currentUser={currentDisplayedUser}
                  errors={errors}
                />

                {/* Job Title Field */}
                <div className="flex items-center">
                  <Captions className="w-6 h-6 text-gray-600 dark:text-gray-400 mr-3" />
                  <div className="w-full">
                    <span className="block text-sm font-semibold text-gray-600 dark:text-gray-400">
                      Job Title
                    </span>
                    {isEditing ? (
                      <div>
                        <div className="flex gap-2">
                          <select
                            className="form-select w-full px-3 py-2 text-sm font-medium bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                            onChange={(e) => handleAddJobTitle(e.target.value)}
                            disabled={fetchingPositions}
                            value=""
                          >
                            <option value="">Select job title</option>
                            {positions?.length > 0 &&
                              positions.map((position) => (
                                <option key={position._id} value={position.name}>
                                  {position.name}
                                </option>
                              ))}
                          </select>
                        </div>
                        {fetchingPositions && (
                          <div className="inline-flex ml-3 items-center justify-center">
                            <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-primary-500"></div>
                          </div>
                        )}
                        <div className="mt-2 flex flex-wrap gap-2">
                          {watchedJobTitles.map((title, index) => (
                            <div
                              key={index}
                              className="bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded-full flex items-center gap-2"
                            >
                              <span className="text-gray-800 dark:text-gray-200">{title}</span>
                              <button
                                type="button"
                                onClick={() => handleRemoveJobTitle(index)}
                                className="text-red-500 hover:text-red-600"
                              >
                                x
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-wrap gap-2 mt-1">
                        {currentDisplayedUser?.jobTitle?.length ? (
                          currentDisplayedUser?.jobTitle?.map((title, index) => (
                            <span
                              key={index}
                              className="bg-gray-100 dark:bg-gray-700 px-3 py-1 rounded-full text-gray-800 dark:text-gray-200"
                            >
                              {title}
                            </span>
                          ))
                        ) : (
                          <span className="text-gray-800 dark:text-gray-500">none</span>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Department Field */}
                <div className="flex items-center">
                  <Bandage className="w-6 h-6 text-gray-600 dark:text-gray-400 mr-3" />
                  <div className="w-full">
                    <span className="block text-sm font-semibold text-gray-600 dark:text-gray-400">
                      Department
                    </span>
                    {isEditing ? (
                      <Controller
                        name="department"
                        control={control}
                        render={({ field }) => {
                          const currentDeptId = departments.find(
                            (d) => d.name === currentDisplayedUser?.department || d._id === currentDisplayedUser?.department
                          )?._id || '';
                          return (
                            <select
                              {...field}
                              value={field.value || currentDeptId}
                              className="form-select w-full px-2 py-1 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                            >
                              <option className="dark:bg-gray-800" value="">
                                Select department
                              </option>
                              {departments?.map((department) => (
                                <option
                                  className="dark:bg-gray-800"
                                  value={department._id}
                                  key={department._id}
                                >
                                  {department.name}
                                </option>
                              ))}
                            </select>
                          );
                        }}
                      />
                    ) : (
                      <div className="flex flex-wrap gap-2 mt-1 dark:text-white text-gray-900">
                        {departments.find(
                          (d) =>
                            d.name === currentDisplayedUser?.department ||
                            d._id === currentDisplayedUser?.department
                        )?.name || "none"}
                      </div>
                    )}
                  </div>
                </div>

                {/* Role Field */}
                {!currentDisplayedUser?.isWorkspaceAdmin ? <div className="flex items-center">
                  <Bandage className="w-6 h-6 text-gray-600 dark:text-gray-400 mr-3" />
                  <div className="w-full">
                    <span className="block text-sm font-semibold text-gray-600 dark:text-gray-400">
                      Role
                    </span>
                    {isEditing && signedUser?.isWorkspaceAdmin ? (
                      <Controller
                        name="role"
                        control={control}
                        render={({ field }) => (
                          <select
                            {...field}
                            className="form-select w-full px-2 py-1 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                          >
                            <option className="dark:bg-gray-800" value="">
                              Select role
                            </option>
                            {roles?.map((role) => (
                              <option className="dark:bg-gray-800" value={role._id} key={role._id}>
                                {role?.name}
                              </option>
                            ))}
                          </select>
                        )}
                      />
                    ) : (
                      <span className="block text-lg font-medium text-gray-900 dark:text-white">
                        {roles.find((r) => r._id === currentDisplayedUser.role)?.name || "None"}
                      </span>
                    )}
                  </div>
                </div> : null}

                {/* Join Date Field */}
                <div className="flex items-center">
                  <Calendar className="w-6 h-6 text-gray-600 dark:text-gray-400 mr-3" />
                  <div>
                    <span className="block text-sm font-semibold text-gray-600 dark:text-gray-400">
                      Join Date
                    </span>
                    <span className="block text-lg font-medium text-gray-900 dark:text-white">
                      {currentDisplayedUser?.createdAt
                        ? new Date(currentDisplayedUser.createdAt).toLocaleDateString()
                        : ""}
                    </span>
                  </div>
                </div>
              </form>
            </div>

            {/* Tickets Section */}
            <TicketsSection
              ticketsData={ticketsData}
              ticketsLoading={ticketsLoading}
              ticketsError={ticketsError}
              handleViewTicketDetails={handleViewTicketDetails}
              navigate={navigate}
            />

            <ResetUserPassword
              handlePasswordSubmit={handlePasswordSubmit}
              password={password}
              password2={password2}
              setPassword={setPassword}
              setPassword2={setPassword2}
              isLoading={isLoading}
            />
          </>
        )}
      </div>

      {!currentDisplayedUser && (
        <div className="px-6 mt-4">No displayed user...</div>
      )}

      <DeleteUserModal
        isOpen={isOpen}
        setIsOpen={setIsOpen}
        currentDisplayedUser={currentDisplayedUser}
        handleDelete={handleDelete}
        isDeleteLoading={isDeleteLoading}
      />

      <AddEmailModal
        modalOpen={isAddEmailOpen}
        setModalOpen={setIsAddEmailOpen}
        userId={currentDisplayedUser?.id}
        onClose={() => setIsAddEmailOpen(false)}
      />
      <TasksStatusModal
        modalOpen={isModalOpen}
        setModalOpen={setIsModalOpen}
        tasks={[]}
        status={status}
      />
    </div>
  );
}

export default ProfileBody;