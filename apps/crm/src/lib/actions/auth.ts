import { useApi } from "@/hooks/useApi";
import { User } from "@/types/user.type";
import {
  ForgotInput,
  LoginInput,
  RegisterInput,
  ResetInput,
} from "../schemas/authSchema";
import { setCookie, destroyCookie } from "nookies";
import toast from "react-hot-toast";
import { showErrorToast } from "@rofodio/ui/show-error-toast";

interface AuthResponse {
  user: User;
  token: string;
}
interface ForgotResponse {
  message: string;
}
interface ResetResonse extends ForgotResponse {
  token: string;
}

const { usePostMutation } = useApi();

export const setSecureCookie = (
  name: string,
  value: string,
  expirationDays: number = 30
) => {
  setCookie(null, name, value, {
    maxAge: expirationDays * 24 * 60 * 60,
    path: "/",
    secure: process.env.NODE_ENV !== "development",
    sameSite: "strict",
  });
};

// Fixed signInMutation
const signInMutation = () => {
  const { mutateAsync, isPending } = usePostMutation<AuthResponse, LoginInput>(
    "/users/login"
  );

  const signIn = async (data: LoginInput) => {
    const response = await mutateAsync(data);
    if (response?.token) {
      setSecureCookie("token", response.token);
      setSecureCookie("CRED", JSON.stringify(response.user));
    }
    return response;
  };

  return { signIn, isPending };
};

const signUpMutation = () => {
  const {
    mutateAsync: signUp,
    isPending,
    data,
    isSuccess,
  } = usePostMutation<AuthResponse, RegisterInput>("/auth/signup");
  if (isSuccess && data?.token) {
    setSecureCookie("token", data.token);
  }
  return { signUp, isPending, data };
};

const forgotPasswordMutation = () => {
  const {
    mutateAsync: forgotPassword,
    isPending,
    data,
  } = usePostMutation<ForgotResponse, ForgotInput>("/auth/forgot-password");

  return { forgotPassword, isPending, data };
};
const resetPasswordMutation = ({
  userId,
  token,
}: {
  userId: string;
  token: string;
}) => {
  const {
    mutateAsync: resetPassword,
    isPending,
    data,
  } = usePostMutation<ResetResonse, ResetInput>(
    `auth/reset-password?userId=${userId}&token=${token}`
  );
  // if (isSuccess && data?.token) {
  //   setSecureCookie("token", data.token);
  // }
  return { resetPassword, isPending, data };
};

const logout = async () => {
  try {
    // Clear all auth-related cookies with proper options
    const authCookies = ["token", "CRED"];
    authCookies.forEach((cookieName) => {
      destroyCookie(null, cookieName, {
        path: "/",
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
      });
    });

    // Show success message
    toast.success("Logged out successfully");
  } catch (error) {
    console.error("Logout error:", error);
    showErrorToast("Error during logout");
  }
};

export {
  signInMutation,
  signUpMutation,
  forgotPasswordMutation,
  resetPasswordMutation,
  logout,
};
