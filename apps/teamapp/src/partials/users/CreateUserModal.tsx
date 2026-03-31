import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import ModalBasic from "@rofodio/ui/modal-basic";
import { createUser } from "@rofodio/store/auth-slice";
import axios from "axios";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { AppDispatch, RootState } from "@/store/Store";
import showToast from "@rofodio/utils/show-toast";
import { getAuthHeaders } from "@rofodio/utils/utils";
import { Position, Role, User } from "@rofodio/types/auth";


// Define the form data type to ensure consistency
type FormData = {
  name: { first: string; second?: string; last: string };
  email: string;
  password: string;
  isWorkspaceAdmin: boolean;
  role?: string;
  jobTitle?: string[];
  workspace_id?: string;
  department: string;
  forwardingNumber?: string;
  personalNumber: string;
};

interface CreateUserModalProps {
  currentDisplayedUser?: User | null
  showCreateUserModal: boolean;
  setShowCreateUserModal: (show: boolean) => void;
}

export default function CreateUserModal({ currentDisplayedUser, showCreateUserModal, setShowCreateUserModal }: CreateUserModalProps) {
  const dispatch = useDispatch<AppDispatch>();
  const { user } = useSelector((state: RootState) => state.auth);

  const [loading, setIsloading] = useState<boolean>(false);
  const [roles, setRoles] = useState<Role[]>([]);
  const [positions, setPositions] = useState<Position[]>([]);
  const [fetchingRoles, setFetchingRoles] = useState<boolean>(false);
  const [fetchingPositions, setFetchingPositions] = useState<boolean>(false);

  const [jobTitles, setJobTitles] = useState<string[]>([]);
  const { departments } = useSelector(
    (state: RootState) => state.departmentKanban
  );


  const fetchRoles = async () => {
    try {
      setFetchingRoles(true);
      const response = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/auth/roles?perms=0`, getAuthHeaders());
      if (response.data) {
        setRoles(response.data);
      }
    } catch (error) {
      console.error('Error fetching roles:', error);
      showToast(`Failed to fetch roles: ${error}`, 'error');
    } finally {
      setFetchingRoles(false);
    }
  };


  const fetchPositions = async () => {
    try {
      setFetchingPositions(true);
      const response = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/positions`, getAuthHeaders());
      if (response.data) {
        setPositions(response.data);
      }
    } catch (error) {
      console.error('Error fetching positions:', error);
      showToast(`Failed to fetch positions: ${error}`, 'error');
    } finally {
      setFetchingPositions(false);
    }
  };

  // Fetch roles and positions when modal opens
  useEffect(() => {
    if (showCreateUserModal) {
      fetchRoles();
      fetchPositions();
    }
  }, [showCreateUserModal]);


  const schema = yup.object().shape({
    name: yup.object().shape({
      first: yup.string().required("First name is required"),
      second: yup.string(), // Optional
      last: yup.string().required("Last name is required"),
    }),
    email: yup.string().email("Invalid email").required("Email is required"),
    password: yup
      .string()
      .required("Password is required")
      .min(8, "Password must be at least 8 characters long and include at least one uppercase letter, one lowercase letter, one number, and one special character")
      .matches(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
        "Password must be at least 8 characters long and include at least one uppercase letter, one lowercase letter, one number, and one special character"
      ),
    isWorkspaceAdmin: yup.boolean().required("isWorkspaceAdmin is required"),
    role: yup.string().when('isWorkspaceAdmin', (isAdmin) => {
      return isAdmin ? yup.string().notRequired() : yup.string().required("Role is required");
    }),
    jobTitle: yup.array().min(1, "At least one job title is required"),
    workspace_id: yup.string(),
    department: yup.string().required('Department is required'),
    forwardingNumber: yup.string().optional(),
    personalNumber: yup.string().required('Personal number is required')
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    reset,
    clearErrors,
    watch,
  } = useForm<FormData>({
    resolver: yupResolver(schema),
    defaultValues: {
      name: {
        first: "",
        second: "",
        last: "",
      },
      email: "",
      password: "",
      isWorkspaceAdmin: false,
      role: "",
      jobTitle: [],
      workspace_id: "",
      department: "",
      forwardingNumber: "",
      personalNumber: "",
    },
  });

  const handleRemoveJobTitle = (e: React.FormEvent, index: number) => {
    const newJobTitles = jobTitles.filter((_, i) => i !== index);
    setJobTitles(newJobTitles);
    setValue("jobTitle", newJobTitles); // Update form state
  };


  const onSubmit = async (data: FormData) => {
    try {
      setIsloading(true);

      const departmentId = departments.find(d => d.name == currentDisplayedUser?.department)?._id
      if (data.isWorkspaceAdmin) delete data.role // If user is a workspace admin, role is not required

      const newUserData: any = {
        ...data,
        workspace_id: user?.workspace,
        department: departmentId,
        role: data.role,
        phone: { forwardingNumber: data?.forwardingNumber || '', personal: data.personalNumber }
      }
      delete newUserData.forwardingNumber
      if (!newUserData?.phone?.forwardingNumber) delete newUserData.phone.forwardingNumber

      if (newUserData?.forwardingNumber) delete newUserData.forwardingNumber
      if (newUserData.personalNumber) delete newUserData.personalNumber

      const result = await dispatch(
        createUser(newUserData)
      );
      if (createUser.fulfilled.match(result)) {
        reset({
          name: {
            first: "",
            second: "",
            last: "",
          },
          email: "",
          password: "",
          isWorkspaceAdmin: false,
          role: "",
          jobTitle: [],
          workspace_id: "",
          department: "",
          personalNumber: "",
          forwardingNumber: "",
        });
        setJobTitles([]);
        setShowCreateUserModal(false);
        showToast("User created successfully", "success");
      }
      if (result?.payload?.error) {
        showToast(result.payload.error || "Failed to create user. Please try again.", "error");
      }
    } catch (error) {
      showToast("Failed to create user. Please try again.", "error");
    } finally {
      setIsloading(false);
    }
  };


  return (
    <ModalBasic
      id="create-user-modal"
      modalOpen={showCreateUserModal}
      setModalOpen={setShowCreateUserModal}
      title="Create User"
    >
      <form onSubmit={handleSubmit(onSubmit as any)}>
        <div className="px-5 py-4 space-y-3">
          {/* first name */}
          <div>
            <label
              className="block text-sm font-medium mb-1"
              htmlFor="name.first"
            >
              First Name <span className="text-red-500">*</span>
            </label>
            <input
              id="name.first"
              {...register("name.first")}
              className={`form-input w-full px-2 py-1 ${errors.name?.first ? "border-red-500" : ""
                }`}
              type="text"
            />
            {errors.name?.first && (
              <span className="text-red-500 text-xs mt-1">
                {errors.name.first.message}
              </span>
            )}
          </div>

          {/* second name */}
          <div>
            <label
              className="block text-sm font-medium mb-1"
              htmlFor="name.second"
            >
              Second Name <span className="text-black dark:text-gray-600 text-xs">&#40;optional&#41;</span>
            </label>
            <input
              id="name.second"
              {...register("name.second")}
              className="form-input w-full px-2 py-1"
              type="text"
              placeholder="(optional)"
            />
          </div>

          {/* last name */}
          <div>
            <label
              className="block text-sm font-medium mb-1"
              htmlFor="name.last"
            >
              Last Name <span className="text-red-500">*</span>
            </label>
            <input
              id="name.last"
              {...register("name.last")}
              className={`form-input w-full px-2 py-1 ${errors.name?.last ? "border-red-500" : ""
                }`}
              type="text"
            />
            {errors.name?.last && (
              <span className="text-red-500 text-xs mt-1">
                {errors.name.last.message}
              </span>
            )}
          </div>

          {/*  Forwarding Number  */}
          <div>
            <label
              className="block text-sm font-medium mb-1"
              htmlFor="name.last"
            >
              Forwarding Number <span className="text-black dark:text-gray-600 text-xs">&#40;optional&#41;</span>
            </label>
            <input
              id="forwardingNumber"
              {...register("forwardingNumber")}
              className={`form-input w-full px-2 py-1 ${errors.forwardingNumber ? "border-red-500" : ""
                }`}
              placeholder="+123456789"
              type="text"
            />
            {errors.forwardingNumber && (
              <span className="text-red-500 text-xs mt-1">
                {errors.forwardingNumber.message}
              </span>
            )}
          </div>

          {/*  Personal Number  */}
          <div>
            <label
              className="block text-sm font-medium mb-1"
              htmlFor="name.last"
            >
              Personal Number &#40;SMS Number&#41; <span className="text-red-500">*</span>
            </label>
            <input
              id="personal"
              {...register("personalNumber")}
              className={`form-input w-full px-2 py-1 ${errors.personalNumber ? "border-red-500" : ""
                }`}
              placeholder="+123456789"
              type="text"
            />
            {errors.personalNumber && (
              <span className="text-red-500 text-xs mt-1">
                {errors.personalNumber.message}
              </span>
            )}
          </div>

          {/* email */}
          <div>
            <label
              className="block text-sm font-medium mb-1"
              htmlFor="email"
            >
              Email <span className="text-red-500">*</span>
            </label>
            <input
              id="email"
              {...register("email")}
              className={`form-input w-full px-2 py-1 ${errors.email ? "border-red-500" : ""
                }`}
              type="email"
            />
            {errors.email && (
              <span className="text-red-500 text-xs mt-1">
                {errors.email.message}
              </span>
            )}
          </div>
          {/* password */}
          <div>
            <label
              className="block text-sm font-medium mb-1"
              htmlFor="passwordpsb"
            >
              Password <span className="text-red-500">*</span>
            </label>
            <input
              id="passwordpsb"
              {...register("password")}
              className={`form-input w-full px-2 py-1 ${errors.password ? "border-red-500" : ""
                }`}
              type="password"
            />
            {errors.password && (
              <span className="text-red-500 text-xs mt-1">
                {errors.password.message}
              </span>
            )}
          </div>
          {/* Admin Status */}
          <div className="flex items-center">
            <input
              type="checkbox"
              id="isWorkspaceAdmin"
              {...register("isWorkspaceAdmin")}
              className={`form-checkbox ${errors.isWorkspaceAdmin ? "border-red-500" : ""}`}
            />
            <label
              className="text-sm font-medium ml-2"
              htmlFor="isWorkspaceAdmin"
            >
              Workspace Admin
            </label>
            {errors.isWorkspaceAdmin && (
              <span className="text-red-500 text-xs ml-2">
                {errors.isWorkspaceAdmin.message}
              </span>
            )}
          </div>

          {/* Role - Only show if not Workspace Admin */}
          {!watch('isWorkspaceAdmin') && (
            <div>
              <label
                className="block text-sm font-medium mb-1"
                htmlFor="role"
              >
                System Role <span className="text-red-500">*</span>
                {fetchingRoles ? <div className="inline-flex ml-3 items-center justify-center">
                  <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-primary-500"></div>
                </div> : null}
              </label>
              <select
                id="role"
                {...register("role")}
                className={`form-select w-full px-2 py-1 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-gray-100 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${errors.role ? "border-red-500 focus:ring-red-500 focus:border-red-500" : ""
                  }`}
                disabled={fetchingRoles}
              >
                <option className="dark:bg-gray-800" value="">Select system role</option>
                {roles?.length && roles?.map((role) => (
                  <option className="dark:bg-gray-800" key={role._id} value={role._id}>
                    {role.name}
                  </option>
                ))}
              </select>
              {errors.role && (
                <span className="text-red-500 text-xs mt-1">
                  {errors.role.message}
                </span>
              )}
            </div>
          )}
          {/* Job Title ( positions) */}
          <div>
            <label
              className="block text-sm font-medium mb-1"
              htmlFor="jobTitle"
            >
              Job Title <span className="text-red-500">*</span>
              {fetchingPositions ? <div className="inline-flex ml-3 items-center justify-center">
                <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-primary-500"></div>
              </div> : null}
            </label>
            <select
              id="jobTitle"
              className={`form-select w-full px-2 py-1 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-gray-100 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${errors.jobTitle ? "border-red-500 focus:ring-red-500 focus:border-red-500" : ""}`}
              onChange={(e) => {
                const selectedPosition = e.target.value;
                if (selectedPosition && !jobTitles.includes(selectedPosition)) {
                  const newJobTitles = [...jobTitles, selectedPosition];
                  setJobTitles(newJobTitles);
                  setValue("jobTitle", newJobTitles);
                  clearErrors("jobTitle");
                }
              }}
              disabled={fetchingPositions}
              value=""
            >
              <option className="dark:bg-gray-800" value="">Select job title</option>
              {positions?.length > 0 && positions.map((position) => (
                <option className="dark:bg-gray-800" key={position._id} value={position.name}>
                  {position.name}
                </option>
              ))}
            </select>
            {errors.jobTitle && (
              <span className="text-red-500 text-xs mt-1">
                {errors.jobTitle.message}
              </span>
            )}

            {/* Display added job titles */}
            <div className="mt-2 flex flex-wrap gap-2">
              {jobTitles?.map((title, index) => (
                <div
                  key={index}
                  className="bg-gray-100 dark:bg-gray-600 text-black dark:text-white px-2 py-1 rounded-full flex items-center gap-2"
                >
                  <span>{title}</span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRemoveJobTitle(e, index);
                    }}
                    className="text-red-500 hover:text-red-600"
                  >
                    x
                  </button>
                </div>
              ))}
            </div>
          </div>
          {/* department */}
          <div>
            <label
              className="block text-sm font-medium mb-1"
              htmlFor="department"
            >
              Department <span className="text-red-500">*</span>
            </label>
            <select
              id="department"
              {...register("department")}
              className={`form-select w-full px-2 py-1 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-gray-100 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${errors.department ? "border-red-500 focus:ring-red-500 focus:border-red-500" : ""
                }`}
            >
              <option className="dark:bg-gray-800" value="">Select department</option>
              {departments?.map((department) => {
                return (
                  <option className="dark:bg-gray-800" value={department.name} key={department._id} >{department.name}</option>
                )
              })}
            </select>
            {errors.department && (
              <span className="text-red-500 text-xs mt-1">
                {errors.department.message}
              </span>
            )}
          </div>
        </div>


        <div className="px-5 py-4 border-t border-gray-200 dark:border-gray-700/60">
          <div className="flex flex-wrap justify-end space-x-2">
            <button
              type="button"
              className="btn-sm border-gray-200 dark:border-gray-700/60 hover:border-gray-300 dark:hover:border-gray-600 text-gray-800 dark:text-gray-300"
              onClick={(e) => {
                e.stopPropagation();
                setShowCreateUserModal(false);
                setJobTitles([]);
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="btn-sm bg-gray-900 text-gray-100 hover:bg-gray-800 dark:bg-gray-100 dark:text-gray-800 dark:hover:bg-white"
            >
              {loading ? 'Creating...' : 'Create User'}
            </button>
          </div>
        </div>
      </form>
    </ModalBasic>
  )
}
