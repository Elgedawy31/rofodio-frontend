import React, { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { useNavigate, useSearchParams } from "react-router-dom";

import ProfileSidebar from "../partials/users/ProfileSidebar";
import ProfileBody from "../partials/users/ProfileBody";
import { RootState } from "@/store/Store";
import { User } from "@rofodio/types/auth";
import { useTickets } from "../hooks/useTickets";

function Users() {
  const [profileSidebarOpen, setProfileSidebarOpen] = useState<boolean>(false);
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [searchParams, setSearchParams] = useSearchParams();
  const userId = searchParams.get('userId');
  const { users, user, status } = useSelector((state: RootState) => state.auth);

  const [currentDisplayedUser, setCurrentDisplayedUser] = useState<User | null>(
    null
  );

  // Use tickets hook and console.log the data

  


  function displayUserHandler(user: User) {
    setIsEditing(false);
    setCurrentDisplayedUser(user);

    setSearchParams({
      ...Object.fromEntries(searchParams), // Keep existing params
      userId: user.id, // Update or add the userId param
    });
  }


  useEffect(() => {
    if (!users.length) return
    if (userId) {
      const userToDisplay = users.find((u) => u.id === userId);
      if (userToDisplay) {
        setCurrentDisplayedUser(userToDisplay);
      }
    } else {
      setCurrentDisplayedUser(users[0]);
    }
  }, [users, userId]);

  useEffect(() => {
    if (!user?.isWorkspaceAdmin) {
      navigate("/teamApp/dashboard");
    }
  }, [user]);
  if (user?.isWorkspaceAdmin) {
    return (
      <main className="grow dark:bg-gray-900 bg-[#FAFAFA]">
        <div className="relative flex">
          {/* Profile sidebar */}
          <ProfileSidebar
            profileSidebarOpen={profileSidebarOpen}
            setProfileSidebarOpen={setProfileSidebarOpen}
            currentDisplayedUser={currentDisplayedUser}
            displayUserHandler={displayUserHandler}
          />

          {/* Profile body */}
          <ProfileBody
            profileSidebarOpen={profileSidebarOpen}
            setProfileSidebarOpen={setProfileSidebarOpen}
            currentDisplayedUser={currentDisplayedUser}
            status={status}
            isEditing={isEditing}
            setIsEditing={setIsEditing}
            displayUserHandler={displayUserHandler}
            
          />
        </div>
      </main>
    );
  } else {
    return null;
  }
}

export default Users;
