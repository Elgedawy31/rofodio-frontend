import React, { useState, useEffect } from "react";
import { Checkbox } from "@heroui/react";
import { User as NextUIUser } from "@heroui/react";
import UniTextInput from "@rofodio/ui/uni-text-input"
import { getUsers } from "@/lib/actions/users.actions";
import LoadingSpinner from "@rofodio/ui/loading-spinner";

interface MemberListProps {
  onUserSelect: (userId: string) => void;
  userId?: string | null
}

const MemberList: React.FC<MemberListProps> = ({ onUserSelect, userId }) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedUser, setSelectedUser] = useState<string | null>(null);

  const handleUserSelect = (userId: string) => {
    setSelectedUser(userId);
    onUserSelect(userId);
  };
  const { data: usersData, isPending } = getUsers({ limit: 100, page: 0 });

  const users = usersData?.data || [];

  const filteredUsers = users.filter((user) =>
    `${user.name.first} ${user.name.last}`.toLowerCase().includes(searchQuery.toLowerCase())
  );
  useEffect(() => {
    if (userId) {
      setSelectedUser(userId)
    }
  }, [userId])


  if (isPending) {
    return <LoadingSpinner />
  }


  return (

    <div className="" >
      {/* Search Bar */}
      <UniTextInput
        type="text"
        placeholder="Search"
        onChange={(e) => setSearchQuery(e.target.value)}
        value={searchQuery}
      />
      {/* User List */}
      <div className="space-y-4 mt-6">
        {filteredUsers.map((user, index) => (
          <div key={index} className="flex items-center space-x-3">
            <Checkbox
              isSelected={selectedUser === user.id}
              onChange={() => handleUserSelect(user.id)}
            />
            <NextUIUser

              name={`${user.name.first} ${user.name.last}`}
              description={`${user.role} - ${user.department?.[0] || 'No Department'}`}
            />
          </div>
        ))}
      </div>
    </div>



  );
};

export default MemberList;
