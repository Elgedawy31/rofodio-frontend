import { useEffect } from "react";
import axios from "axios";
import { Account } from "@rofodio/types/calendar";
import showToast from "@rofodio/utils/show-toast";

export const useGoogleTokenManager = () => {
  // const refreshGoogleToken = async (refreshToken) => {
  //   try {
  //     const response = await axios.post(
  //       'https://oauth2.googleapis.com/token',
  //       {
  //         client_id: process.env.VITE_GOOGLE_CLIENT_ID,
  //         client_secret: process.env.REACT_APP_GOOGLE_CLIENT_SECRET,
  //         refresh_token: refreshToken,
  //         grant_type: 'refresh_token',
  //       }
  //     );
  //     return response.data.access_token;
  //   } catch (error) {
  //     showToast('Error refreshing token. Please re-authenticate.',"error");
  //     return null;
  //   }
  // };

  const validateAndUpdateTokens = async () => {
    const accounts = JSON.parse(localStorage.getItem("googleAccounts") || "[]");
    let accountsUpdated = false;

    const updatedAccounts = await Promise.all(
      accounts.map(async (account: Account) => {
        try {
          // Try to use current token
          await axios.get("https://www.googleapis.com/oauth2/v3/userinfo", {
            headers: { Authorization: `Bearer ${account.token}` },
          });
          return account; // Token is still valid
        } catch (error) {
          // if (error.response?.status === 401 && account.refreshToken) {
          // Token expired, try to refresh
          // const newToken = await refreshGoogleToken(account.refreshToken);
          // if (newToken) {
          //   accountsUpdated = true;
          //   return { ...account, token: newToken };
          // }
          // }
          showToast(
            "Error refreshing token. Please re-authenticate.","error"
          );
          // If refresh fails, remove the account
          accountsUpdated = true;
          return null;
        }
      })
    );

    // Filter out null entries (removed accounts) and update localStorage
    const validAccounts = updatedAccounts.filter(Boolean);
    if (accountsUpdated) {
      localStorage.setItem("googleAccounts", JSON.stringify(validAccounts));
      window.dispatchEvent(new Event("googleAccountsUpdated"));
    }

    return validAccounts.length;
  };

  // Check tokens every 30 minutes and on mount
  useEffect(() => {
    validateAndUpdateTokens();
    const interval = setInterval(validateAndUpdateTokens, 30 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  return { validateAndUpdateTokens };
};
