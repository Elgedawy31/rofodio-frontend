import { useEffect } from "react";
import { Outlet } from "react-router-dom";
import { useUserStore } from "@/lib/stores/useUserStore";
import LoadingSpinner from "@rofodio/ui/loading-spinner";
import useGetUser from "@/hooks/useGetUser";

export const ProtectedRoute = () => {
  const { user, profile, setProfile, initializeFromCookie } = useUserStore();
  useEffect(() => {
    if (!user) {
      initializeFromCookie();
    }
  }, [initializeFromCookie, user]);

  //   const { data, isPending, isError, error } = getUser();
  const { data } = useGetUser()

  // useEffect(() => {
  //   if (!user?._id) {
  //     navigate("/crm/signin");
  //   } else if (isError) {
  //     navigate("/crm/signin");
  //   } else if (data && !profile) {
  //     setProfile(data);
  //   }
  // }, [data, isError, profile, navigate, setProfile, user?._id]);

  useEffect(() => {
    if (data) {
      setProfile(data);
    }
  }, [data]);

  if (!user?.id) {
    return null;
  }

  if (!profile) {
    return <LoadingSpinner />;
  }

  if (profile) {
    return <Outlet />;
  }
  return null;
};
