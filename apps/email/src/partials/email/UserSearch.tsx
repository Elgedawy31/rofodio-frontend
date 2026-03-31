import { useState } from "react";
import { Search } from "lucide-react";

import { Filters } from "@rofodio/types/emails";

interface UserSearchProps {
  onSearch: (filters: Filters) => void;
}
const UserSearch = ({ onSearch }: UserSearchProps) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const handleSearch = (value: string) => {
    setSearchTerm(value);
    onSearch({ searchTerm: value, status: statusFilter });
  };

  const handleStatusChange = (value: string) => {
    setStatusFilter(value);
    onSearch({ searchTerm, status: value });
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg mb-6 flex-grow">
      <div className="">
        <div className="flex flex-col lg:flex-row gap-4 items-center">
          {/* Search Input */}
          <div className="flex-1 w-full">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => handleSearch(e.target.value)}
                placeholder="Search by name or email..."
                className="w-full pl-10 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:border-gray-500"
              />
            </div>
          </div>

          {/* New User Button */}
          {/* <button
                        onClick={() => navigate('new')}
                        className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                        <UserPlus className="h-4 w-4" />
                        <span>New Email</span>
                    </button> */}
        </div>
      </div>
    </div>
  );
};

export default UserSearch;
