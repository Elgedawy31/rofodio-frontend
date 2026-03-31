import React from "react";
import { Navigate, useMatch } from "react-router-dom";
import { useSelector } from "react-redux";
import Cookies from "js-cookie";

import LoadingSpinner from "../components/LoadingSpinner";

interface User {
  id: string;
  _id?: string
  avatar: string;
  config: Record<string, any>;
  createdAt: string;
  devices: any;
  email: string;
  isWorkspaceAdmin: boolean;
  jobTitle: string[];
  name: { first: string; second?: string | ""; last: string };
  role: "admin" | "user";
  updatedAt: string;
  workspace: string;
  emails: { email: "string"; _id: string }[];
}

interface AuthState {
  user: User | null;
}

const ProtectedRoute = ({ children }: { children: any }) => {
  const isMeeting = useMatch("/teamApp/meeting/:name");
  const isThankYou = useMatch("/teamApp/thank-you");
  const isBooking = useMatch("/teamApp/booking/:id");
  const unProtectedRoutes = !!isBooking || !!isThankYou || !!isMeeting
  const token = Cookies.get("token");
  const { user } = useSelector((state: { auth: AuthState }) => state.auth);


  // show meeting page even if user not exist 
  if (!!unProtectedRoutes) {
    console.log("un protected")
    return children
  }

  if (!token && !user?.email) {
    return <Navigate to="/signin" replace />;
  }

  if (!user?.email) return <LoadingSpinner />;

  if (user?.email) return children;
};

export default ProtectedRoute;
