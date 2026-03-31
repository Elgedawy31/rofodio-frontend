import axios from "axios";
import Cookies from "js-cookie";
import showToast from "@rofodio/utils/show-toast";
// Simple implementation of getAuthHeaders function
export const getAuthHeaders = () => {
  const token = Cookies.get("token");
  return {
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  };
};

// Simple mock implementation of socket
export const socket = {
  removeAllListeners: () => {},
  disconnect: () => {},
};

// Interface for sign in credentials
export interface SignInCredentials {
  email: string;
  password: string;
}

// Interface for sign in result
export interface SignInResult {
  success: boolean;
  user?: any;
  error?: string;
}

/**
 * Sign in function
 * @param credentials User credentials (email and password)
 * @returns Promise with sign in result
 */
export const signIn = async (
  credentials: SignInCredentials
): Promise<SignInResult> => {
  try {
    const response = await axios.post(
      `${import.meta.env.VITE_API_BASE_URL}/login`,
      credentials
    );

    Cookies.set("token", response.data.token, {
      expires: new Date("2035-01-19"),
      // secure: true,
      // sameSite: "strict",
    });

    localStorage.setItem("user", JSON.stringify(response?.data?.user));

    return {
      success: true,
      user: response.data.user,
    };
  } catch (err: any) {
    showToast("Failed to sign in", "error");

    return {
      success: false,
      error: err.response?.data?.message || "An error occurred during sign in",
    };
  }
};

/**
 * Forget password function
 * @param email User email
 * @returns Promise with success status and message
 */
export const forgetPassword = async (
  email: string
): Promise<{ success: boolean; message: string }> => {
  try {
    const response = await axios.post(
      `${import.meta.env.VITE_API_BASE_URL}/users/forgetPassword`,
      { email },
      {
        headers: {
          "api-key": import.meta.env.VITE_BREVO_API_KEY,
          "Content-Type": "application/json",
        },
      }
    );
    return {
      success: true,
      message:
        response.data.message || "Password reset email sent successfully",
    };
  } catch (err: any) {
    return {
      success: false,
      message:
        err.response?.data?.message || "Failed to send password reset email",
    };
  }
};

/**
 * Reset password function
 * @param id User ID
 * @param password New password
 * @param confirmPassword Confirm new password
 * @returns Promise with success status and message
 */
export const resetPassword = async (
  id: string,
  password: string,
  confirmPassword: string
): Promise<{ success: boolean; message: string }> => {
  try {
    const response = await axios.post(
      `${import.meta.env.VITE_API_BASE_URL}/users/resetPassword/${id}`,
      { password, confirmPassword }
    );
    return {
      success: true,
      message: response.data.message || "Password reset successfully",
    };
  } catch (err: any) {
    return {
      success: false,
      message: err.response?.data?.message || "Failed to reset password",
    };
  }
};

/**
 * Sign out function
 * @returns Promise with success status
 */
export const signOut = async (): Promise<{ success: boolean }> => {
  const userData = JSON.parse(localStorage.getItem("user") || "{}");
  try {
    const response = await axios.post(
      `${import.meta.env.VITE_API_BASE_URL}/logout/`,
      { user: userData },
      getAuthHeaders()
    );

    socket.removeAllListeners();
    socket.disconnect();

    if (response.data.status === "ok") {
      console.log("Signed out successfully");
      Cookies.remove("token");
      localStorage.removeItem("dashboardLayouts");
      localStorage.removeItem("user");
      window.location.replace(window.location.origin + "/signin");
      return { success: true };
    }

    return { success: false };
  } catch (err) {
    showToast("An error occured","error")
    window.location.replace(window.location.origin + "/signin");
    return { success: false };
  }
};
