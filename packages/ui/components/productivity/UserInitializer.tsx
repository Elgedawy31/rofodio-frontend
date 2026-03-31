"use client";

import { useEffect } from "react";

import { useUserStore } from "@/lib/stores/useUserStore";
import { getProfile } from "@/lib/actions/users.actions";
import { useNavigate } from "react-router-dom";
import showToast from "../../components/showToast";

export function UserInitializer() {
  const navigate = useNavigate();
  const { setProfile, signOut } = useUserStore();
  const { data, isSuccess, isError, error } = getProfile();

  useEffect(() => {
    if (isSuccess && data) {
      setProfile(data);
    } else if (isError) {
      showToast ("Error fetching profile", "error");
      // Handle different error types
      if (error?.message === "token decoded but user not found" || error?.response?.status === 401) {
        // Token is invalid or user not found
        handleInvalidToken();
      }
    }
  }, [isSuccess, isError, data, error, setProfile]);

  const handleInvalidToken = async () => {
    await signOut();
    navigate("/signin");
  };

  return null;
}
