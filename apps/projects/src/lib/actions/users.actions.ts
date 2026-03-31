/* eslint-disable @typescript-eslint/no-unused-vars */
import { useApi } from "@/hooks/useApi";
import { User } from "@/types/user.type";
import { queryClient } from "../react-query";
import { z } from "zod";
import { keepPreviousData } from "@tanstack/react-query";
import { setSecureCookie } from "./auth";

const addUserInputSchema = z.object({
  email: z.string().email("Invalid email address"),
  fullName: z.string().min(2, "Name must be at least 2 characters"),
  role: z.enum(["user", "admin", "super admin"]),
});

type AddUserInput = z.infer<typeof addUserInputSchema>;

interface usersResponse {
  error: boolean;
  message: string;
  pagination: null;
  status: number;
  data: User[];
}
interface UserResponse {
  error: boolean;
  message: string;
  pagination: null;
  status: number;
  data: User;
}

const { usePostMutation, useGetQuery, usePatchMutation, useDeleteMutation } =
  useApi();

const getUsers = ({
  search,
  limit,
  page,
}: {
  search?: string;
  limit: number;
  page: number;
}) => {
  let url = "/users";
  if (
    search &&
    /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(search)
  ) {
    url += `/search?email=${search}`;
  } else if (search) {
    url += `/search?fullName=${search}`;
  } else {
    url += `?limit=${limit}&page=${page}`;
  }
  const { data, isPending, isError, error, isSuccess } =
    useGetQuery<usersResponse>(url, undefined, {
      placeholderData: keepPreviousData,
    });
  return { data, isPending, isError, error, isSuccess };
};

const getProfile = () => {
  const { data, isPending, isError, error, isSuccess } =
    useGetQuery<User>(`/users/me`);
  setSecureCookie("CRED", JSON.stringify(data));
  return { data, isPending, isError, error, isSuccess };
};
const getUser = () => {
  const { data, isPending, isError, error, isSuccess } =
    useGetQuery<UserResponse>(`/users/me`);
  return { data, isPending, isError, error, isSuccess };
};

const addUserMutation = () => {
  const {
    mutateAsync: addUser,
    isPending,
    error,
    isError,
    isSuccess,
  } = usePostMutation<usersResponse, AddUserInput>("/users/insert", {
    onSuccess: () => {
      queryClient.refetchQueries({
        predicate: (query) => {
          const queryKey = query.queryKey[0] as string;
          return queryKey === "/users" || queryKey.startsWith(`/users?`);
        },
        exact: false,
      });
    },
  });
  return { addUser, isPending, error, isError, isSuccess };
};

const updateUserMutation = ({ id, page }: { id: string; page: number }) => {
  const {
    mutateAsync: updateUser,
    isPending,
    error,
    isError,
    isSuccess,
  } = usePatchMutation<usersResponse, AddUserInput>(`/users/${id}`, {
    onSuccess: () => {
      queryClient.refetchQueries({
        predicate: (query) => {
          const queryKey = query.queryKey[0] as string;
          return (
            queryKey === "/users" ||
            queryKey === `/users/${id}` ||
            queryKey.startsWith(`/users?`)
          );
        },
        exact: false,
      });
    },
  });
  return { updateUser, isPending, error, isError, isSuccess };
};
const deleteUserMutation = ({ id }: { id: string }) => {
  const {
    mutateAsync: deleteUser,
    isPending,
    error,
    isError,
    isSuccess,
  } = useDeleteMutation(`/users/${id}`, {
    onSuccess: () => {
      // queryClient.invalidateQueries("/users?limit");
      queryClient.refetchQueries({
        predicate: (query) => {
          const queryKey = query.queryKey[0] as string;
          return queryKey === "/users" || queryKey.startsWith(`/users?`);
        },
        exact: false,
      });
    },
  });
  return { deleteUser, isPending, error, isError, isSuccess };
};

const activateUser = ({ activationToken }: { activationToken: string }) => {
  const { data, isPending, error, isError, isSuccess } =
    useGetQuery<usersResponse>(`users/activate/${activationToken}`);
  return { data, isPending, error, isError, isSuccess };
};

export {
  getUser,
  getProfile,
  getUsers,
  addUserMutation,
  updateUserMutation,
  deleteUserMutation,
  activateUser,
};
