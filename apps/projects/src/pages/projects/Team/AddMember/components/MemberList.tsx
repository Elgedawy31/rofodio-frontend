import React, { useState, useEffect } from "react";
import { Checkbox } from "@heroui/react";
import { User as NextUIUser } from "@heroui/react";
import { User } from "@/types/user.type";
import UniTextInput from "@rofodio/ui/uni-text-input"
import { getUsers } from "@/lib/actions/users.actions";

interface MemberListProps {
  onUserSelect: (userId: string) => void;
  projectTeamMembers?: string[];
  defaultUserId?: string;
  showOnlyTeamMembers?: boolean;
}

const MemberList: React.FC<MemberListProps> = ({
  onUserSelect,
  projectTeamMembers = [],
  defaultUserId,
  showOnlyTeamMembers = false,
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedUser, setSelectedUser] = useState<string | null>(
    defaultUserId || null
  );

  useEffect(() => {
    if (defaultUserId) {
      setSelectedUser(defaultUserId);
    }
  }, [defaultUserId]);

  const handleUserSelect = (userId: string) => {
    setSelectedUser(userId);
    onUserSelect(userId);
  };
  const { data: usersData } = getUsers({ limit: 100, page: 0 });

  const users = usersData?.data || [];

  const filteredUsers = users.filter((user: User) => {
    const nameMatches = `${user?.name?.first} ${user?.name?.last}`
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    if (showOnlyTeamMembers) {
      return nameMatches && projectTeamMembers.includes(user.id);
    }
    return nameMatches;
  });

  return (
    <div className="">
      {/* Search Bar */}
      <UniTextInput
        type="text"
        placeholder="Search"
        onChange={(e) => setSearchQuery(e.target.value)}
        value={searchQuery}
      />
      {/* User List */}
      <div className="space-y-4 mt-6">
        {filteredUsers.map((user: User, index: number) => (
          <div key={index} className="flex items-center space-x-3">
            <Checkbox
              isSelected={selectedUser === user.id}
              onChange={() => handleUserSelect(user.id)}
              isDisabled={
                !showOnlyTeamMembers && projectTeamMembers.includes(user.id)
              }
            />
            <NextUIUser
              classNames={{
                name: "text-base text-[#101010] font-medium dark:text-gray-200",
                description: "text-base text-[#101010] dark:text-gray-200",
              }}
              name={`${user.name.first} ${user.name.last}`}
              description={`${user.department?.[0] || "No Department"
                }`}
            // description={`${user.role} - ${user.department?.[0] || "No Department"
            //     }`}
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export default MemberList;
